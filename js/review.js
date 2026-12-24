/**
 * review.js
 * Admin review queue for approving or rejecting user-submitted add requests.
 */
class ReviewApp extends RequestsBase {
  constructor() {
    super();
    this.requestsMap = {};
  }

  init() {
    this.onAuthReady(() => this.loadQueue());
  }

  loadQueue() {
    const statusEl = document.getElementById("review-status");
    const gateEl = document.getElementById("review-gate");
    const listEl = document.getElementById("review-list");
    const { user, profile } = this.getCurrentAuth();

    this.clearListener();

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
          <div class="glass-card req-empty">
            <h3>Admin Access Required</h3>
            <p>Only administrators can review and approve community submissions.</p>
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

  renderRequests(data) {
    const listEl = document.getElementById("review-list");
    if (!listEl) return;

    const entries = Object.entries(data).sort((a, b) => (b[1]?.createdAt || 0) - (a[1]?.createdAt || 0));
    listEl.style.display = "flex";

    if (entries.length === 0) {
      listEl.innerHTML = `
        <div class="glass-card req-empty">
          <h3>All caught up</h3>
          <p>There are no pending submission requests to review.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = entries
      .map(([reqId, req]) => {
        const requester = req.username || req.uid || "Unknown user";
        const safeId = window.FPSafe.esc(reqId);
        return this.buildRequestCard(reqId, req, {
          metaHeaderHTML: `<span class="req-requester">Requested by <strong>${window.FPSafe.esc(requester)}</strong></span>`,
          footerHTML: `
            <div class="req-actions">
              <button class="btn btn-primary btn-small" onclick="window.reviewApp.approve('${safeId}')">Approve</button>
              <button class="btn btn-secondary btn-small" onclick="window.reviewApp.reject('${safeId}')">Reject</button>
            </div>
          `
        });
      })
      .join("");
  }

  setCardBusy(reqId, busy) {
    const card = document.getElementById(`req-card-${reqId}`);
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
        if (!req.targetGroupKey) throw new Error("Missing target section key on resource request.");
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
        const nextKey = window.generateNewDatabaseKey(snap.val() || {});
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
