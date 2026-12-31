class ClassroomApp {
  static LINK_ICONS = {
    linkedin: {
      label: "LinkedIn",
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>`
    },
    x: {
      label: "X",
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`
    },
    medium: {
      label: "Medium",
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"/></svg>`
    },
    substack: {
      label: "Substack",
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z"/></svg>`
    },
    github: {
      label: "GitHub",
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`
    },
    youtube: {
      label: "YouTube",
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`
    },
    website: {
      label: "Website / Other",
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`
    }
  };

  constructor(database) {
    this.database = database;
    const params = new URLSearchParams(window.location.search);
    this.eventType = params.get("type") === "cohorts" ? "cohorts" : "workshops";
    this.eventLabel = (params.get("label") || "").trim().toLowerCase();
    this.eventId = params.get("id") || "";
    this.roomPath = this.eventId ? `classrooms/${this.eventType}/${this.eventId}` : "";
    this.roomItem = null;
    this.instructorsCatalog = [];
    this.teamsCatalog = [];
    this.attendees = {};
    this.uidToUsername = {};
    this.formOpen = false;

    const backLink = document.getElementById("back-to-events");
    if (backLink) {
      backLink.href = this.eventType === "cohorts" ? "cohorts.html" : "workshops.html";
      backLink.innerText = this.eventType === "cohorts" ? "← Back to Cohorts" : "← Back to Live Workshops";
    }

    document.body.dataset.navActive = this.eventType;
    document.getElementById("show-enter-form-btn")?.addEventListener("click", () => {
      this.formOpen = true;
      this.prefillForUser();
      this._syncVisibility();
    });
    document.getElementById("cancel-enter-btn")?.addEventListener("click", () => {
      this.formOpen = false;
      this._syncVisibility();
    });
    document.getElementById("enter-room-btn")?.addEventListener("click", () => this.enterRoom());
    document.getElementById("leave-room-btn")?.addEventListener("click", () => this.leaveRoom());
    document.getElementById("save-notes-btn")?.addEventListener("click", () => this.saveNotes());
  }

  init() {
    this.loadRoomHeader();

    document.addEventListener("auth-resolved", () => {
      this.prefillForUser();
      this._loadUsernameMap();
      this.renderRoster();
    });
  }

  async _loadUsernameMap() {
    if (!window.authManager?.auth?.currentUser) return;
    try {
      const snap = await this.database.ref("usernames").once("value");
      const map = {};
      if (snap.exists()) {
        for (const [uname, uid] of Object.entries(snap.val() || {})) {
          if (uname !== "null" && uid) map[uid] = uname;
        }
      }
      this.uidToUsername = map;
      this.renderRoster();
    } catch (e) {
      /* optional lookup for View Profile links */
    }
  }

  _getGuestKey() {
    let key = localStorage.getItem("fp_guest_room_id");
    if (!key || !/^guest_[A-Za-z0-9_-]{6,64}$/.test(key)) {
      const rand = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      key = `guest_${rand}`;
      localStorage.setItem("fp_guest_room_id", key);
    }
    return key;
  }

  _getCurrentAttendeeKey() {
    const user = window.authManager?.auth?.currentUser;
    if (user && window.authManager?.userProfile) return user.uid;
    return this._getGuestKey();
  }

  async loadRoomHeader() {
    try {
      const [allSnap, instSnap, teamSnap] = await Promise.all([
        this.database.ref(`configs/${this.eventType}`).once("value"),
        this.database.ref("configs/instructors").once("value"),
        this.database.ref("configs/teams").once("value")
      ]);

      const allEvents = allSnap.val() || {};
      let matchedKey = "";
      let matchedItem = null;

      if (this.eventLabel) {
        for (const [k, v] of Object.entries(allEvents)) {
          if (k === "null" || !v) continue;
          const slug = String(v.slug || FPSafe.slugify(v.title) || "").toLowerCase();
          if (slug === this.eventLabel) {
            matchedKey = k;
            matchedItem = v;
            break;
          }
        }
      } else if (this.eventId && allEvents[this.eventId]) {
        matchedKey = this.eventId;
        matchedItem = allEvents[this.eventId];
        const cleanLabel = matchedItem.slug || FPSafe.slugify(matchedItem.title) || "";
        if (cleanLabel) {
          this.eventLabel = cleanLabel;
          window.history.replaceState({}, "", `classroom.html?type=${encodeURIComponent(this.eventType)}&label=${encodeURIComponent(cleanLabel)}`);
        }
      }

      if (!matchedItem) {
        document.getElementById("room-title").innerText = "Classroom Not Found";
        document.getElementById("room-subtitle").innerText = "This workshop or cohort could not be found.";
        return;
      }

      this.eventId = matchedKey;
      this.roomPath = `classrooms/${this.eventType}/${this.eventId}`;

      if (instSnap.exists()) {
        this.instructorsCatalog = Object.entries(instSnap.val() || {})
          .filter(([k, x]) => k !== "null" && x && x.name)
          .map(([k, x]) => ({ id: k, name: x.name.trim() }));
      }
      if (teamSnap.exists()) {
        this.teamsCatalog = Object.entries(teamSnap.val() || {})
          .filter(([k, x]) => k !== "null" && x && x.name)
          .map(([k, x]) => ({ id: k, name: x.name.trim() }));
      }

      this.roomItem = matchedItem;
      this.subscribeRoster();
      this.renderRoomHeader();
      this.renderNotesSection();
      this._syncVisibility();
    } catch (e) {
      document.getElementById("room-title").innerText = "Classroom";
      document.getElementById("room-subtitle").innerText = "Unable to load session details.";
    }
  }

  renderRoomHeader() {
    const item = this.roomItem;
    if (!item) return;

    document.title = `${item.title} Classroom — ForwardPass`;
    document.getElementById("room-title").innerText = item.title;

    const subEl = document.getElementById("room-subtitle");
    if (item.info) {
      subEl.innerHTML = FPSafe.multiline(item.info);
      subEl.style.display = "block";
    } else {
      subEl.style.display = "none";
    }

    const badgesEl = document.getElementById("room-badges");
    const topicPills = (item.topic || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((t) => `<span class="room-pill">${FPSafe.esc(t)}</span>`);
    if (item.university) topicPills.push(`<span class="room-pill">${FPSafe.esc(item.university)}</span>`);
    if (item.platform) topicPills.push(`<span class="room-pill">${FPSafe.esc(item.platform)}</span>`);
    badgesEl.innerHTML = topicPills.join("");
    badgesEl.style.display = topicPills.length ? "flex" : "none";

    const metaRows = [];
    if (item.instructor) {
      const instLinks = item.instructor
        .split(/[,&]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => {
          const href = `instructors.html?tab=instructors&name=${encodeURIComponent(name)}`;
          return `<a href="${href}" class="meta-entity-link">${FPSafe.esc(name)}</a>`;
        })
        .join(", ");
      if (instLinks) {
        metaRows.push(`<div class="room-meta-row"><svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg><span class="room-meta-label">Instructor:</span> <span>${instLinks}</span></div>`);
      }
    }
    if (item.team && item.team.trim()) {
      const teamLinks = item.team
        .split(/[,&]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((team) => {
          const href = `instructors.html?tab=teams&name=${encodeURIComponent(team)}`;
          return `<a href="${href}" class="meta-entity-link">${FPSafe.esc(team)}</a>`;
        })
        .join(", ");
      if (teamLinks) {
        metaRows.push(`<div class="room-meta-row"><svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg><span class="room-meta-label">Team:</span> <span>${teamLinks}</span></div>`);
      }
    }
    if (item.time || item.timeline) {
      metaRows.push(`<div class="room-meta-row"><svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg><span class="room-meta-label">${this.eventType === "cohorts" ? "Timeline:" : "Time:"}</span> <span>${FPSafe.esc(item.time || item.timeline)}</span></div>`);
    }
    if (this.eventType === "cohorts" && (item.university || item.platform)) {
      const org = [item.university, item.platform].filter(Boolean).join(" · ");
      metaRows.push(`<div class="room-meta-row"><svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg><span class="room-meta-label">University / LMS:</span> <span>${FPSafe.esc(org)}</span></div>`);
    }

    const metaEl = document.getElementById("room-meta");
    metaEl.innerHTML = metaRows.length ? `<div class="room-meta-grid">${metaRows.join("")}</div>` : "";

    const linksEl = document.getElementById("room-links");
    const isPastWorkshop = this._isPastWorkshop(item.time || item.timeline);
    const actionPrefix = this.eventType === "cohorts" ? "Enroll" : (isPastWorkshop ? "Recordings" : "Register");
    const validResources = (item.resources || []).filter((r) => FPSafe.url(r.link));
    const linksHTML = validResources
      .map((r, idx) => {
        const safeUrl = FPSafe.url(r.link);
        const rawLabel = (r.desc || r.title || "").trim();
        const labelText = idx === 0
          ? (rawLabel ? `${actionPrefix} : ${rawLabel}` : actionPrefix)
          : (rawLabel || "Website");
        const btnClass = idx === 0 ? "btn btn-primary btn-small" : "btn btn-secondary btn-small";
        return `<a href="${FPSafe.esc(safeUrl)}" target="_blank" rel="noopener noreferrer" class="${btnClass}">
          <svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          ${FPSafe.esc(labelText)}
        </a>`;
      })
      .join("");
    linksEl.innerHTML = linksHTML;
    linksEl.style.display = linksHTML ? "flex" : "none";
  }

  _isPastWorkshop(timeStr) {
    if (this.eventType === "cohorts" || !timeStr) return false;
    const cleaned = String(timeStr).replace(/\b(IST|UTC|EST|EDT|PST|PDT|GMT|CET|BST)\b/gi, "").trim();
    const parsed = new Date(cleaned);
    if (Number.isNaN(parsed.getTime())) return false;
    const now = new Date();
    const toDayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return toDayKey(parsed) < toDayKey(now);
  }

  renderNotesSection() {
    const card = document.getElementById("room-notes-card");
    const bodyEl = document.getElementById("room-notes-body");
    const linksEl = document.getElementById("room-notes-links");
    if (!card || !this.roomItem) return;

    const notesText = (this.roomItem.notes || "").trim();
    const notesLinks = (this.roomItem.notesLinks || []).filter((l) => FPSafe.url(l.url));

    if (!notesText && notesLinks.length === 0) {
      card.style.display = "none";
      return;
    }

    card.style.display = "block";
    bodyEl.innerHTML = notesText ? FPSafe.linkifyMultiline(notesText) : "";
    bodyEl.style.display = notesText ? "block" : "none";

    linksEl.innerHTML = notesLinks
      .map((l) => {
        const safeUrl = FPSafe.url(l.url);
        const label = FPSafe.esc(l.label || l.url);
        return `<li><a href="${FPSafe.esc(safeUrl)}" target="_blank" rel="noopener noreferrer">↗ ${label}</a></li>`;
      })
      .join("");
    linksEl.style.display = notesLinks.length ? "flex" : "none";
  }

  openNotesModal() {
    const modal = document.getElementById("notes-modal");
    if (!modal || !this.roomItem) return;
    document.getElementById("cms-room-notes").value = this.roomItem.notes || "";
    const container = document.getElementById("cms-notes-links-container");
    container.innerHTML = "";
    const links = this.roomItem.notesLinks || [];
    if (links.length > 0) {
      links.forEach((l) => this.addNoteLinkRow(l));
    } else {
      this.addNoteLinkRow();
    }
    modal.style.display = "flex";
  }

  addNoteLinkRow(data = { label: "", url: "" }) {
    const container = document.getElementById("cms-notes-links-container");
    const row = document.createElement("div");
    row.className = "cms-row";
    row.innerHTML = `
      <button type="button" class="btn-close-row" onclick="this.parentElement.remove()" title="Delete">X</button>
      <div class="form-group form-group-sm"><label>Label (e.g. Slides / Colab / Recording)</label><input type="text" class="note-link-label" value="${FPSafe.esc(data.label || "")}"></div>
      <div class="form-group" style="margin-bottom:0;"><label>URL</label><input type="url" class="note-link-url" value="${FPSafe.esc(data.url || "")}" placeholder="https://..."></div>
    `;
    container.appendChild(row);
  }

  async saveNotes() {
    const notes = document.getElementById("cms-room-notes").value.trim();
    const notesLinks = Array.from(document.getElementById("cms-notes-links-container").children)
      .map((row) => ({
        label: row.querySelector(".note-link-label").value.trim(),
        url: row.querySelector(".note-link-url").value.trim()
      }))
      .filter((l) => l.url);

    try {
      await this.database.ref(`configs/${this.eventType}/${this.eventId}`).update({
        notes: notes || null,
        notesLinks: notesLinks.length ? notesLinks : null
      });
      this.roomItem.notes = notes;
      this.roomItem.notesLinks = notesLinks;
      document.getElementById("notes-modal").style.display = "none";
      this.renderNotesSection();
    } catch (e) {
      alert("Error saving notes: " + e.message);
    }
  }

  async prefillForUser() {
    const user = window.authManager?.auth?.currentUser;
    const authProfile = window.authManager?.userProfile;
    const hintEl = document.getElementById("join-form-hint");

    if (!user || !authProfile) {
      if (hintEl) hintEl.innerText = "Enter your name (and optional location/link) to join as a guest.";
      return;
    }

    if (hintEl) hintEl.innerText = "Logged in — your profile details have been pre-filled.";
    const nameEl = document.getElementById("room-name");
    if (nameEl && !nameEl.value) nameEl.value = authProfile.fullName || authProfile.username || "";

    try {
      const profSnap = await this.database.ref(`profiles/${user.uid}`).once("value");
      if (!profSnap.exists()) return;
      const p = profSnap.val() || {};

      if (nameEl && p.fullName && (!nameEl.value || nameEl.value === authProfile.username)) {
        nameEl.value = String(p.fullName).trim();
      }

      const cityEl = document.getElementById("room-city");
      const countryEl = document.getElementById("room-country");
      const expEl = document.getElementById("room-experience");
      const bgEl = document.getElementById("room-background");
      const linkedinEl = document.getElementById("room-linkedin");
      const githubEl = document.getElementById("room-github");
      const typeEl = document.getElementById("room-link-type");
      const urlEl = document.getElementById("room-link-url");

      if (cityEl && !cityEl.value && p.city) cityEl.value = p.city;
      if (countryEl && !countryEl.value && p.country) countryEl.value = p.country;
      if (expEl && !expEl.value && p.experience) expEl.value = p.experience;
      if (bgEl && !bgEl.value && p.background) bgEl.value = p.background;

      const links = p.links || [];
      const liLink = links.find((l) => l.type === "linkedin" && FPSafe.isValidLinkedInUrl(l.url));
      const ghLink = links.find((l) => l.type === "github" && FPSafe.isValidGitHubUrl(l.url));
      if (linkedinEl && !linkedinEl.value && liLink) linkedinEl.value = liLink.url;
      if (githubEl && !githubEl.value && ghLink) githubEl.value = ghLink.url;

      if (urlEl && !urlEl.value) {
        const preferred = links.find((l) => l.url && l.type !== "linkedin" && l.type !== "github");
        if (preferred) {
          if (typeEl && ClassroomApp.LINK_ICONS[preferred.type]) typeEl.value = preferred.type;
          urlEl.value = preferred.url;
        } else if (p.website) {
          if (typeEl) typeEl.value = "website";
          urlEl.value = p.website;
        }
      }
    } catch (e) {
      /* optional profile prefill */
    }
  }

  subscribeRoster() {
    if (!this.roomPath) return;
    this.database.ref(this.roomPath).on("value", (snap) => {
      this.attendees = snap.val() || {};
      this.renderRoster();
    });
  }

  _syncVisibility() {
    const myKey = this._getCurrentAttendeeKey();
    const inRoom = Boolean(this.attendees[myKey]);

    const showBtn = document.getElementById("show-enter-form-btn");
    const leaveBtn = document.getElementById("leave-room-btn");
    const formCard = document.getElementById("enter-form-card");
    const rosterCard = document.getElementById("roster-card");

    if (showBtn) {
      showBtn.style.display = this.roomItem ? "inline-flex" : "none";
      showBtn.innerText = inRoom ? "Edit My Info" : "Enter Classroom";
    }
    if (leaveBtn) leaveBtn.style.display = inRoom ? "inline-flex" : "none";
    if (formCard) formCard.style.display = this.formOpen ? "block" : "none";
    if (rosterCard) rosterCard.style.display = inRoom ? "block" : "none";
  }

  renderRoster() {
    this._syncVisibility();

    const listEl = document.getElementById("roster-list");
    const countEl = document.getElementById("roster-count");
    if (!listEl) return;

    const entries = Object.entries(this.attendees).filter(([k, v]) => k !== "null" && v && v.name);
    entries.sort(([, a], [, b]) => {
      if (Boolean(a.isMember) !== Boolean(b.isMember)) return a.isMember ? -1 : 1;
      return (a.name || "").localeCompare(b.name || "", undefined, { sensitivity: "base" });
    });

    if (countEl) {
      countEl.innerText = `${entries.length} ${entries.length === 1 ? "attendee" : "attendees"}`;
    }

    if (entries.length === 0) {
      listEl.innerHTML = `<p class="empty-roster">No one is in this classroom yet.</p>`;
      return;
    }

    listEl.innerHTML = entries
      .map(([k, a]) => {
        const loc = [a.city, a.country].filter(Boolean).join(", ");
        const metaParts = [a.status, a.background, a.experience, loc].filter(Boolean);
        const badgeClass = a.isMember ? "member" : "guest";
        const memberUsername = a.isMember ? (a.username || this.uidToUsername[k] || "") : "";
        const badgeHTML = a.isMember
          ? (memberUsername
              ? `<a href="profile.html?user=${encodeURIComponent(memberUsername)}" class="attendee-badge member" style="text-decoration:none;">View Profile</a>`
              : `<a href="profile.html" class="attendee-badge member" style="text-decoration:none;">View Profile</a>`)
          : `<span class="attendee-badge guest">Guest</span>`;

        const actionLinks = [];
        if (a.linkedin && FPSafe.isValidLinkedInUrl(a.linkedin)) {
          actionLinks.push(`<a href="${FPSafe.esc(a.linkedin)}" target="_blank" rel="noopener noreferrer" class="social-link" title="LinkedIn" aria-label="LinkedIn">${ClassroomApp.LINK_ICONS.linkedin.svg}</a>`);
        }
        if (a.github && FPSafe.isValidGitHubUrl(a.github)) {
          actionLinks.push(`<a href="${FPSafe.esc(a.github)}" target="_blank" rel="noopener noreferrer" class="social-link" title="GitHub" aria-label="GitHub">${ClassroomApp.LINK_ICONS.github.svg}</a>`);
        }
        const safeUrl = FPSafe.url(a.linkUrl);
        if (safeUrl && safeUrl !== a.linkedin && safeUrl !== a.github) {
          const iconMeta = ClassroomApp.LINK_ICONS[a.linkType] || ClassroomApp.LINK_ICONS.website;
          actionLinks.push(`<a href="${FPSafe.esc(safeUrl)}" target="_blank" rel="noopener noreferrer" class="social-link" title="${FPSafe.esc(iconMeta.label)}" aria-label="${FPSafe.esc(iconMeta.label)}">${iconMeta.svg}</a>`);
        }
        actionLinks.push(`<button type="button" class="btn btn-secondary btn-small admin-only" style="color:var(--red-text); border-color:rgba(153,56,73,0.45);" onclick="window.classroomApp.removeAttendee('${FPSafe.esc(k)}')">Remove</button>`);

        return `
          <div class="attendee-row">
            <div class="attendee-info">
              <div class="attendee-name-line">
                <span class="attendee-name">${FPSafe.esc(a.name)}</span>
                ${badgeHTML}
              </div>
              ${metaParts.length ? `<span class="attendee-location">${metaParts.map((m) => FPSafe.esc(m)).join(" · ")}</span>` : ""}
            </div>
            <div class="attendee-actions">${actionLinks.join("")}</div>
          </div>
        `;
      })
      .join("");
  }

  async enterRoom() {
    const name = document.getElementById("room-name").value.trim();
    if (!name) return alert("Please enter your name.");
    if (name.length > 80) return alert("Name must be 80 characters or fewer.");
    if (/[<>"'&`]/.test(name)) return alert("Name cannot contain <, >, \", ', &, or `.");

    const city = document.getElementById("room-city").value.trim();
    const country = document.getElementById("room-country").value.trim();
    const experience = document.getElementById("room-experience")?.value || "";
    const background = document.getElementById("room-background")?.value || "";
    const status = document.getElementById("room-status")?.value || "";
    const linkedin = document.getElementById("room-linkedin")?.value.trim() || "";
    const github = document.getElementById("room-github")?.value.trim() || "";
    const linkType = document.getElementById("room-link-type").value;
    const linkUrl = document.getElementById("room-link-url").value.trim();

    if (city.length > 80) return alert("City must be 80 characters or fewer.");
    if (country.length > 80) return alert("Country must be 80 characters or fewer.");
    if (linkedin && (linkedin.length > 300 || !FPSafe.isValidLinkedInUrl(linkedin))) {
      return alert("Please enter a valid LinkedIn URL (e.g. https://www.linkedin.com/in/your-name).");
    }
    if (github && (github.length > 300 || !FPSafe.isValidGitHubUrl(github))) {
      return alert("Please enter a valid GitHub URL (e.g. https://github.com/your-username).");
    }
    if (linkUrl && (linkUrl.length > 300 || !FPSafe.isHttpUrl(linkUrl))) {
      return alert("Please enter a valid http(s) URL (max 300 characters) for your link.");
    }

    const user = window.authManager?.auth?.currentUser;
    const isMember = Boolean(user && window.authManager?.userProfile);
    const attendeeKey = this._getCurrentAttendeeKey();

    const payload = {
      name,
      isMember,
      joinedAt: Date.now()
    };
    if (isMember && window.authManager?.userProfile?.username) {
      payload.username = window.authManager.userProfile.username;
    }
    if (city) payload.city = city;
    if (country) payload.country = country;
    if (experience) payload.experience = experience;
    if (background) payload.background = background;
    if (status) payload.status = status;
    if (linkedin) payload.linkedin = linkedin;
    if (github) payload.github = github;
    if (linkUrl) {
      payload.linkType = linkType;
      payload.linkUrl = linkUrl;
    }

    try {
      await this.database.ref(`${this.roomPath}/${attendeeKey}`).set(payload);
      this.formOpen = false;
      this._syncVisibility();
    } catch (e) {
      alert("Unable to enter classroom: " + e.message);
    }
  }

  async leaveRoom() {
    const attendeeKey = this._getCurrentAttendeeKey();
    try {
      await this.database.ref(`${this.roomPath}/${attendeeKey}`).remove();
      this.formOpen = false;
      this._syncVisibility();
    } catch (e) {
      alert("Unable to leave classroom: " + e.message);
    }
  }

  async removeAttendee(attendeeKey) {
    if (!attendeeKey || !this.roomPath) return;
    const name = this.attendees[attendeeKey]?.name || "this attendee";
    if (!confirm(`Remove "${name}" from this classroom?`)) return;
    try {
      await this.database.ref(`${this.roomPath}/${attendeeKey}`).remove();
    } catch (e) {
      alert("Unable to remove attendee: " + e.message);
    }
  }
}

bootstrapApp(ClassroomApp, (app) => {
  window.classroomApp = app;
});
