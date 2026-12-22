/**
 * requests.js
 * Displays only currently pending submission requests for the signed-in user.
 */
class RequestsApp {
  constructor() {
    this.database = firebase.database();
    this.activeRef = null;
  }

  init() {
    document.addEventListener("auth-resolved", () => {
      this.loadRequests();
    });
    if (window.authManager && (window.authManager.userProfile !== null || document.body.classList.contains("logged-in-mode"))) {
      this.loadRequests();
    }
  }

  loadRequests() {
    const statusEl = document.getElementById("requests-status");
    const gateEl = document.getElementById("requests-gate");
    const listEl = document.getElementById("requests-list");

    const user = (window.authManager && window.authManager.auth && window.authManager.auth.currentUser) || firebase.auth().currentUser;
    const profile = window.authManager && window.authManager.userProfile;

    if (this.activeRef) {
      this.activeRef.off();
      this.activeRef = null;
    }

    if (!user || !profile) {
      if (statusEl) statusEl.style.display = "none";
      if (listEl) listEl.style.display = "none";
      if (gateEl) {
        gateEl.innerHTML = window.authManager.generateRestrictedHTML("Pending Requests", "login");
        gateEl.style.display = "block";
      }
      return;
    }

    if (gateEl) {
      gateEl.innerHTML = "";
      gateEl.style.display = "none";
    }

    this.activeRef = this.database.ref("requests").orderByChild("uid").equalTo(user.uid);
    this.activeRef.on(
      "value",
      (snap) => {
        if (statusEl) statusEl.style.display = "none";
        const data = snap.val() || {};
        this.renderRequests(data);
      },
      (err) => {
        if (statusEl) {
          statusEl.style.display = "block";
          statusEl.textContent = "Failed to load pending requests: " + err.message;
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
    const listEl = document.getElementById("requests-list");
    if (!listEl) return;

    const entries = Object.entries(data).sort((a, b) => (b[1]?.createdAt || 0) - (a[1]?.createdAt || 0));
    listEl.style.display = "flex";

    if (entries.length === 0) {
      listEl.innerHTML = `
        <div class="glass-card" style="text-align:center; padding:36px 24px;">
          <h3 style="margin:0 0 8px 0; color:var(--text-primary);">No pending requests</h3>
          <p style="margin:0 0 18px 0; color:var(--text-secondary);">You have no submissions waiting for admin review right now.</p>
          <div style="display:flex; justify-content:center; flex-wrap:wrap; gap:10px;">
            <a href="resources.html" class="btn btn-secondary btn-small" style="text-decoration:none;">Study Resources</a>
            <a href="workshops.html" class="btn btn-secondary btn-small" style="text-decoration:none;">Live Workshops</a>
            <a href="cohorts.html" class="btn btn-secondary btn-small" style="text-decoration:none;">Cohorts</a>
          </div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = entries
      .map(([, req]) => {
        const payload = req.payload || {};
        const typeLabel = this.getTypeLabel(req.type);
        const title = payload.title || "Untitled Request";
        const desc = payload.desc || payload.info || "";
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

        return `
          <article class="glass-card" style="padding:20px 24px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap; margin-bottom:8px;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span style="font-size:0.75rem; font-weight:600; padding:3px 10px; border-radius:999px; background:rgba(20,184,166,0.14); color:var(--accent-primary); border:1px solid rgba(20,184,166,0.3);">${window.FPSafe.esc(typeLabel)}</span>
                <span style="font-size:0.75rem; font-weight:600; padding:3px 10px; border-radius:999px; background:rgba(245,158,11,0.14); color:#fbbf24; border:1px solid rgba(245,158,11,0.3);">Pending Review</span>
              </div>
              ${submittedAt ? `<span style="font-size:0.8rem; color:var(--text-secondary);">Submitted ${window.FPSafe.esc(submittedAt)}</span>` : ""}
            </div>
            <h3 style="margin:6px 0 8px 0; color:var(--text-primary); font-size:1.1rem;">${window.FPSafe.esc(title)}</h3>
            ${metaParts.length ? `<div style="font-size:0.85rem; color:var(--text-secondary); margin-bottom:8px;">${metaParts.map((m) => window.FPSafe.esc(m)).join(" • ")}</div>` : ""}
            ${desc ? `<p style="margin:0; color:var(--text-secondary); font-size:0.92rem; line-height:1.5;">${window.FPSafe.multiline(desc)}</p>` : ""}
            ${this.renderLinks(payload)}
          </article>
        `;
      })
      .join("");
  }
}

bootstrapApp(RequestsApp, (app) => {
  app.init();
});
