/**
 * review.js
 * Admin review queue for approving or rejecting user-submitted add requests.
 */
class ReviewApp {
  constructor() {
    this.database = firebase.database();
    this.activeRef = null;
    this.requestsMap = {};
  }

  init() {
    document.addEventListener("auth-resolved", () => {
      this.loadQueue();
    });
    if (window.authManager && (window.authManager.userProfile !== null || document.body.classList.contains("logged-in-mode"))) {
      this.loadQueue();
    }
  }

  loadQueue() {
    const statusEl = document.getElementById("review-status");
    const gateEl = document.getElementById("review-gate");
    const listEl = document.getElementById("review-list");

    const user = (window.authManager && window.authManager.auth && window.authManager.auth.currentUser) || firebase.auth().currentUser;
    const profile = window.authManager && window.authManager.userProfile;

    if (this.activeRef) {
      this.activeRef.off();
      this.activeRef = null;
    }

    if (!user) {
      if (statusEl) statusEl.style.display = "none";
      if (listEl) listEl.style.display = "none";
      if (gateEl) {
        gateEl.innerHTML = window.authManager.generateRestrictedHTML("Submission Review", "login");
        gateEl.style.display = "block";
      }
      return;
    }

    if (!profile || profile.role !== "admin") {
      if (statusEl) statusEl.style.display = "none";
      if (listEl) listEl.style.display = "none";
      if (gateEl) {
        gateEl.innerHTML = `
          <div class="glass-card" style="text-align:center; padding:36px 24px;">
            <h3 style="margin:0 0 8px 0; color:var(--text-primary);">Admin Access Required</h3>
            <p style="margin:0; color:var(--text-secondary);">Only administrators can review and approve community submissions.</p>
          </div>
        `;
        gateEl.style.display = "block";
      }
      return;
    }

    if (gateEl) {
      gateEl.innerHTML = "";
      gateEl.style.display = "none";
    }

    this.activeRef = this.database.ref("requests");
    this.activeRef.on(
      "value",
      (snap) => {
        if (statusEl) statusEl.style.display = "none";
        this.requestsMap = snap.val() || {};
        this.renderRequests(this.requestsMap);
      },
      (err) => {
        if (statusEl) {
          statusEl.style.display = "block";
          statusEl.textContent = "Failed to load review queue: " + err.message;
        }
      }
    );
  }

  getTypeLabel(type) {
    const labels = {
      resources: "Study Resources",
      courses: "Course Series",
      code_workspace: "Code Workspace",
      workshops: "Live Workshop",
      cohorts: "Cohort"
    };
    return labels[type] || type || "Submission";
  }

  formatDate(ts) {
    if (!ts) return "";
    try {
      return new Date(ts).toLocaleString();
    } catch (_) {
      return "";
    }
  }

  renderLinks(payload) {
    const links = [];
    if (payload && payload.link) {
      links.push({ label: "Resource Link", url: payload.link });
    }
    if (payload && Array.isArray(payload.links)) {
      payload.links.forEach((l) => {
        if (l && l.url) {
          links.push({ label: l.label || "Website", url: l.url });
        }
      });
    }
    if (links.length === 0) return "";
    const anchors = links
      .map((l) => {
        const safeUrl = window.FPSafe.url(l.url);
        if (!safeUrl) return "";
        return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-small" style="text-decoration:none;">${window.FPSafe.esc(l.label)}</a>`;
      })
      .filter(Boolean);
    return anchors.length ? `<div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;">${anchors.join("")}</div>` : "";
  }

