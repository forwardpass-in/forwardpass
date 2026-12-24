/**
 * requests.js
 * Displays only currently pending submission requests for the signed-in user.
 */
class RequestsApp extends RequestsBase {
  init() {
    this.onAuthReady(() => this.loadRequests());
  }

  loadRequests() {
    const statusEl = document.getElementById("requests-status");
    const gateEl = document.getElementById("requests-gate");
    const listEl = document.getElementById("requests-list");
    const { user, profile } = this.getCurrentAuth();

    this.clearListener();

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
        this.renderRequests(snap.val() || {});
      },
      (err) => {
        if (statusEl) {
          statusEl.style.display = "block";
          statusEl.textContent = "Failed to load pending requests: " + err.message;
        }
      }
    );
  }

  renderRequests(data) {
    const listEl = document.getElementById("requests-list");
    if (!listEl) return;

    const entries = Object.entries(data).sort((a, b) => (b[1]?.createdAt || 0) - (a[1]?.createdAt || 0));
    listEl.style.display = "flex";

    if (entries.length === 0) {
      listEl.innerHTML = `
        <div class="glass-card req-empty">
          <h3>No pending requests</h3>
          <p>You have no submissions waiting for admin review right now.</p>
          <div class="req-links-row" style="justify-content:center;">
            <a href="resources.html" class="btn btn-secondary btn-small">Study Resources</a>
            <a href="workshops.html" class="btn btn-secondary btn-small">Live Workshops</a>
            <a href="cohorts.html" class="btn btn-secondary btn-small">Cohorts</a>
          </div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = entries
      .map(([reqId, req]) =>
        this.buildRequestCard(reqId, req, {
          badgeHTML: `<span class="req-badge req-badge-pending">Pending Review</span>`
        })
      )
      .join("");
  }
}

bootstrapApp(RequestsApp, (app) => {
  app.init();
});
