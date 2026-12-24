/**
 * Shared OOP base class for RequestsApp (user pending view) and ReviewApp (admin queue).
 * Eliminates duplicated type labels, date formatting, link rendering, and card markup.
 */
class RequestsBase {
  static TYPE_LABELS = {
    resources: "Study Resources",
    courses: "Course Series",
    code_workspace: "Code Workspace",
    workshops: "Live Workshop",
    cohorts: "Cohort"
  };

  constructor() {
    this.database = firebase.database();
    this.activeRef = null;
  }

  onAuthReady(callback) {
    document.addEventListener("auth-resolved", callback);
    if (window.authManager && (window.authManager.userProfile !== null || document.body.classList.contains("logged-in-mode"))) {
      callback();
    }
  }

  clearListener() {
    if (this.activeRef) {
      this.activeRef.off();
      this.activeRef = null;
    }
  }

  getCurrentAuth() {
    const user = (window.authManager && window.authManager.auth && window.authManager.auth.currentUser) || firebase.auth().currentUser;
    const profile = window.authManager && window.authManager.userProfile;
    return { user, profile };
  }

  getTypeLabel(type) {
    return RequestsBase.TYPE_LABELS[type] || type || "Submission";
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
      links.push({ label: payload.desc || "Resource Link", url: payload.link });
    }
    if (payload && Array.isArray(payload.resources)) {
      payload.resources.forEach((r) => {
        if (r && r.link) links.push({ label: r.desc || "Website", url: r.link });
      });
    }
    if (payload && Array.isArray(payload.links)) {
      payload.links.forEach((l) => {
        if (l && l.url) links.push({ label: l.label || "Website", url: l.url });
      });
    }
    if (links.length === 0) return "";
    const anchors = links
      .map((l) => {
        const safeUrl = window.FPSafe.url(l.url);
        if (!safeUrl) return "";
        return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-small">${window.FPSafe.esc(l.label)}</a>`;
      })
      .filter(Boolean);
    return anchors.length ? `<div class="req-links-row">${anchors.join("")}</div>` : "";
  }

  buildRequestCard(reqId, req, { badgeHTML = "", metaHeaderHTML = "", footerHTML = "" } = {}) {
    const payload = req.payload || {};
    const typeLabel = this.getTypeLabel(req.type);
    const title = payload.title || "Untitled Request";
    const desc = payload.info || "";
    const metaParts = [];
    if (req.targetGroupTitle || req.targetGroupKey) {
      metaParts.push(`Section: ${req.targetGroupTitle || req.targetGroupKey}`);
    }
    if (payload.instructor) metaParts.push(`Instructor: ${payload.instructor}`);
    if (payload.team) metaParts.push(`Team: ${payload.team}`);
    if (payload.time || payload.timeline) metaParts.push(`Time: ${payload.time || payload.timeline}`);
    if (payload.topic) metaParts.push(`Topics: ${payload.topic}`);
    if (payload.university) metaParts.push(`University: ${payload.university}`);
    if (payload.platform) metaParts.push(`Platform: ${payload.platform}`);

    const submittedAt = this.formatDate(req.createdAt);
    const safeId = window.FPSafe.esc(reqId);

    return `
      <article class="glass-card req-card" id="req-card-${safeId}">
        <div class="req-card-top">
          <div class="req-badges">
            <span class="req-badge req-badge-type">${window.FPSafe.esc(typeLabel)}</span>
            ${badgeHTML}
            ${metaHeaderHTML}
          </div>
          ${submittedAt ? `<span class="req-time">${window.FPSafe.esc(submittedAt)}</span>` : ""}
        </div>
        <h3 class="req-title">${window.FPSafe.esc(title)}</h3>
        ${metaParts.length ? `<div class="req-meta">${metaParts.map((m) => window.FPSafe.esc(m)).join(" • ")}</div>` : ""}
        ${desc ? `<p class="req-desc">${window.FPSafe.multiline(desc)}</p>` : ""}
        ${this.renderLinks(payload)}
        ${footerHTML}
      </article>
    `;
  }
}

window.RequestsBase = RequestsBase;
