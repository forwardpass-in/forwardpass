/**
 * Admin utility to scan the Realtime Database and remove orphaned/invalid records.
 * Checks: users <-> usernames, scores, quiz_states, profiles, favourites,
 * requests, classrooms (against live configs), and profile_locations.
 * Shows a dry-run preview before deleting anything.
 */
async function runClientCleanup() {
    const db = firebase.database();
    const VALID_REQ_TYPES = new Set(["resources", "courses", "code_workspace", "workshops", "cohorts"]);
    const VALID_LOC_KEY_RE = /^[a-z0-9_]{1,80}$/;
    const VALID_UNAME_RE = /^[A-Za-z0-9_-]{2,30}$/;
    const URL_RE = /^https?:\/\/.+/i;
    const ALLOWED_PROFILE_KEYS = new Set([
        "fullName", "description", "website", "experience", "background",
        "city", "country", "links", "certificates", "projects"
    ]);

    try {
        const [
            usersSnap,
            usernamesSnap,
            scoresSnap,
            statesSnap,
            profilesSnap,
            favouritesSnap,
            requestsSnap,
            classroomsSnap,
            locationsSnap,
            workshopsSnap,
            cohortsSnap
        ] = await Promise.all([
            db.ref("users").once("value"),
            db.ref("usernames").once("value"),
            db.ref("scores").once("value"),
            db.ref("quiz_states").once("value"),
            db.ref("profiles").once("value"),
            db.ref("favourites").once("value"),
            db.ref("requests").once("value"),
            db.ref("classrooms").once("value"),
            db.ref("profile_locations").once("value"),
            db.ref("configs/workshops").once("value"),
            db.ref("configs/cohorts").once("value")
        ]);

        const users = usersSnap.val();
        if (!users || Object.keys(users).length === 0) {
            alert("⚠️ SAFETY ABORT: Could not read the 'users' node, or it is empty. Cleanup cancelled to prevent data loss.");
            return;
        }

        const usernames = usernamesSnap.val() || {};
        const scores = scoresSnap.val() || {};
        const states = statesSnap.val() || {};
        const profiles = profilesSnap.val() || {};
        const favourites = favouritesSnap.val() || {};
        const requests = requestsSnap.val() || {};
        const classrooms = classroomsSnap.val() || {};
        const locations = locationsSnap.val() || {};
        const liveConfigs = {
            workshops: workshopsSnap.val() || {},
            cohorts: cohortsSnap.val() || {}
        };

        const validUids = new Set();
        const updates = {};
        const warnings = [];

        // 1. Two-way validation: users <-> usernames
        for (const [uid, profile] of Object.entries(users)) {
            if (!profile || typeof profile !== "object") {
                updates[`users/${uid}`] = null;
                continue;
            }
            const claimedUsername = profile.username;
            if (claimedUsername && usernames[claimedUsername] === uid) {
                validUids.add(uid);
                if (!VALID_UNAME_RE.test(String(claimedUsername))) {
                    warnings.push(`Invalid username format: users/${uid} -> "${claimedUsername}"`);
                }
            } else {
                updates[`users/${uid}`] = null;
            }
        }

        for (const [uname, uid] of Object.entries(usernames)) {
            if (!validUids.has(uid)) {
                updates[`usernames/${uname}`] = null;
            }
        }

        // 2. Orphaned scores & quiz_states
        for (const uid of Object.keys(scores)) {
            if (!validUids.has(uid)) updates[`scores/${uid}`] = null;
        }
        for (const uid of Object.keys(states)) {
            if (!validUids.has(uid)) updates[`quiz_states/${uid}`] = null;
        }

        // 3. Orphaned profiles + strict schema audit warnings
        for (const [uid, prof] of Object.entries(profiles)) {
            if (!validUids.has(uid)) {
                updates[`profiles/${uid}`] = null;
                continue;
            }
            if (!prof || typeof prof !== "object") {
                warnings.push(`Profile is not an object: profiles/${uid}`);
                continue;
            }
            if (String(prof.fullName || "").length > 80) warnings.push(`profiles/${uid}/fullName > 80 chars`);
            if (String(prof.description || "").length > 1000) warnings.push(`profiles/${uid}/description > 1000 chars`);
            const website = String(prof.website || "");
            if (website && (website.length > 300 || !URL_RE.test(website))) {
                warnings.push(`profiles/${uid}/website invalid or > 300 chars`);
            }
            const extraKeys = Object.keys(prof).filter((k) => !ALLOWED_PROFILE_KEYS.has(k));
            if (extraKeys.length > 0) {
                warnings.push(`profiles/${uid} has unexpected keys: ${extraKeys.join(", ")}`);
            }
        }

        // 4. Orphaned favourites
        for (const [node, byUid] of Object.entries(favourites)) {
            if (!byUid || typeof byUid !== "object") continue;
            for (const uid of Object.keys(byUid)) {
                if (!validUids.has(uid)) updates[`favourites/${node}/${uid}`] = null;
            }
        }

        // 5. Stale / malformed requests
        for (const [reqId, req] of Object.entries(requests)) {
            const payload = req && req.payload;
            if (
                !req || typeof req !== "object" ||
                !validUids.has(req.uid) ||
                !VALID_REQ_TYPES.has(req.type) ||
                !payload || typeof payload !== "object" ||
                !payload.title
            ) {
                updates[`requests/${reqId}`] = null;
            }
        }

        // 6. Orphaned classrooms for deleted workshops/cohorts
        for (const ctype of ["workshops", "cohorts"]) {
            const rooms = classrooms[ctype];
            if (!rooms || typeof rooms !== "object") continue;
            const liveEvents = liveConfigs[ctype];
            for (const eventId of Object.keys(rooms)) {
                if (!(eventId in liveEvents)) {
                    updates[`classrooms/${ctype}/${eventId}`] = null;
                }
            }
        }

        // 6b. Audit duplicate or missing unique labels (slugs) on workshops & cohorts (manual resolution)
        const slugify = (s) =>
            String(s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
        for (const ctype of ["workshops", "cohorts"]) {
            const byLabel = {};
            for (const [k, item] of Object.entries(liveConfigs[ctype])) {
                if (k === "null" || !item || typeof item !== "object") continue;
                const label = String(item.slug || slugify(item.title) || "").toLowerCase();
                if (!label) {
                    warnings.push(`Missing label: configs/${ctype}/${k} ("${item.title || "Untitled"}")`);
                    continue;
                }
                if (!byLabel[label]) byLabel[label] = [];
                byLabel[label].push(`${k} ("${item.title || "Untitled"}")`);
            }
            for (const [label, items] of Object.entries(byLabel)) {
                if (items.length > 1) {
                    warnings.push(`Duplicate label "${label}" in ${ctype} — resolve manually: ${items.join(", ")}`);
                }
            }
        }

        // 7. Invalid profile_locations keys/values
        for (const ltype of ["cities", "countries"]) {
            const entries = locations[ltype];
            if (!entries || typeof entries !== "object") continue;
            for (const [key, val] of Object.entries(entries)) {
                if (!VALID_LOC_KEY_RE.test(key) || typeof val !== "string" || val.length < 1 || val.length > 80) {
                    updates[`profile_locations/${ltype}/${key}`] = null;
                }
            }
        }

        const paths = Object.keys(updates).sort();
        if (paths.length === 0 && warnings.length === 0) {
            alert("✅ Database is perfectly consistent.\n\nNo mismatched, orphaned, or invalid records found.");
            return;
        }

        let summary = `Found ${paths.length} record(s) to delete:\n`;
        if (paths.length > 0) {
            const preview = paths.slice(0, 20).map((p) => `• ${p}`).join("\n");
            summary += `${preview}${paths.length > 20 ? `\n...and ${paths.length - 20} more` : ""}\n`;
        }
        if (warnings.length > 0) {
            const wPreview = warnings.slice(0, 10).map((w) => `⚠ ${w}`).join("\n");
            summary += `\nManual-review warnings (NOT deleted):\n${wPreview}${warnings.length > 10 ? `\n...and ${warnings.length - 10} more` : ""}\n`;
        }

        if (paths.length === 0) {
            alert(summary);
            return;
        }

        if (!confirm(`${summary}\nProceed with permanently deleting these ${paths.length} record(s)?`)) {
            return;
        }

        await db.ref().update(updates);
        alert(`✅ Cleanup complete!\n\nRemoved ${paths.length} orphaned or invalid record(s).`);
    } catch (e) {
        alert("Cleanup failed. Ensure verified Admin database rules are published. Error: " + e.message);
        console.error(e);
    }
}

window.runClientCleanup = runClientCleanup;
