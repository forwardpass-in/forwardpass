class EventsApp {
  constructor(database) {
    this.database = database;
    this.eventType = document.body.dataset.eventType || "workshops";
    this.isCohort = this.eventType === "cohorts";
    this.dbPath = `configs/${this.eventType}`;
    this.container = document.getElementById("events-container");
    this.rawData = {};
    this.upvoteCounts = {};
    this.searchQuery = "";

    document.getElementById("save-event-btn")?.addEventListener("click", () => this.saveEvent());
    const searchInput = document.getElementById("event-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        if (this.dataLoaded) this.renderEvents(this.rawData);
      });
    }
  }

  init() {
    const viewPath = `portal_views/${this.eventType}`;
    const viewKey = `visited_${this.eventType}_page`;
    new ViewCounter(this.database, viewPath, viewKey, "visitor-count").track();

    this.dataLoaded = false;
    document.addEventListener("auth-resolved", () => {
      if (!this.dataLoaded) {
        this.loadEvents();
        this.dataLoaded = true;
      } else {
        this.renderEvents(this.rawData);
      }
    });
  }

  async loadEvents() {
    const settings = await window.authManager.fetchSettings();
    const access = settings.RESOURCES_ACCESS_LEVEL || "unrestricted";
    const user = window.authManager.userProfile;
    const verified = window.authManager.auth.currentUser?.emailVerified;

    window.authManager.injectDiscordPromo(settings);

    if (access !== "unrestricted" && (!user || user.role !== "admin")) {
      const statusEl = document.getElementById("status-msg");
      if (statusEl) statusEl.style.display = "none";
      const label = this.isCohort ? "Cohorts" : "Live Workshops";
      if (!user) {
        this.container.innerHTML = window.authManager.generateRestrictedHTML(label, "login");
        return;
      }
      if (access === "enforce_verify_email" && !verified) {
        this.container.innerHTML = window.authManager.generateRestrictedHTML(label, "verify");
        return;
      }
    }

    try {
      const snapshot = await this.database.ref(this.dbPath).once("value");
      const statusEl = document.getElementById("status-msg");
      if (statusEl) statusEl.style.display = "none";

      this.database.ref(`upvotes/${this.eventType}`).on("value", (upSnap) => {
        this.upvoteCounts = upSnap.val() || {};
        this._refreshUpvoteButtons();
      });

      this.renderEvents(snapshot.exists() ? snapshot.val() : {});
    } catch (err) {
      const statusEl = document.getElementById("status-msg");
      if (statusEl) statusEl.style.display = "none";
      this.container.innerHTML = `<p class="error-text">Unable to load ${this.isCohort ? "cohorts" : "live workshops"}.</p>`;
    }
  }

  _getUpvoteStorageKey(key) {
    return `fp_upvote_${this.eventType}_${key}`;
  }

  _hasUpvoted(key) {
    return localStorage.getItem(this._getUpvoteStorageKey(key)) === "true";
  }

  _getUpvoteCount(key) {
    const val = this.upvoteCounts?.[key];
    if (typeof val === "number") return val;
    if (val && typeof val.total === "number") return val.total;
    return 0;
  }

  _refreshUpvoteButtons() {
    document.querySelectorAll(".upvote-btn[data-upvote-key]").forEach((btn) => {
      const k = btn.getAttribute("data-upvote-key");
      const countEl = btn.querySelector(".upvote-count");
      if (countEl) countEl.innerText = String(this._getUpvoteCount(k));
      btn.classList.toggle("upvoted", this._hasUpvoted(k));
    });
  }

  async toggleUpvote(key) {
    const storageKey = this._getUpvoteStorageKey(key);
    const alreadyUpvoted = this._hasUpvoted(key);
    const delta = alreadyUpvoted ? -1 : 1;

    if (alreadyUpvoted) {
      localStorage.removeItem(storageKey);
    } else {
      localStorage.setItem(storageKey, "true");
    }

    const current = this._getUpvoteCount(key);
    this.upvoteCounts[key] = { total: Math.max(0, current + delta) };
    this._refreshUpvoteButtons();

    try {
      await this.database
        .ref(`upvotes/${this.eventType}/${key}/total`)
        .set(firebase.database.ServerValue.increment(delta));
    } catch (e) {
      console.warn("Upvote sync error:", e.message);
    }
  }

  renderEvents(data) {
    this.rawData = data || {};
    this.container.innerHTML = "";
    const keys = Object.keys(this.rawData).filter((k) => k !== "null" && this.rawData[k]);

    const filteredKeys = keys.filter((key) => {
      if (!this.searchQuery) return true;
      const g = this.rawData[key];
      const hay = `${g.title || ""} ${g.topic || ""} ${g.instructor || ""} ${g.university || ""} ${g.platform || ""} ${g.time || ""} ${g.timeline || ""} ${g.info || ""}`.toLowerCase();
      return hay.includes(this.searchQuery);
    });

    if (filteredKeys.length === 0) {
      const msg = document.createElement("p");
      msg.className = "empty-events";
      msg.innerText = this.searchQuery
        ? `No ${this.isCohort ? "cohorts" : "workshops"} match "${this.searchQuery}".`
        : `No ${this.isCohort ? "cohorts" : "live workshops"} scheduled yet.`;
      this.container.appendChild(msg);
      return;
    }

    filteredKeys.forEach((key) => {
      this.container.appendChild(this.buildCard(key, this.rawData[key]));
    });
  }

  buildCard(key, item) {
    const card = document.createElement("article");
    card.className = this.isCohort ? "cohort-card" : "workshop-card";

    const topicHTML = item.topic ? `<span class="topic-pill">${item.topic}</span>` : "";
    const univHTML = item.university ? `<span class="platform-pill">${item.university}</span>` : "";
    const platHTML = item.platform ? `<span class="platform-pill">${item.platform}</span>` : "";
    const badgesHTML =
      topicHTML || univHTML || platHTML
        ? `<div class="${this.isCohort ? "cohort-badges" : "workshop-badges"}">${topicHTML}${univHTML}${platHTML}</div>`
        : "";

    const metaRows = [];
    if (item.instructor) {
      metaRows.push(`<div class="event-meta-row"><svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg><span class="event-meta-label">Instructor:</span> <span>${item.instructor}</span></div>`);
    }
    const schedule = item.timeline || item.time;
    if (schedule) {
      metaRows.push(`<div class="event-meta-row"><svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg><span class="event-meta-label">${this.isCohort ? "Timeline:" : "Time:"}</span> <span>${schedule}</span></div>`);
    }
    if (this.isCohort && (item.university || item.platform)) {
      const org = [item.university, item.platform].filter(Boolean).join(" · ");
      metaRows.push(`<div class="event-meta-row"><svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg><span class="event-meta-label">University / LMS:</span> <span>${org}</span></div>`);
    }

    const metaHTML = metaRows.length ? `<div class="event-meta-grid">${metaRows.join("")}</div>` : "";
    const infoHTML = item.info ? `<p class="event-info">${item.info}</p>` : "";

    const linksHTML = (item.resources || [])
      .map((r) => {
        if (!r.link && !r.desc && !r.title) return "";
        const label = r.desc || r.title || r.link;
        const anchor = r.link
          ? `<a href="${r.link}" target="_blank" rel="noopener">${label}</a>`
          : `<span>${label}</span>`;
        return `<li><svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>${r.title && r.desc ? `<strong>${r.title}:</strong> ` : ""}${anchor}</li>`;
      })
      .filter(Boolean)
      .join("");

    const activeClass = this._hasUpvoted(key) ? " upvoted" : "";
    const count = this._getUpvoteCount(key);

    card.innerHTML = `
      <div>
        ${badgesHTML}
        <div class="card-header-flex">
          <h2 class="card-title-text">${item.title}</h2>
          <button class="btn btn-secondary btn-small admin-only" onclick="window.eventsApp.openEventModal('${key}')">Edit</button>
        </div>
        ${metaHTML}
        ${infoHTML}
        ${linksHTML ? `<ul class="event-links-list">${linksHTML}</ul>` : ""}
      </div>
      <div class="event-card-footer">
        <button type="button" class="upvote-btn${activeClass}" data-upvote-key="${key}" onclick="window.eventsApp.toggleUpvote('${key}')" title="Upvote">
          <svg fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><polyline points="18 15 12 9 6 15"></polyline></svg>
          <span class="upvote-count">${count}</span>
        </button>
        <span style="font-size:11.5px; color:var(--text-muted);">${this.isCohort ? "Cohort Course" : "Live Workshop"}</span>
      </div>
    `;
    return card;
  }

  openEventModal(editKey = null) {
    const modal = document.getElementById("event-modal");
    document.getElementById("event-modal-title").innerText = editKey
      ? `Edit ${this.isCohort ? "Cohort" : "Workshop"}`
      : `Add ${this.isCohort ? "Cohort" : "Workshop"}`;
    document.getElementById("event-edit-key").value = editKey || "";

    const linksContainer = document.getElementById("event-links-container");
    linksContainer.innerHTML = "";

    const item = editKey && this.rawData[editKey] ? this.rawData[editKey] : {};
    document.getElementById("cms-event-title").value = item.title || "";
    document.getElementById("cms-event-topic").value = item.topic || "";
    document.getElementById("cms-event-instructor").value = item.instructor || "";
    document.getElementById("cms-event-time").value = item.timeline || item.time || "";
    document.getElementById("cms-event-info").value = item.info || "";

    if (this.isCohort) {
      document.getElementById("cms-event-university").value = item.university || "";
      document.getElementById("cms-event-platform").value = item.platform || "";
    }

    if (item.resources && item.resources.length > 0) {
      item.resources.forEach((r) => this.addLinkRow(r));
    } else {
      this.addLinkRow();
    }

    modal.style.display = "flex";
  }

  addLinkRow(data = { title: "", desc: "", link: "" }) {
    const container = document.getElementById("event-links-container");
    const row = document.createElement("div");
    row.className = "cms-row";
    row.innerHTML = `
      <button type="button" class="btn-close-row" onclick="this.parentElement.remove()" title="Delete Link">X</button>
      <div class="form-group form-group-sm"><label>Label (e.g. Join Link / Syllabus)</label><input type="text" class="sub-desc" value="${data.desc || ""}"></div>
      <div class="form-group"><label>URL</label><input type="text" class="sub-link" value="${data.link || ""}"></div>
    `;
    container.appendChild(row);
  }

  async saveEvent() {
    const editKey = document.getElementById("event-edit-key").value;
    const title = document.getElementById("cms-event-title").value.trim();
    if (!title) return alert("Title is required.");

    const payload = {
      title,
      topic: document.getElementById("cms-event-topic").value.trim(),
      instructor: document.getElementById("cms-event-instructor").value.trim(),
      [this.isCohort ? "timeline" : "time"]: document.getElementById("cms-event-time").value.trim(),
      info: document.getElementById("cms-event-info").value.trim(),
      resources: Array.from(document.getElementById("event-links-container").children)
        .map((row) => ({
          desc: row.querySelector(".sub-desc").value.trim(),
          link: row.querySelector(".sub-link").value.trim()
        }))
        .filter((r) => r.desc || r.link)
    };

    if (this.isCohort) {
      payload.university = document.getElementById("cms-event-university").value.trim();
      payload.platform = document.getElementById("cms-event-platform").value.trim();
    }

    const targetKey = editKey || window.generateNewDatabaseKey(this.rawData);
    try {
      await this.database.ref(`${this.dbPath}/${targetKey}`).set(payload);
      alert("Saved successfully!");
      document.getElementById("event-modal").style.display = "none";
      this.loadEvents();
    } catch (e) {
      alert("Error saving: " + e.message);
    }
  }
}

bootstrapApp(EventsApp, (app) => {
  window.eventsApp = app;
});
