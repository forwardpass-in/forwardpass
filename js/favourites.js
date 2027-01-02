/**
 * Favourites (♥) — the single implementation used by every page
 * (resources, workspace, courses, workshops, cohorts).
 *
 *   Favourites.attach(node)              live counts + load this visitor's favourites for a DB node
 *   Favourites.button(node, id, opts)    HTML for one heart button  (opts.compact for list bullets)
 *   Favourites.toggle(node, id)          add/remove (also wired automatically, see below)
 *   Favourites.count(node, id) / has(node, id)
 *
 * Pages never wire click handlers: one delegated listener handles every
 * <button data-fav-node data-fav-id>, including buttons rendered later.
 *
 * WHO is favouriting
 *   Signed-in members only (authenticated Firebase uid). Guests who click a heart
 *   are prompted to log in / register. Favourites are stored on the server
 *   against that uid, so they follow the member across refreshes and devices.
 *
 * DATA (enforced by data/firebase_rules.txt)
 *   favourites/<node>/<uid>/<item> = true      who favourited what
 *   upvotes/<node>/<item>/total    = number    existing counter path (counts are preserved);
 *                                              must change by exactly ±1 together with the record above
 *
 * localStorage is only a paint cache (no flash of empty hearts); the server is the truth.
 */
(function () {
  const CACHE = "fp_fav_";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const HEART = '<svg class="fav-heart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';

  /** Small self-contained toast so this module has no UI dependencies. */
  function notify(message) {
    let box = document.getElementById("fav-toasts");
    if (!box) {
      box = document.createElement("div");
      box.id = "fav-toasts";
      box.setAttribute("aria-live", "polite");
      document.body.appendChild(box);
    }
    const t = document.createElement("div");
    t.className = "fav-toast";
    t.setAttribute("role", "alert");
    t.textContent = message;
    box.appendChild(t);
    setTimeout(() => t.remove(), 5000);
  }

  class FavouriteStore {
    constructor() {
      this.db = null;
      this.counts = {}; // node -> { item: { total } }
      this.mine = {}; // node -> { item: true }
      this.attached = new Set();
      this.busy = new Set();
      this.authReady = null;
      this.timestamps = {}; // "node/id" -> ms
    }

    _readTimestamps(uid) {
      if (!uid) return {};
      try {
        return JSON.parse(localStorage.getItem(`fp_fav_ts_${uid}`) || "{}");
      } catch (_) {
        return {};
      }
    }

    _writeTimestamp(uid, node, id, add) {
      if (!uid) return;
      const map = this._readTimestamps(uid);
      const key = `${node}/${id}`;
      if (add) map[key] = Date.now();
      else delete map[key];
      this.timestamps = map;
      try {
        localStorage.setItem(`fp_fav_ts_${uid}`, JSON.stringify(map));
      } catch (_) {
        /* ignore quota errors */
      }
    }

    timestamp(node, id) {
      const uid = firebase.auth && firebase.auth().currentUser && firebase.auth().currentUser.uid;
      if (uid && Object.keys(this.timestamps).length === 0) {
        this.timestamps = this._readTimestamps(uid);
      }
      return Number(this.timestamps[`${node}/${id}`] || 0);
    }

    _init() {
      if (this.db) return;
      this.db = firebase.database();
      const auth = firebase.auth();
      // Resolves with the *restored* session (or null) so we never create a second anonymous user
      // while a persisted one (or a logged-in account) is still being loaded.
      this.authReady = new Promise((resolve) => {
        let off;
        off = auth.onAuthStateChanged((u) => {
          if (off) off();
          resolve(u);
        });
      });
      // Re-read "my favourites" whenever the signed-in user changes (login / logout).
      auth.onAuthStateChanged(() => this.attached.forEach((n) => this._loadMine(n)));
    }

    /* ---------- reads ---------- */
    count(node, id) {
      const v = this.counts[node] && this.counts[node][id];
      return v && typeof v.total === "number" ? v.total : typeof v === "number" ? v : 0;
    }
    has(node, id) {
      return !!(this.mine[node] && this.mine[node][id]);
    }

    /** Start live counts for a node and load the visitor's favourites. Safe to call repeatedly. */
    attach(node) {
      this._init();
      if (this.attached.has(node)) return;
      this.attached.add(node);
      this.mine[node] = this._cacheRead(node); // instant paint; reconciled with the server below
      this.db.ref(`upvotes/${node}`).on(
        "value",
        (snap) => {
          this.counts[node] = snap.val() || {};
          this.refresh();
        },
        (err) => console.error("[favourites] cannot read counts:", err.message)
      );
      this._loadMine(node);
    }

    async _loadMine(node) {
      await this.authReady;
      const user = firebase.auth().currentUser;
      if (!user) {
        this.mine[node] = {};
        this._cacheWrite(node, null);
        return this.refresh();
      }
      try {
        const snap = await this.db.ref(`favourites/${node}/${user.uid}`).once("value");
        this.mine[node] = snap.val() || {};
        this._cacheWrite(node, user.uid);
      } catch (e) {
        console.error("[favourites] cannot load your favourites:", e.message);
      }
      this.refresh();
    }

    async _uid() {
      await this.authReady;
      const cur = firebase.auth().currentUser;
      return cur && !cur.isAnonymous ? cur.uid : null;
    }

    /* ---------- paint cache ---------- */
    _cacheRead(node) {
      try {
        const c = JSON.parse(localStorage.getItem(CACHE + node) || "null");
        return c && c.ids ? c.ids : {};
      } catch (e) {
        return {};
      }
    }
    _cacheWrite(node, uid) {
      try {
        if (!uid) localStorage.removeItem(CACHE + node);
        else localStorage.setItem(CACHE + node, JSON.stringify({ uid, ids: this.mine[node] || {} }));
      } catch (e) {
        /* storage unavailable: harmless, it is only a cache */
      }
    }

    /* ---------- UI ---------- */
    button(node, id, opts = {}) {
      const on = this.has(node, id);
      return `<button type="button" class="fav-btn${opts.compact ? " fav-compact" : ""}${on ? " is-fav" : ""}" data-fav-node="${esc(node)}" data-fav-id="${esc(id)}" aria-pressed="${on}" aria-label="Favourite" title="Favourite">${HEART}<span class="fav-count">${this.count(node, id)}</span></button>`;
    }

    refresh() {
      document.querySelectorAll(".fav-btn[data-fav-node]").forEach((b) => {
        const n = b.dataset.favNode, i = b.dataset.favId, on = this.has(n, i);
        b.classList.toggle("is-fav", on);
        b.setAttribute("aria-pressed", String(on));
        const c = b.querySelector(".fav-count");
        if (c) c.textContent = String(this.count(n, i));
      });
    }

    /* ---------- write ---------- */
    async toggle(node, id) {
      this._init();
      const lock = `${node}/${id}`;
      if (this.busy.has(lock)) return; // ignore double-clicks while a write is in flight
      this.busy.add(lock);
      try {
        const uid = await this._uid();
        if (!uid) {
          const authModal = document.getElementById("auth-modal");
          if (authModal) authModal.style.display = "flex";
          return notify("Please log in or register to save favourites.");
        }

        const had = this.has(node, id), delta = had ? -1 : 1;
        const prevMine = this.mine[node] || {}, prevCounts = this.counts[node] || {};
        // optimistic UI
        this.mine[node] = { ...prevMine };
        if (had) delete this.mine[node][id];
        else this.mine[node][id] = true;
        this.counts[node] = { ...prevCounts, [id]: { total: Math.max(0, this.count(node, id) + delta) } };
        this.refresh();

        try {
          // One atomic write: the record of WHO + the counter. Rules require both to agree.
          await this.db.ref().update({
            [`favourites/${node}/${uid}/${id}`]: had ? null : true,
            [`upvotes/${node}/${id}/total`]: firebase.database.ServerValue.increment(delta),
          });
          this._writeTimestamp(uid, node, id, !had);
          this._cacheWrite(node, uid);
        } catch (e) {
          this.mine[node] = prevMine; // roll back so the UI never shows something the server refused
          this.counts[node] = prevCounts;
          this.refresh();
          console.error("[favourites] write rejected:", e.code || "", e.message);
          notify(/permission/i.test(e.message) ? "Couldn't save your favourite (permission denied). Please refresh and try again." : "Couldn't save your favourite. Check your connection and try again.");
        }
      } finally {
        this.busy.delete(lock);
      }
    }
  }

  window.Favourites = new FavouriteStore();

  // One delegated handler for every heart on every page.
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest(".fav-btn[data-fav-node]");
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    window.Favourites.toggle(b.dataset.favNode, b.dataset.favId);
  });
})();