  renderRequests(data) {
    const listEl = document.getElementById("review-list");
    if (!listEl) return;

    const entries = Object.entries(data).sort((a, b) => (b[1]?.createdAt || 0) - (a[1]?.createdAt || 0));
    listEl.style.display = "flex";

    if (entries.length === 0) {
      listEl.innerHTML = `
        <div class="glass-card" style="text-align:center; padding:36px 24px;">
          <h3 style="margin:0 0 8px 0; color:var(--text-primary);">All caught up</h3>
          <p style="margin:0; color:var(--text-secondary);">There are no pending submission requests to review.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = entries
      .map(([reqId, req]) => {
        const payload = req.payload || {};
        const typeLabel = this.getTypeLabel(req.type);
        const title = payload.title || "Untitled Request";
        const desc = payload.desc || payload.info || "";
        const requester = req.username || req.uid || "Unknown user";
        const metaParts = [];
        if (req.targetGroupTitle || req.targetGroupKey) {
          metaParts.push(`Section: ${req.targetGroupTitle || req.targetGroupKey}`);
        }
        if (payload.instructor) metaParts.push(`Instructor: ${payload.instructor}`);
        if (payload.team) metaParts.push(`Team: ${payload.team}`);
        if (payload.time) metaParts.push(`Time: ${payload.time}`);
        if (payload.topic) metaParts.push(`Topics: ${payload.topic}`);
        if (payload.university) metaParts.push(`University: ${payload.university}`);
        if (payload.platform) metaParts.push(`Platform: ${payload.platform}`);

        const submittedAt = this.formatDate(req.createdAt);
        const safeId = window.FPSafe.esc(reqId);

        return `
          <article class="glass-card" id="review-card-${safeId}" style="padding:20px 24px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap; margin-bottom:8px;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span style="font-size:0.75rem; font-weight:600; padding:3px 10px; border-radius:999px; background:rgba(20,184,166,0.14); color:var(--accent-primary); border:1px solid rgba(20,184,166,0.3);">${window.FPSafe.esc(typeLabel)}</span>
                <span style="font-size:0.82rem; color:var(--text-secondary);">Requested by <strong style="color:var(--text-primary);">${window.FPSafe.esc(requester)}</strong></span>
              </div>
              ${submittedAt ? `<span style="font-size:0.8rem; color:var(--text-secondary);">${window.FPSafe.esc(submittedAt)}</span>` : ""}
            </div>
            <h3 style="margin:6px 0 8px 0; color:var(--text-primary); font-size:1.1rem;">${window.FPSafe.esc(title)}</h3>
            ${metaParts.length ? `<div style="font-size:0.85rem; color:var(--text-secondary); margin-bottom:8px;">${metaParts.map((m) => window.FPSafe.esc(m)).join(" • ")}</div>` : ""}
            ${desc ? `<p style="margin:0; color:var(--text-secondary); font-size:0.92rem; line-height:1.5;">${window.FPSafe.multiline(desc)}</p>` : ""}
            ${this.renderLinks(payload)}
            <div style="display:flex; gap:10px; margin-top:16px; padding-top:12px; border-top:1px solid var(--border-subtle);">
              <button class="btn btn-primary btn-small" onclick="window.reviewApp.approve('${safeId}')">Approve</button>
              <button class="btn btn-secondary btn-small" onclick="window.reviewApp.reject('${safeId}')">Reject</button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  setCardBusy(reqId, busy) {
    const card = document.getElementById(`review-card-${reqId}`);
    if (!card) return;
    card.querySelectorAll("button").forEach((btn) => {
      btn.disabled = busy;
    });
  }

  async approve(reqId) {
    const req = this.requestsMap[reqId];
    if (!req || !req.type || !req.payload) return;

    this.setCardBusy(reqId, true);
    try {
      const type = req.type;
      if (type === "resources" || type === "courses" || type === "code_workspace") {
        if (!req.targetGroupKey) {
          throw new Error("Missing target section key on resource request.");
        }
        const item = {
          title: req.payload.title || "",
          desc: req.payload.desc || "",
          link: req.payload.link || ""
        };
        const listRef = this.database.ref(`configs/${type}/${req.targetGroupKey}/resources`);
        await listRef.transaction((current) => {
          const arr = Array.isArray(current)
            ? current.slice()
            : current && typeof current === "object"
              ? Object.values(current)
              : [];
          arr.push(item);
          return arr;
        });
      } else if (type === "workshops" || type === "cohorts") {
        const typeRef = this.database.ref(`configs/${type}`);
        const snap = await typeRef.once("value");
        const existing = snap.val() || {};
        const nextKey = window.generateNewDatabaseKey(existing);
        await this.database.ref(`configs/${type}/${nextKey}`).set(req.payload);
      } else {
        throw new Error(`Unsupported request type: ${type}`);
      }

      await this.database.ref(`requests/${reqId}`).remove();
    } catch (err) {
      alert("Error approving request: " + err.message);
      this.setCardBusy(reqId, false);
    }
  }

  async reject(reqId) {
    this.setCardBusy(reqId, true);
    try {
      await this.database.ref(`requests/${reqId}`).remove();
    } catch (err) {
      alert("Error rejecting request: " + err.message);
      this.setCardBusy(reqId, false);
    }
  }
}

bootstrapApp(ReviewApp, (app) => {
  window.reviewApp = app;
  app.init();
});
