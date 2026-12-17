/**
 * Reusable favourite/upvote manager backed by Firebase Realtime Database and localStorage.
 * Works for both logged-in users and unique non-logged-in visitors with single-click response.
 */
class UpvoteManager {
  constructor(database, nodeName, globalInstanceExpr) {
    this.database = database;
    this.nodeName = nodeName;
    this.globalInstanceExpr = globalInstanceExpr;
    this.counts = {};
    this._ref = null;
  }

  subscribe() {
    if (this._ref) this._ref.off();
    this._ref = this.database.ref(`upvotes/${this.nodeName}`);
    this._ref.on("value", (snap) => {
      this.counts = snap.val() || {};
      this.refreshButtons();
    });
  }

  setNode(nodeName) {
    if (this.nodeName === nodeName) return;
    if (this._ref) this._ref.off();
    this.nodeName = nodeName;
    this.counts = {};
    this.subscribe();
  }

  _storageKey(itemKey) {
    return `fp_upvote_${this.nodeName}_${itemKey}`;
  }

  hasUpvoted(itemKey) {
    return localStorage.getItem(this._storageKey(itemKey)) === "true";
  }

  getCount(itemKey) {
    const val = this.counts?.[itemKey];
    if (typeof val === "number") return val;
    if (val && typeof val.total === "number") return val.total;
    return 0;
  }

  refreshButtons() {
    document.querySelectorAll(".upvote-btn[data-upvote-key]").forEach((btn) => {
      const k = btn.getAttribute("data-upvote-key");
      const countEl = btn.querySelector(".upvote-count");
      if (countEl) countEl.innerText = String(this.getCount(k));
      btn.classList.toggle("upvoted", this.hasUpvoted(k));
    });
  }

  async toggle(itemKey, event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const storageKey = this._storageKey(itemKey);
    const alreadyUpvoted = this.hasUpvoted(itemKey);
    const delta = alreadyUpvoted ? -1 : 1;

    if (alreadyUpvoted) {
      localStorage.removeItem(storageKey);
    } else {
      localStorage.setItem(storageKey, "true");
    }

    this.counts[itemKey] = { total: Math.max(0, this.getCount(itemKey) + delta) };
    this.refreshButtons();

    try {
      await this.database
        .ref(`upvotes/${this.nodeName}/${itemKey}/total`)
        .set(firebase.database.ServerValue.increment(delta));
    } catch (e) {
      console.warn("Favourite sync error:", e.message);
    }
  }

  buildButtonHTML(itemKey) {
    const count = this.getCount(itemKey);
    const activeClass = this.hasUpvoted(itemKey) ? " upvoted" : "";
    return `
      <button type="button" class="upvote-btn${activeClass}" data-upvote-key="${itemKey}" onclick="${this.globalInstanceExpr}.toggle('${itemKey}', event)" title="Favourite">
        <svg class="heart-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
        <span class="upvote-count">${count}</span>
      </button>
    `;
  }
}

window.UpvoteManager = UpvoteManager;
