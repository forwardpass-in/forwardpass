class EventsApp {
  constructor(database) {
    this.database = database;
    this.eventType = document.body.dataset.eventType || "workshops";
    this.isCohort = this.eventType === "cohorts";
    this.dbPath = `configs/${this.eventType}`;
    this.container = document.getElementById("events-container");
    this.rawData = {};
    this.instructorsCatalog = []; // [{ id, name, team }]
    this.teamsCatalog = [];       // [{ id, name }]
    this.topicsCatalog = [];      // [{ name }]
    this.cmsSelectedTopics = [];
    this.cmsSelectedInstructors = [];
    this.cmsSelectedTeams = [];
    this.searchQuery = "";
    const urlParams = new URLSearchParams(window.location.search);
    this.filterInstructor = urlParams.get("instructor") || "";
    this.filterTeam = urlParams.get("team") || "";
    this.workshopTab = "upcoming"; // 'upcoming' | 'past'
    this.dateFilter = "all";       // 'all' | 'today' | 'tomorrow' | 'custom'
    this.customDate = "";          // 'YYYY-MM-DD'
    this.selectedTopics = new Map(); // lower -> display label
    this.availableTopics = new Map();

    document.getElementById("save-event-btn")?.addEventListener("click", () => this.saveEvent());
    const searchInput = document.getElementById("event-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        if (this.dataLoaded) this.renderEvents(this.rawData);
      });
    }

    this._bindTimelineTabs();
    if (!this.isCohort) {
      this._bindWorkshopControls();
    }
    this._bindCmsPickers();
  }

  _bindTimelineTabs() {
    document.querySelectorAll(".filter-pill[data-workshop-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-pill[data-workshop-tab]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.workshopTab = btn.dataset.workshopTab;
        const dateGroup = document.getElementById("workshop-date-filters");
        if (dateGroup) dateGroup.style.display = this.workshopTab === "past" ? "none" : "flex";
        if (this.dataLoaded) this.renderEvents(this.rawData);
      });
    });
  }

  _bindWorkshopControls() {

    document.querySelectorAll(".filter-pill[data-date-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-pill[data-date-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.dateFilter = btn.dataset.dateFilter;
        const picker = document.getElementById("workshop-date-picker");
        if (picker) {
          picker.value = "";
          picker.classList.remove("active");
        }
        this.customDate = "";
        if (this.dataLoaded) this.renderEvents(this.rawData);
      });
    });

    const picker = document.getElementById("workshop-date-picker");
    if (picker) {
      picker.addEventListener("change", (e) => {
        this.customDate = e.target.value;
        document.querySelectorAll(".filter-pill[data-date-filter]").forEach((b) => b.classList.remove("active"));
        if (this.customDate) {
          this.dateFilter = "custom";
          picker.classList.add("active");
        } else {
          this.dateFilter = "all";
          picker.classList.remove("active");
          document.querySelector('.filter-pill[data-date-filter="all"]')?.classList.add("active");
        }
        if (this.dataLoaded) this.renderEvents(this.rawData);
      });
    }

    const topicInput = document.getElementById("topic-filter-input");
    const topicDropdown = document.getElementById("topic-dropdown");
    const combobox = document.getElementById("topic-combobox");

    if (topicInput && topicDropdown) {
      topicInput.addEventListener("focus", () => {
        this._renderTopicDropdown(topicInput.value);
        topicDropdown.classList.add("open");
      });
      topicInput.addEventListener("input", () => {
        this._renderTopicDropdown(topicInput.value);
        topicDropdown.classList.add("open");
      });
      document.addEventListener("click", (e) => {
        if (combobox && !combobox.contains(e.target)) {
          topicDropdown.classList.remove("open");
        }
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
    const label = this.isCohort ? "Cohorts" : "Live Workshops";
    const allowed = await window.authManager.checkAccess("RESOURCES_ACCESS_LEVEL", label, this.container, {
      onBeforeBlock: () => {
        const statusEl = document.getElementById("status-msg");
        if (statusEl) statusEl.style.display = "none";
      }
    });
    if (!allowed) return;

    try {
      const otherNode = this.isCohort ? "workshops" : "cohorts";
      const [snapshot, otherSnap, instSnap, teamSnap] = await Promise.all([
        this.database.ref(this.dbPath).once("value"),
        this.database.ref(`configs/${otherNode}`).once("value").catch(() => null),
        this.database.ref("configs/instructors").once("value"),
        this.database.ref("configs/teams").once("value")
      ]);
      const statusEl = document.getElementById("status-msg");
      if (statusEl) statusEl.style.display = "none";

      const topicMap = new Map();
      const collectTopics = (obj) => {
        Object.entries(obj || {}).forEach(([k, x]) => {
          if (k === "null" || !x) return;
          this._extractTags(x).forEach((t) => {
            const lower = t.toLowerCase();
            if (!topicMap.has(lower)) topicMap.set(lower, t);
          });
        });
      };
      collectTopics(snapshot.exists() ? snapshot.val() : {});
      collectTopics(otherSnap && otherSnap.exists() ? otherSnap.val() : {});
      this.topicsCatalog = Array.from(topicMap.values())
        .sort((a, b) => a.localeCompare(b))
        .map((name) => ({ name }));

      if (instSnap.exists()) {
        const rawInst = instSnap.val() || {};
        this.instructorsCatalog = Object.entries(rawInst)
          .filter(([k, x]) => k !== "null" && x && x.name)
          .map(([k, x]) => ({ id: k, name: x.name.trim(), team: (x.team || "").trim() }));
      } else {
        this.instructorsCatalog = [];
      }

      if (teamSnap.exists()) {
        const rawTeams = teamSnap.val() || {};
        this.teamsCatalog = Object.entries(rawTeams)
          .filter(([k, x]) => k !== "null" && x && x.name)
          .map(([k, x]) => ({ id: k, name: x.name.trim() }));
      } else {
        this.teamsCatalog = [];
      }

      Favourites.attach(this.eventType);
      this.renderEvents(snapshot.exists() ? snapshot.val() : {});

      if (!this.isCohort && !this._ongoingTimer) {
        this._ongoingTimer = setInterval(() => {
          if (this.dataLoaded) this.renderEvents(this.rawData);
        }, 60000);
      }
    } catch (err) {
      const statusEl = document.getElementById("status-msg");
      if (statusEl) statusEl.style.display = "none";
      this.container.innerHTML = `<p class="error-text">Unable to load ${this.isCohort ? "cohorts" : "live workshops"}.</p>`;
    }
  }

  _parseWorkshopDate(str) {
    if (!str) return null;
    const d = new Date(str.trim());
    return isNaN(d.getTime()) ? null : d;
  }

  _formatWorkshopDate(dateObj, rawStr) {
    if (!dateObj) return rawStr || "";
    const datePart = dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
    const timePart = dateObj.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    });
    return `${datePart} ${timePart}`;
  }

  _toDayKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  /**
   * Parses cohort timeline start dates across all supported formats:
   *  - "Apr 2027 - Oct 2027"
   *  - "Jan 2027"
   *  - "Dec 2026"
   *  - "Dec 2026 - Feb 2027"
   *  - "25 Dec 2026 - 30 Dec 2026"
   *  - "Dec 30, 2026 - Jan 31, 2027"
   */
  _parseCohortDate(rawStr) {
    if (!rawStr) return null;
    const MONTHS = {
      jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2,
      apr: 3, april: 3, may: 4, jun: 5, june: 5, jul: 6, july: 6,
      aug: 7, august: 7, sep: 8, sept: 8, september: 8, oct: 9, october: 9,
      nov: 10, november: 10, dec: 11, december: 11
    };
    const startPart = String(rawStr).split(/\s*(?:[-–—]|\bto\b)\s*/i)[0].trim();
    if (!startPart) return null;

    // 1) "25 Dec 2026"
    let m = startPart.match(/^(\d{1,2})\s+([A-Za-z]+),?\s+(\d{4})$/);
    if (m && m[2].toLowerCase() in MONTHS) {
      return new Date(Number(m[3]), MONTHS[m[2].toLowerCase()], Number(m[1]));
    }
    // 2) "Dec 30, 2026" or "Dec 30 2026"
    m = startPart.match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
    if (m && m[1].toLowerCase() in MONTHS) {
      return new Date(Number(m[3]), MONTHS[m[1].toLowerCase()], Number(m[2]));
    }
    // 3) "Apr 2027" or "Jan 2027" or "Dec 2026"
    m = startPart.match(/^([A-Za-z]+),?\s+(\d{4})$/);
    if (m && m[1].toLowerCase() in MONTHS) {
      return new Date(Number(m[2]), MONTHS[m[1].toLowerCase()], 1);
    }
    // Fallback to native Date parser
    const parsed = new Date(startPart);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  _isCohortMonthOnly(rawStr) {
    if (!rawStr) return false;
    const startPart = String(rawStr).split(/\s*(?:[-–—]|\bto\b)\s*/i)[0].trim();
    return /^[A-Za-z]+,?\s+\d{4}$/.test(startPart);
  }

  _parseCohortEndDate(rawStr) {
    if (!rawStr) return null;
    const parts = String(rawStr).split(/\s*(?:[-–—]|\bto\b)\s*/i);
    if (parts.length > 1 && parts[1].trim()) {
      const endPart = parts[1].trim();
      const end = this._parseCohortDate(endPart);
      if (end) {
        // Month-only end date (e.g. "Feb 2027") lasts through the last day of that month
        if (/^[A-Za-z]+,?\s+\d{4}$/.test(endPart)) {
          return new Date(end.getFullYear(), end.getMonth() + 1, 0, 23, 59, 59);
        }
        return new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59);
      }
    }
    const start = this._parseCohortDate(rawStr);
    if (!start) return null;
    if (this._isCohortMonthOnly(rawStr)) {
      return new Date(start.getFullYear(), start.getMonth() + 1, 0, 23, 59, 59);
    }
    return new Date(start.getFullYear(), start.getMonth(), start.getDate(), 23, 59, 59);
  }

  _isCohortPast(rawStr, now = new Date()) {
    const start = this._parseCohortDate(rawStr);
    if (!start) return false;
    if (this._isCohortMonthOnly(rawStr)) {
      // Month-only (e.g. "Jan 2027") stays Upcoming during its own month
      return (
        start.getFullYear() < now.getFullYear() ||
        (start.getFullYear() === now.getFullYear() && start.getMonth() < now.getMonth())
      );
    }
    return this._toDayKey(start) < this._toDayKey(now);
  }

  _isCohortStillLive(rawStr, now = new Date()) {
    const end = this._parseCohortEndDate(rawStr);
    if (!end) return false;
    return end.getTime() >= now.getTime();
  }

  _extractTags(item) {
    return (item.topic || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  _isOngoing(dateObj) {
    if (!dateObj) return false;
    const now = Date.now();
    const start = dateObj.getTime();
    return now >= start && now <= start + 30 * 60 * 1000;
  }

  _collectAvailableTopics(keys) {
    this.availableTopics.clear();
    keys.forEach((k) => {
      this._extractTags(this.rawData[k]).forEach((t) => {
        const lower = t.toLowerCase();
        if (!this.availableTopics.has(lower)) this.availableTopics.set(lower, t);
      });
    });
  }

  _renderTopicDropdown(filterText = "") {
    const dropdown = document.getElementById("topic-dropdown");
    const input = document.getElementById("topic-filter-input");
    if (!dropdown || this.isCohort) return;

    const q = filterText.trim().toLowerCase();
    const matches = Array.from(this.availableTopics.entries()).filter(([lower, display]) => {
      if (this.selectedTopics.has(lower)) return false;
      return !q || display.toLowerCase().includes(q);
    });

    if (matches.length === 0) {
      dropdown.innerHTML = `<div style="padding:8px 10px; font-size:12px; color:var(--text-muted);">No matching topics</div>`;
      return;
    }

    dropdown.innerHTML = matches
      .map(([lower, display]) => `<button type="button" class="topic-option" data-topic-val="${lower}">${display}</button>`)
      .join("");

    dropdown.querySelectorAll(".topic-option").forEach((opt) => {
      opt.addEventListener("click", () => {
        const lower = opt.dataset.topicVal;
        const display = this.availableTopics.get(lower) || lower;
        this.selectedTopics.set(lower, display);
        if (input) input.value = "";
        dropdown.classList.remove("open");
        this.renderEvents(this.rawData);
      });
    });
  }

  _renderSelectedTopicsBar() {
    const bar = document.getElementById("selected-topics-bar");
    if (!bar || this.isCohort) return;

    if (this.selectedTopics.size === 0) {
      bar.innerHTML = "";
      return;
    }

    const chips = Array.from(this.selectedTopics.entries())
      .map(
        ([lower, display]) =>
          `<span class="selected-topic-chip">${display}<button type="button" data-remove-topic="${lower}" aria-label="Remove ${display}">&times;</button></span>`
      )
      .join("");

    bar.innerHTML = chips;
    bar.querySelectorAll("[data-remove-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.selectedTopics.delete(btn.dataset.removeTopic);
        this.renderEvents(this.rawData);
      });
    });
  }

  renderEvents(data) {
    this.rawData = data || {};
    this.container.innerHTML = "";
    const keys = Object.keys(this.rawData).filter((k) => k !== "null" && this.rawData[k]);

    if (!this.isCohort) {
      this._collectAvailableTopics(keys);
      this._renderSelectedTopicsBar();
    }

    const now = new Date();
    const todayKey = this._toDayKey(now);
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const tomorrowKey = this._toDayKey(tomorrow);

    let filteredKeys = keys.filter((key) => {
      const g = this.rawData[key];

      if (this.filterInstructor) {
        const target = this.filterInstructor.trim().toLowerCase();
        const insts = (g.instructor || "").split(/[,&]+/).map((s) => s.trim().toLowerCase());
        if (!insts.includes(target)) return false;
      }

      if (this.filterTeam) {
        const target = this.filterTeam.trim().toLowerCase();
        const teams = (g.team || "").split(/[,&]+/).map((s) => s.trim().toLowerCase());
        if (!teams.includes(target)) return false;
      }

      if (!this.isCohort) {
        const parsed = this._parseWorkshopDate(g.time || g.timeline);
        const dayKey = parsed ? this._toDayKey(parsed) : null;
        const isPastDate = dayKey !== null && dayKey < todayKey;

        if (this.workshopTab === "past") {
          if (!isPastDate) return false;
        } else {
          if (isPastDate) return false;
          if (this.dateFilter === "today" && dayKey !== todayKey) return false;
          if (this.dateFilter === "tomorrow" && dayKey !== tomorrowKey) return false;
          if (this.dateFilter === "custom" && this.customDate && dayKey !== this.customDate) return false;
        }

        if (this.selectedTopics.size > 0) {
          const cardTopics = this._extractTags(g).map((t) => t.toLowerCase());
          const hasMatch = Array.from(this.selectedTopics.keys()).some((t) => cardTopics.includes(t));
          if (!hasMatch) return false;
        }
      } else {
        const isPastCohort = this._isCohortPast(g.timeline || g.time, now);
        if (this.workshopTab === "past" && !isPastCohort) return false;
        if (this.workshopTab !== "past" && isPastCohort) return false;
      }

      if (!this.searchQuery) return true;
      const hay = `${g.title || ""} ${g.topic || ""} ${g.instructor || ""} ${g.team || ""} ${g.university || ""} ${g.platform || ""} ${g.time || ""} ${g.timeline || ""} ${g.info || ""}`.toLowerCase();
      return hay.includes(this.searchQuery);
    });

    // Single-card-per-row layout for Past Events / Past Cohorts; keep Upcoming grid untouched
    this.container.classList.toggle("events-past-list", this.workshopTab === "past");

    // Order workshop cards by date/time; order cohorts by start date (and still-live first in past) then favourites
    if (!this.isCohort) {
      filteredKeys.sort((a, b) => {
        const da = this._parseWorkshopDate(this.rawData[a].time || this.rawData[a].timeline);
        const db = this._parseWorkshopDate(this.rawData[b].time || this.rawData[b].timeline);
        if (!da && !db) return 0;
        if (!da) return 1;
        if (!db) return -1;
        return this.workshopTab === "past" ? db - da : da - db;
      });
    } else {
      filteredKeys.sort((a, b) => {
        const ta = this.rawData[a].timeline || this.rawData[a].time;
        const tb = this.rawData[b].timeline || this.rawData[b].time;
        const da = this._parseCohortDate(ta);
        const db = this._parseCohortDate(tb);

        if (this.workshopTab === "past") {
          const liveA = this._isCohortStillLive(ta, now);
          const liveB = this._isCohortStillLive(tb, now);
          if (liveA !== liveB) return liveA ? -1 : 1; // started in past but still live -> TOP
          if (liveA && liveB) {
            if (da && db && db.getTime() !== da.getTime()) return db.getTime() - da.getTime();
          } else {
            const ea = this._parseCohortEndDate(ta);
            const eb = this._parseCohortEndDate(tb);
            if (ea && eb && eb.getTime() !== ea.getTime()) return eb.getTime() - ea.getTime();
            if (da && db && db.getTime() !== da.getTime()) return db.getTime() - da.getTime();
          }
        } else {
          if (da && db) {
            const diff = da.getTime() - db.getTime();
            if (diff !== 0) return diff;
          } else if (da && !db) {
            return -1;
          } else if (!da && db) {
            return 1;
          }
        }

        const fa = window.Favourites ? window.Favourites.count(this.eventType, a) : 0;
        const fb = window.Favourites ? window.Favourites.count(this.eventType, b) : 0;
        if (fb !== fa) return fb - fa;
        return (this.rawData[a].title || "").localeCompare(this.rawData[b].title || "");
      });
    }

    if (this.filterInstructor || this.filterTeam) {
      const banner = document.createElement("div");
      banner.style.cssText = "grid-column: 1 / -1; display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px 16px; border-radius:12px; background:rgba(14,30,33,0.65); border:1px solid var(--surface-border); font-size:13px; color:var(--text-secondary);";
      const who = this.filterInstructor || this.filterTeam;
      const kind = this.filterInstructor ? "Instructor" : "Team";
      banner.innerHTML = `<span>Showing ${this.isCohort ? "cohorts" : "workshops"} for ${kind}: <strong style="color:var(--text-heading);">${FPSafe.esc(who)}</strong></span><button type="button" class="btn btn-secondary btn-small" id="clear-entity-filter-btn">View All</button>`;
      this.container.appendChild(banner);
      document.getElementById("clear-entity-filter-btn")?.addEventListener("click", () => {
        this.filterInstructor = "";
        this.filterTeam = "";
        window.history.replaceState({}, "", this.isCohort ? "cohorts.html" : "workshops.html");
        this.renderEvents(this.rawData);
      });
    }

    if (filteredKeys.length === 0) {
      const msg = document.createElement("p");
      msg.className = "empty-events";
      msg.innerText = this.searchQuery || this.selectedTopics.size > 0 || this.dateFilter !== "all"
        ? `No ${this.isCohort ? "cohorts" : "workshops"} match the selected filters.`
        : `No ${this.isCohort ? "cohorts" : this.workshopTab === "past" ? "past workshops" : "upcoming workshops"} scheduled.`;
      this.container.appendChild(msg);
      return;
    }

    filteredKeys.forEach((key) => {
      this.container.appendChild(this.buildCard(key, this.rawData[key]));
    });
  }

  buildCard(key, item) {
    const card = document.createElement("article");
    const parsedDate = !this.isCohort ? this._parseWorkshopDate(item.time || item.timeline) : null;
    const ongoing = !this.isCohort && this._isOngoing(parsedDate);
    card.className = this.isCohort ? "cohort-card" : `workshop-card${ongoing ? " is-ongoing" : ""}`;

    const tags = this._extractTags(item);
    const ongoingBadge = ongoing ? `<span class="ongoing-badge"><span class="live-dot"></span>Live Now</span>` : "";
    const badgesHTML = ongoingBadge ? `<div class="workshop-badges">${ongoingBadge}</div>` : "";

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
        metaRows.push(`<div class="event-meta-row"><svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg><span class="event-meta-label">Instructor:</span> <span>${instLinks}</span></div>`);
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
        metaRows.push(`<div class="event-meta-row"><svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg><span class="event-meta-label">Team:</span> <span>${teamLinks}</span></div>`);
      }
    }
    const rawSchedule = item.timeline || item.time;
    const schedule = !this.isCohort && parsedDate ? this._formatWorkshopDate(parsedDate, rawSchedule) : rawSchedule;
    if (schedule) {
      metaRows.push(`<div class="event-meta-row"><svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg><span class="event-meta-label">${this.isCohort ? "Timeline:" : "Time:"}</span> <span>${FPSafe.esc(schedule)}</span></div>`);
    }

    const metaHTML = metaRows.length ? `<div class="event-meta-grid">${metaRows.join("")}</div>` : "";

    // Primary workshop/cohort link button with Register / Recordings / Enroll prefix
    const nowDayKey = this._toDayKey(new Date());
    const cardDayKey = parsedDate ? this._toDayKey(parsedDate) : null;
    const isPastWorkshop = !this.isCohort && cardDayKey !== null && cardDayKey < nowDayKey;

    const firstLinkObj = (item.resources || []).find((r) => FPSafe.url(r.link));
    const directUrl = firstLinkObj ? FPSafe.url(firstLinkObj.link) : FPSafe.url(item.link);
    const rawLabel = firstLinkObj ? (firstLinkObj.desc || firstLinkObj.title || "").trim() : "";
    const actionPrefix = this.isCohort ? "Enroll" : (isPastWorkshop ? "Recordings" : "Register");
    const directLabel = rawLabel ? `${actionPrefix} : ${rawLabel}` : actionPrefix;
    const linkBtnHTML = directUrl
      ? `<a href="${FPSafe.esc(directUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-small">${FPSafe.esc(directLabel)}</a>`
      : "";

    const upvoteHTML = Favourites.button(this.eventType, key);

    card.innerHTML = `
      <div>
        ${badgesHTML}
        <div class="card-header-flex">
          <h2 class="card-title-text">${FPSafe.esc(item.title)}</h2>
          <div class="admin-card-actions">
            ${FPSafe.editIconBtn(`window.eventsApp.openEventModal('${key}')`, "Edit")}
            ${FPSafe.removeIconBtn(`window.eventsApp.deleteEvent('${key}')`, "Remove")}
          </div>
        </div>
        ${metaHTML}
      </div>
      <div class="event-card-footer">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          ${linkBtnHTML}
          <a href="classroom.html?type=${encodeURIComponent(this.eventType)}&label=${encodeURIComponent(item.slug || FPSafe.slugify(item.title) || key)}" class="btn btn-secondary btn-small">Classroom</a>
        </div>
        ${upvoteHTML}
      </div>
    `;
    return card;
  }

  _bindCmsPickers() {
    this._setupMultiPicker({
      inputId: "cms-topic-input",
      dropdownId: "cms-topic-dropdown",
      wrapId: "cms-topic-picker",
      chipsId: "cms-topic-chips",
      emptyText: "No matching topics. Type a topic and press Enter.",
      getSelected: () => this.cmsSelectedTopics,
      getCatalog: () => this.topicsCatalog.map((t) => ({ name: t.name, hint: "" }))
    });

    this._setupMultiPicker({
      inputId: "cms-instructor-input",
      dropdownId: "cms-instructor-dropdown",
      wrapId: "cms-instructor-picker",
      chipsId: "cms-instructor-chips",
      emptyText: "No matching instructors. Type a name and press Enter.",
      getSelected: () => this.cmsSelectedInstructors,
      getCatalog: () => this.instructorsCatalog.map((i) => ({ name: i.name, hint: i.team })),
      onAdd: (name) => {
        const match = this.instructorsCatalog.find((i) => i.name.toLowerCase() === name.toLowerCase());
        if (match && match.team) {
          match.team.split(/[,&]+/).map((s) => s.trim()).filter(Boolean).forEach((t) => {
            this._addUniqueItem(this.cmsSelectedTeams, t);
          });
          this._renderPickerChips("cms-team-chips", this.cmsSelectedTeams);
        }
      }
    });

    this._setupMultiPicker({
      inputId: "cms-team-input",
      dropdownId: "cms-team-dropdown",
      wrapId: "cms-team-picker",
      chipsId: "cms-team-chips",
      emptyText: "No matching teams. Type a name and press Enter.",
      getSelected: () => this.cmsSelectedTeams,
      getCatalog: () => this.teamsCatalog.map((t) => ({ name: t.name, hint: "" }))
    });
  }

  _addUniqueItem(arr, value) {
    const clean = value.trim();
    if (!clean) return false;
    if (!arr.some((n) => n.toLowerCase() === clean.toLowerCase())) {
      arr.push(clean);
      return true;
    }
    return false;
  }

  _renderPickerChips(chipsId, arr) {
    const box = document.getElementById(chipsId);
    if (!box) return;
    box.innerHTML = arr
      .map(
        (name, idx) =>
          `<span class="cms-chip">${FPSafe.esc(name)}<button type="button" data-rm-chip="${idx}" aria-label="Remove ${FPSafe.esc(name)}">&times;</button></span>`
      )
      .join("");

    box.querySelectorAll("[data-rm-chip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        arr.splice(parseInt(btn.dataset.rmChip, 10), 1);
        this._renderPickerChips(chipsId, arr);
      });
    });
  }

  _setupMultiPicker({ inputId, dropdownId, wrapId, chipsId, emptyText, getSelected, getCatalog, onAdd }) {
    const input = document.getElementById(inputId);
    const dropdown = document.getElementById(dropdownId);
    const wrap = document.getElementById(wrapId);
    if (!input || !dropdown) return;

    const addValue = (val) => {
      if (this._addUniqueItem(getSelected(), val)) {
        this._renderPickerChips(chipsId, getSelected());
      }
      if (onAdd) onAdd(val.trim());
    };

    const renderDropdown = (query = "") => {
      const selected = getSelected();
      const catalog = getCatalog();
      const q = query.trim().toLowerCase();
      const matches = catalog.filter((item) => {
        if (selected.some((n) => n.toLowerCase() === item.name.toLowerCase())) return false;
        return !q || item.name.toLowerCase().includes(q) || (item.hint || "").toLowerCase().includes(q);
      });

      const rows = matches.map(
        (item) =>
          `<button type="button" class="topic-option" data-pick-val="${FPSafe.esc(item.name)}"><span>${FPSafe.esc(item.name)}</span>${item.hint ? `<span style="font-size:11px; color:var(--text-muted);">${FPSafe.esc(item.hint)}</span>` : ""}</button>`
      );

      if (query.trim() && !catalog.some((i) => i.name.toLowerCase() === q)) {
        rows.push(`<button type="button" class="topic-option" data-pick-val="${FPSafe.esc(query.trim())}">+ Add "${FPSafe.esc(query.trim())}"</button>`);
      }

      dropdown.innerHTML = rows.length
        ? rows.join("")
        : `<div style="padding:8px 10px; font-size:12px; color:var(--text-muted);">${FPSafe.esc(emptyText)}</div>`;

      dropdown.querySelectorAll("[data-pick-val]").forEach((btn) => {
        btn.addEventListener("click", () => {
          addValue(btn.dataset.pickVal);
          input.value = "";
          dropdown.classList.remove("open");
        });
      });
    };

    input.addEventListener("focus", () => {
      renderDropdown(input.value);
      dropdown.classList.add("open");
    });
    input.addEventListener("input", () => {
      renderDropdown(input.value);
      dropdown.classList.add("open");
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const val = input.value.trim();
        if (val) {
          addValue(val);
          input.value = "";
          dropdown.classList.remove("open");
        }
      }
    });
    document.addEventListener("click", (e) => {
      if (wrap && !wrap.contains(e.target)) dropdown.classList.remove("open");
    });
  }

  openEventModal(editKey = null, mode = "admin") {
    this.modalMode = mode === "request" ? "request" : "admin";
    const currentUser = (window.authManager && window.authManager.auth && window.authManager.auth.currentUser) || firebase.auth().currentUser;
    if (this.modalMode === "request" && !currentUser) {
      alert("Please sign in to submit a request.");
      return;
    }

    const modal = document.getElementById("event-modal");
    const entityName = this.isCohort ? "Cohort" : "Workshop";
    document.getElementById("event-modal-title").innerText =
      this.modalMode === "request"
        ? `Request ${entityName}`
        : editKey
          ? `Edit ${entityName}`
          : `Add ${entityName}`;
    const saveBtn = document.getElementById("save-event-btn");
    if (saveBtn) saveBtn.innerText = this.modalMode === "request" ? "Submit Request" : "Save";
    document.getElementById("event-edit-key").value = this.modalMode === "request" ? "" : (editKey || "");

    const linksContainer = document.getElementById("event-links-container");
    linksContainer.innerHTML = "";

    const item = editKey && this.rawData[editKey] ? this.rawData[editKey] : {};
    const titleEl = document.getElementById("cms-event-title");
    const slugEl = document.getElementById("cms-event-slug");
    const slugStatusEl = document.getElementById("event-slug-status");

    titleEl.value = item.title || "";
    if (slugEl) {
      slugEl.value = item.slug || (item.title ? FPSafe.slugify(item.title) : "");
      slugEl.dataset.touched = item.slug ? "1" : "";
    }
    this._bindSlugField(editKey);
    if (slugStatusEl) this._updateSlugStatus(editKey);

    this.cmsSelectedTopics = this._extractTags(item);
    this._renderPickerChips("cms-topic-chips", this.cmsSelectedTopics);
    const topicCmsInput = document.getElementById("cms-topic-input");
    if (topicCmsInput) topicCmsInput.value = "";

    this.cmsSelectedInstructors = (item.instructor || "").split(/[,&]+/).map((s) => s.trim()).filter(Boolean);
    this._renderPickerChips("cms-instructor-chips", this.cmsSelectedInstructors);
    const instInput = document.getElementById("cms-instructor-input");
    if (instInput) instInput.value = "";

    this.cmsSelectedTeams = (item.team || "").split(/[,&]+/).map((s) => s.trim()).filter(Boolean);
    this._renderPickerChips("cms-team-chips", this.cmsSelectedTeams);
    const teamInput = document.getElementById("cms-team-input");
    if (teamInput) teamInput.value = "";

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

    FPSafe.bindCharCounter(document.getElementById("cms-event-title"), 150);
    FPSafe.bindCharCounter(document.getElementById("cms-event-info"), 1500);
    modal.style.display = "flex";
  }

  addLinkRow(data = { title: "", desc: "", link: "" }) {
    const container = document.getElementById("event-links-container");
    if (container.children.length >= 10) {
      return alert("You can add up to 10 links.");
    }
    const row = document.createElement("div");
    row.className = "cms-row";
    row.innerHTML = `
      <button type="button" class="btn-close-row" onclick="this.parentElement.remove()" title="Delete Link">X</button>
      <div class="form-group form-group-sm"><label>Label (e.g. Join Link / Syllabus)</label><input type="text" class="sub-desc" maxlength="120" value="${FPSafe.esc(data.desc || "")}"></div>
      <div class="form-group"><label>URL</label><input type="text" class="sub-link" maxlength="500" value="${FPSafe.esc(data.link || "")}"></div>
    `;
    container.appendChild(row);
  }

  _isSlugTaken(slug, excludeKey = "") {
    if (!slug) return false;
    const norm = slug.toLowerCase();
    return Object.entries(this.rawData || {}).some(([k, v]) => {
      if (k === "null" || !v || String(k) === String(excludeKey || "")) return false;
      const existing = String(v.slug || FPSafe.slugify(v.title) || "").toLowerCase();
      return existing === norm;
    });
  }

  _updateSlugStatus(excludeKey = "") {
    const slugEl = document.getElementById("cms-event-slug");
    const statusEl = document.getElementById("event-slug-status");
    if (!slugEl || !statusEl) return true;
    const val = slugEl.value.trim().toLowerCase();
    if (!val) {
      statusEl.style.color = "var(--text-secondary)";
      statusEl.textContent = "Lowercase letters, numbers, and hyphens only.";
      return false;
    }
    if (!/^[a-z0-9][a-z0-9-]{1,79}$/.test(val)) {
      statusEl.style.color = "var(--red-text)";
      statusEl.textContent = "✗ Use 2–80 lowercase letters, numbers, or hyphens (start with letter/number).";
      return false;
    }
    if (this._isSlugTaken(val, excludeKey)) {
      statusEl.style.color = "var(--red-text)";
      statusEl.textContent = "✗ This label is already taken.";
      return false;
    }
    statusEl.style.color = "var(--hover-green)";
    statusEl.textContent = "✓ Label is available";
    return true;
  }

  _bindSlugField(editKey = "") {
    const titleEl = document.getElementById("cms-event-title");
    const slugEl = document.getElementById("cms-event-slug");
    if (!titleEl || !slugEl) return;

    this._slugExcludeKey = editKey || "";
    if (!this._slugListenersBound) {
      this._slugListenersBound = true;
      titleEl.addEventListener("input", () => {
        if (!slugEl.dataset.touched) {
          slugEl.value = FPSafe.slugify(titleEl.value);
          this._updateSlugStatus(this._slugExcludeKey);
        }
      });
      slugEl.addEventListener("input", () => {
        slugEl.dataset.touched = "1";
        this._updateSlugStatus(this._slugExcludeKey);
      });
      slugEl.addEventListener("blur", () => {
        slugEl.value = FPSafe.slugify(slugEl.value);
        this._updateSlugStatus(this._slugExcludeKey);
      });
    }
  }

  async saveEvent() {
    const editKey = document.getElementById("event-edit-key").value;
    const title = document.getElementById("cms-event-title").value.trim();
    if (!title) return alert("Title is required.");
    if (title.length > 150) return alert("Title must be 150 characters or fewer.");

    const slugEl = document.getElementById("cms-event-slug");
    const slug = slugEl ? FPSafe.slugify(slugEl.value || title) : FPSafe.slugify(title);
    if (!/^[a-z0-9][a-z0-9-]{1,79}$/.test(slug)) {
      return alert("Unique Label must be 2–80 lowercase letters, numbers, or hyphens.");
    }
    if (this._isSlugTaken(slug, editKey)) {
      if (slugEl) slugEl.focus();
      return alert(`The label "${slug}" is already taken. Please choose a unique label.`);
    }

    const pendingTopic = document.getElementById("cms-topic-input")?.value.trim();
    if (pendingTopic) {
      pendingTopic.split(",").map((s) => s.trim()).filter(Boolean).forEach((t) => {
        this._addUniqueItem(this.cmsSelectedTopics, t);
      });
    }
    const topicVal = this.cmsSelectedTopics.join(", ");
    const timeVal = document.getElementById("cms-event-time").value.trim();
    const infoVal = document.getElementById("cms-event-info").value.trim();
    if (topicVal.length > 200) return alert("Topics must be 200 characters or fewer.");
    if (timeVal.length > 120) return alert("Time / Timeline must be 120 characters or fewer.");
    if (infoVal.length > 1500) return alert("Description / Info must be 1500 characters or fewer.");

    const resourcesList = Array.from(document.getElementById("event-links-container").children)
      .map((row) => ({
        desc: row.querySelector(".sub-desc").value.trim(),
        link: row.querySelector(".sub-link").value.trim()
      }))
      .filter((r) => r.desc || r.link);

    if (resourcesList.length > 10) return alert("Max 10 links allowed.");
    for (const r of resourcesList) {
      if (r.desc.length > 120) return alert("Each link label must be 120 characters or fewer.");
      if (r.link && (r.link.length > 500 || !FPSafe.isHttpUrl(r.link))) {
        return alert("Each link URL must start with http:// or https:// (max 500 characters).");
      }
    }

    const pendingInst = document.getElementById("cms-instructor-input")?.value.trim();
    if (pendingInst) this._addUniqueItem(this.cmsSelectedInstructors, pendingInst);

    const pendingTeam = document.getElementById("cms-team-input")?.value.trim();
    if (pendingTeam) this._addUniqueItem(this.cmsSelectedTeams, pendingTeam);

    const payload = {
      title,
      slug,
      topic: topicVal,
      instructor: this.cmsSelectedInstructors.join(", ").slice(0, 200),
      [this.isCohort ? "timeline" : "time"]: timeVal,
      info: infoVal,
      resources: resourcesList
    };

    const teamVal = this.cmsSelectedTeams.join(", ").slice(0, 200);
    if (teamVal) payload.team = teamVal;

    if (this.isCohort) {
      const uniVal = document.getElementById("cms-event-university").value.trim();
      const platVal = document.getElementById("cms-event-platform").value.trim();
      if (uniVal.length > 120) return alert("University must be 120 characters or fewer.");
      if (platVal.length > 120) return alert("Platform must be 120 characters or fewer.");
      payload.university = uniVal;
      payload.platform = platVal;
    }

    if (this.modalMode === "request") {
      const user = (window.authManager && window.authManager.auth && window.authManager.auth.currentUser) || firebase.auth().currentUser;
      if (!user) return alert("Please sign in to submit a request.");
      const username = (window.authManager.userProfile && window.authManager.userProfile.username) || user.email || "";
      try {
        await this.database.ref("requests").push({
          uid: user.uid,
          username,
          type: this.isCohort ? "cohorts" : "workshops",
          payload,
          createdAt: firebase.database.ServerValue.TIMESTAMP
        });
        alert("Request submitted for admin review! You can view it on Pending Requests.");
        document.getElementById("event-modal").style.display = "none";
      } catch (e) {
        alert("Error submitting request: " + e.message);
      }
      return;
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

  async deleteEvent(key) {
    const title = this.rawData[key]?.title || "this entry";
    if (!confirm(`Remove ${this.isCohort ? "cohort" : "workshop"} "${title}"?`)) return;

    try {
      await this.database.ref(`${this.dbPath}/${key}`).remove();
      this.loadEvents();
    } catch (e) {
      alert("Error removing entry: " + e.message);
    }
  }
}

bootstrapApp(EventsApp, (app) => {
  window.eventsApp = app;
});
