class PeopleApp {
  static LINK_TYPES = {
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
    other: {
      label: "Website / Blog",
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`
    }
  };

  constructor(database) {
    this.database = database;
    const params = new URLSearchParams(window.location.search);
    this.activeTab = params.get("tab") === "teams" ? "teams" : "instructors";
    this.selectedId = params.get("id") || "";
    this.selectedName = params.get("name") || "";

    this.instructorsData = {};
    this.teamsData = {};
    this.workshopsData = {};
    this.cohortsData = {};
    this.cmsSelectedTeams = [];
    this.searchQuery = "";
    this.container = document.getElementById("people-container");

    const searchInput = document.getElementById("people-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.selectedId = "";
        this.selectedName = "";
        this.searchQuery = e.target.value.trim().toLowerCase();
        if (this.dataLoaded) this.render();
      });
    }

    document.querySelectorAll(".filter-pill[data-people-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.peopleTab === this.activeTab);
      btn.addEventListener("click", () => {
        this.activeTab = btn.dataset.peopleTab;
        this.selectedId = "";
        this.selectedName = "";
        document.querySelectorAll(".filter-pill[data-people-tab]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this._updateAddBtnLabel();
        if (this.dataLoaded) this.render();
      });
    });

    document.getElementById("save-person-btn")?.addEventListener("click", () => this.saveEntry());
    this._bindTeamPicker();
    this._updateAddBtnLabel();
  }

  _updateAddBtnLabel() {
    const btn = document.getElementById("add-person-btn");
    if (btn) {
      btn.innerText = this.activeTab === "teams" ? "+ Add Team" : "+ Add Instructor";
    }
  }

  init() {
    new ViewCounter(this.database, "portal_views/instructors", "visited_instructors_page", "visitor-count").track();
    this.dataLoaded = false;
    document.addEventListener("auth-resolved", () => {
      if (!this.dataLoaded) {
        this.loadData();
        this.dataLoaded = true;
      } else {
        this.render();
      }
    });
  }

  async loadData() {
    const allowed = await window.authManager.checkAccess("RESOURCES_ACCESS_LEVEL", "Instructors & Teams", this.container, {
      onBeforeBlock: () => {
        const statusEl = document.getElementById("status-msg");
        if (statusEl) statusEl.style.display = "none";
      }
    });
    if (!allowed) return;

    try {
      const [instSnap, teamSnap, wSnap, cSnap] = await Promise.all([
        this.database.ref("configs/instructors").once("value"),
        this.database.ref("configs/teams").once("value"),
        this.database.ref("configs/workshops").once("value"),
        this.database.ref("configs/cohorts").once("value")
      ]);
      const statusEl = document.getElementById("status-msg");
      if (statusEl) statusEl.style.display = "none";

      this.instructorsData = instSnap.exists() ? instSnap.val() : {};
      this.teamsData = teamSnap.exists() ? teamSnap.val() : {};
      this.workshopsData = wSnap.exists() ? wSnap.val() : {};
      this.cohortsData = cSnap.exists() ? cSnap.val() : {};

      Favourites.attach("instructors");
      Favourites.attach("teams");
      // Re-sort once initial favourite counts arrive from Firebase
      if (!this._favSortAttached) {
        this._favSortAttached = true;
        this.database.ref("upvotes/instructors").once("value", () => this.render());
        this.database.ref("upvotes/teams").once("value", () => this.render());
      }
      this.render();
    } catch (e) {
      const statusEl = document.getElementById("status-msg");
      if (statusEl) statusEl.style.display = "none";
      this.container.innerHTML = `<p class="error-text">Unable to load instructors and teams.</p>`;
    }
  }

  render() {
    this.container.innerHTML = "";
    const dataset = this.activeTab === "teams" ? this.teamsData : this.instructorsData;
    const keys = Object.keys(dataset).filter((k) => k !== "null" && dataset[k]);

    const filtered = keys.filter((k) => {
      const item = dataset[k];
      if (this.selectedId) {
        return k === this.selectedId;
      }
      if (this.selectedName) {
        return (item.name || "").trim().toLowerCase() === this.selectedName.trim().toLowerCase();
      }
      if (!this.searchQuery) return true;
      const hay = `${item.name || ""} ${item.team || ""} ${item.description || ""}`.toLowerCase();
      return hay.includes(this.searchQuery);
    });

    if (this.selectedId || this.selectedName) {
      const banner = document.createElement("div");
      banner.style.cssText = "grid-column: 1 / -1; display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px 16px; border-radius:12px; background:rgba(14,30,33,0.65); border:1px solid var(--surface-border); font-size:13px; color:var(--text-secondary);";
      const profileName = filtered[0] ? dataset[filtered[0]].name : (this.selectedName || `#${this.selectedId}`);
      banner.innerHTML = `<span>Viewing profile: <strong style="color:var(--text-heading);">${FPSafe.esc(profileName)}</strong></span><button type="button" class="btn btn-secondary btn-small" id="view-all-people-btn">View All ${this.activeTab === "teams" ? "Teams" : "Instructors"}</button>`;
      this.container.appendChild(banner);
      document.getElementById("view-all-people-btn")?.addEventListener("click", () => {
        this.selectedId = "";
        this.selectedName = "";
        window.history.replaceState({}, "", `instructors.html?tab=${this.activeTab}`);
        this.render();
      });
    }

    if (filtered.length === 0) {
      const p = document.createElement("p");
      p.className = "empty-people";
      p.innerText = this.selectedId || this.selectedName
        ? `Profile not found in ${this.activeTab}.`
        : this.searchQuery
          ? `No ${this.activeTab} match "${this.searchQuery}".`
          : `No ${this.activeTab} added yet.`;
      this.container.appendChild(p);
      return;
    }

    // Sort by favourites descending, then alphabetically by name
    filtered.sort((a, b) => {
      const favDiff = Favourites.count(this.activeTab, b) - Favourites.count(this.activeTab, a);
      if (favDiff !== 0) return favDiff;
      return (dataset[a].name || "").localeCompare(dataset[b].name || "", undefined, { sensitivity: "base" });
    });

    filtered.forEach((key) => {
      this.container.appendChild(this.buildCard(key, dataset[key]));
    });
  }

  _countEventsFor(name, field) {
    const target = (name || "").trim().toLowerCase();
    if (!target) return { workshops: 0, cohorts: 0 };
    const matches = (source) =>
      Object.values(source || {}).filter((item) => {
        if (!item || typeof item !== "object") return false;
        return (item[field] || "")
          .split(/[,&]+/)
          .map((s) => s.trim().toLowerCase())
          .includes(target);
      }).length;
    return { workshops: matches(this.workshopsData), cohorts: matches(this.cohortsData) };
  }

  _findTeamId(teamName) {
    const target = teamName.trim().toLowerCase();
    for (const [k, v] of Object.entries(this.teamsData)) {
      if (v && v.name && v.name.trim().toLowerCase() === target) return k;
    }
    return null;
  }

  buildCard(key, item) {
    const card = document.createElement("article");
    card.className = "person-card";

    let teamChipHTML = "";
    if (this.activeTab === "instructors" && item.team && item.team.trim()) {
      const chips = item.team
        .split(/[,&]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((tName) => {
          const tId = this._findTeamId(tName);
          const tHref = tId
            ? `instructors.html?tab=teams&id=${encodeURIComponent(tId)}`
            : `instructors.html?tab=teams&name=${encodeURIComponent(tName)}`;
          return `<a href="${tHref}" class="person-team-chip">Team: ${FPSafe.esc(tName)}</a>`;
        })
        .join(" ");
      teamChipHTML = `<div style="display:flex; flex-wrap:wrap; gap:6px;">${chips}</div>`;
    }

    const descHTML = item.description ? `<p class="person-desc">${FPSafe.multiline(item.description)}</p>` : "";

    const safeWebsite = FPSafe.url(item.website);
    const personalHTML = safeWebsite
      ? `<a href="${FPSafe.esc(safeWebsite)}" target="_blank" rel="noopener noreferrer" class="person-personal-link">
          <svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          Website
        </a>`
      : "";

    const filterParam = this.activeTab === "teams" ? "team" : "instructor";
    const entityName = item.name || "";
    const counts = this._countEventsFor(entityName, filterParam);
    const wLabel = counts.workshops > 0 ? `Live Workshops (${counts.workshops})` : "Live Workshops";
    const cLabel = counts.cohorts > 0 ? `Cohorts (${counts.cohorts})` : "Cohorts";
    const eventsRowHTML = entityName
      ? `<div class="person-events-row">
          <a href="workshops.html?${filterParam}=${encodeURIComponent(entityName)}" class="person-event-link">${wLabel}</a>
          <a href="cohorts.html?${filterParam}=${encodeURIComponent(entityName)}" class="person-event-link">${cLabel}</a>
        </div>`
      : "";

    const linksHTML = (item.links || [])
      .map((l) => {
        const safeUrl = FPSafe.url(l.url);
        if (!safeUrl) return "";
        const meta = PeopleApp.LINK_TYPES[l.type] || PeopleApp.LINK_TYPES.other;
        return `<a href="${FPSafe.esc(safeUrl)}" target="_blank" rel="noopener noreferrer" class="social-link" title="${FPSafe.esc(meta.label)}" aria-label="${FPSafe.esc(meta.label)}">${meta.svg}</a>`;
      })
      .filter(Boolean)
      .join("");

    const favHTML = Favourites.button(this.activeTab, key);

    card.innerHTML = `
      <div>
        <div class="card-header-flex">
          <h2 class="card-title-text">${FPSafe.esc(item.name || "Untitled")}</h2>
          <div style="display:flex; gap:6px;">
            <button class="btn btn-secondary btn-small admin-only" onclick="window.peopleApp.openModal('${FPSafe.esc(key)}')">Edit</button>
            <button class="btn btn-secondary btn-small admin-only" style="color:var(--red-text); border-color:rgba(153,56,73,0.45);" onclick="window.peopleApp.deleteEntry('${FPSafe.esc(key)}')">Remove</button>
          </div>
        </div>
        ${teamChipHTML}
        ${descHTML}
        ${personalHTML}
        ${eventsRowHTML}
      </div>
      <div class="person-links-bar">
        <div class="person-social-links">${linksHTML}</div>
        ${favHTML}
      </div>
    `;
    return card;
  }

  _bindTeamPicker() {
    const input = document.getElementById("cms-person-team-input");
    const dropdown = document.getElementById("cms-person-team-dropdown");
    const wrap = document.getElementById("cms-person-team-picker");
    if (!input || !dropdown) return;

    const addTeam = (val) => {
      const clean = val.trim();
      if (!clean) return;
      if (!this.cmsSelectedTeams.some((t) => t.toLowerCase() === clean.toLowerCase())) {
        this.cmsSelectedTeams.push(clean);
        this._renderTeamChips();
      }
    };

    const renderDropdown = (query = "") => {
      const catalog = Object.values(this.teamsData || {})
        .filter((t) => t && t.name)
        .map((t) => t.name.trim());
      const q = query.trim().toLowerCase();
      const matches = catalog.filter((name) => {
        if (this.cmsSelectedTeams.some((t) => t.toLowerCase() === name.toLowerCase())) return false;
        return !q || name.toLowerCase().includes(q);
      });

      const rows = matches.map(
        (name) => `<button type="button" class="topic-option" data-pick-team="${FPSafe.esc(name)}">${FPSafe.esc(name)}</button>`
      );
      if (query.trim() && !catalog.some((n) => n.toLowerCase() === q)) {
        rows.push(`<button type="button" class="topic-option" data-pick-team="${FPSafe.esc(query.trim())}">+ Add "${FPSafe.esc(query.trim())}"</button>`);
      }

      dropdown.innerHTML = rows.length
        ? rows.join("")
        : `<div style="padding:8px 10px; font-size:12px; color:var(--text-muted);">No matching teams. Type a name and press Enter.</div>`;

      dropdown.querySelectorAll("[data-pick-team]").forEach((btn) => {
        btn.addEventListener("click", () => {
          addTeam(btn.dataset.pickTeam);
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
        if (input.value.trim()) {
          addTeam(input.value);
          input.value = "";
          dropdown.classList.remove("open");
        }
      }
    });
    document.addEventListener("click", (e) => {
      if (wrap && !wrap.contains(e.target)) dropdown.classList.remove("open");
    });
  }

  _renderTeamChips() {
    const box = document.getElementById("cms-person-team-chips");
    if (!box) return;
    box.innerHTML = this.cmsSelectedTeams
      .map(
        (name, idx) =>
          `<span class="cms-chip">${FPSafe.esc(name)}<button type="button" data-rm-team="${idx}" aria-label="Remove ${FPSafe.esc(name)}">&times;</button></span>`
      )
      .join("");
    box.querySelectorAll("[data-rm-team]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.cmsSelectedTeams.splice(parseInt(btn.dataset.rmTeam, 10), 1);
        this._renderTeamChips();
      });
    });
  }

  openModal(editKey = null) {
    const modal = document.getElementById("person-modal");
    const isTeam = this.activeTab === "teams";
    document.getElementById("person-modal-title").innerText = editKey
      ? `Edit ${isTeam ? "Team" : "Instructor"}`
      : `Add ${isTeam ? "Team" : "Instructor"}`;
    document.getElementById("person-edit-key").value = editKey || "";

    const teamGroup = document.getElementById("cms-person-team-group");
    if (teamGroup) teamGroup.style.display = isTeam ? "none" : "block";

    const dataset = isTeam ? this.teamsData : this.instructorsData;
    const item = editKey && dataset[editKey] ? dataset[editKey] : {};

    document.getElementById("cms-person-name").value = item.name || "";
    this.cmsSelectedTeams = (item.team || "").split(/[,&]+/).map((s) => s.trim()).filter(Boolean);
    this._renderTeamChips();
    const teamInput = document.getElementById("cms-person-team-input");
    if (teamInput) teamInput.value = "";
    document.getElementById("cms-person-desc").value = item.description || "";
    document.getElementById("cms-person-website").value = item.website || "";

    const linksContainer = document.getElementById("person-links-container");
    linksContainer.innerHTML = "";
    if (item.links && item.links.length > 0) {
      item.links.forEach((l) => this.addLinkRow(l));
    } else {
      this.addLinkRow();
    }

    modal.style.display = "flex";
  }

  addLinkRow(data = { type: "linkedin", url: "" }) {
    const container = document.getElementById("person-links-container");
    const row = document.createElement("div");
    row.className = "cms-row";
    const options = Object.entries(PeopleApp.LINK_TYPES)
      .map(([val, meta]) => `<option value="${val}"${data.type === val ? " selected" : ""}>${meta.label}</option>`)
      .join("");

    row.innerHTML = `
      <button type="button" class="btn-close-row" onclick="this.parentElement.remove()" title="Delete Link">X</button>
      <div class="form-group form-group-sm"><label>Link Type</label><select class="sub-link-type">${options}</select></div>
      <div class="form-group"><label>URL</label><input type="text" class="sub-link-url" value="${FPSafe.esc(data.url || "")}" placeholder="https://..."></div>
    `;
    container.appendChild(row);
  }

  async saveEntry() {
    const editKey = document.getElementById("person-edit-key").value;
    const isTeam = this.activeTab === "teams";
    const name = document.getElementById("cms-person-name").value.trim();
    if (!name) return alert("Name is required.");

    const payload = {
      name,
      description: document.getElementById("cms-person-desc").value.trim(),
      links: Array.from(document.getElementById("person-links-container").children)
        .map((row) => ({
          type: row.querySelector(".sub-link-type").value,
          url: row.querySelector(".sub-link-url").value.trim()
        }))
        .filter((l) => l.url)
    };

    const website = document.getElementById("cms-person-website").value.trim();
    if (website) payload.website = website;

    if (!isTeam) {
      const pendingTeam = document.getElementById("cms-person-team-input")?.value.trim();
      if (pendingTeam && !this.cmsSelectedTeams.some((t) => t.toLowerCase() === pendingTeam.toLowerCase())) {
        this.cmsSelectedTeams.push(pendingTeam);
      }
      const team = this.cmsSelectedTeams.join(", ");
      if (team) payload.team = team;
    }

    const dbNode = isTeam ? "configs/teams" : "configs/instructors";
    const dataset = isTeam ? this.teamsData : this.instructorsData;
    const targetKey = editKey || window.generateNewDatabaseKey(dataset);

    try {
      await this.database.ref(`${dbNode}/${targetKey}`).set(payload);
      alert("Saved successfully!");
      document.getElementById("person-modal").style.display = "none";
      this.loadData();
    } catch (e) {
      alert("Error saving: " + e.message);
    }
  }

  async deleteEntry(key) {
    const isTeam = this.activeTab === "teams";
    const dataset = isTeam ? this.teamsData : this.instructorsData;
    const name = dataset[key]?.name || "this entry";
    if (!confirm(`Remove ${isTeam ? "team" : "instructor"} "${name}"?`)) return;

    const dbNode = isTeam ? "configs/teams" : "configs/instructors";
    try {
      await this.database.ref(`${dbNode}/${key}`).remove();
      this.loadData();
    } catch (e) {
      alert("Error removing entry: " + e.message);
    }
  }

  async syncFromEvents() {
    try {
      const [wSnap, cSnap, iSnap, tSnap] = await Promise.all([
        this.database.ref("configs/workshops").once("value"),
        this.database.ref("configs/cohorts").once("value"),
        this.database.ref("configs/instructors").once("value"),
        this.database.ref("configs/teams").once("value")
      ]);

      const workshops = wSnap.exists() ? wSnap.val() : {};
      const cohorts = cSnap.exists() ? cSnap.val() : {};
      const instructors = iSnap.exists() ? { ...iSnap.val() } : {};
      const teams = tSnap.exists() ? { ...tSnap.val() } : {};

      const existingInst = new Set(
        Object.values(instructors)
          .filter((x) => x && x.name)
          .map((x) => x.name.trim().toLowerCase())
      );
      const existingTeam = new Set(
        Object.values(teams)
          .filter((x) => x && x.name)
          .map((x) => x.name.trim().toLowerCase())
      );

      const discoveredInst = new Map();
      const discoveredTeam = new Map();

      [workshops, cohorts].forEach((source) => {
        Object.values(source || {}).forEach((item) => {
          if (!item || typeof item !== "object") return;
          const rawTeams = (item.team || "").split(/[,&]+/).map((s) => s.trim()).filter(Boolean);
          rawTeams.forEach((t) => {
            if (!discoveredTeam.has(t.toLowerCase())) discoveredTeam.set(t.toLowerCase(), t);
          });
          const firstTeam = rawTeams[0] || "";
          const rawInsts = (item.instructor || "").split(/[,&]+/).map((s) => s.trim()).filter(Boolean);
          rawInsts.forEach((inst) => {
            const k = inst.toLowerCase();
            if (!discoveredInst.has(k)) {
              discoveredInst.set(k, { name: inst, team: firstTeam });
            } else if (!discoveredInst.get(k).team && firstTeam) {
              discoveredInst.get(k).team = firstTeam;
            }
          });
        });
      });

      const updates = {};
      let addedTeams = 0;
      let addedInsts = 0;

      for (const [lower, name] of discoveredTeam.entries()) {
        if (existingTeam.has(lower)) continue;
        const newKey = window.generateNewDatabaseKey(teams);
        const payload = { name, description: "", links: [] };
        teams[newKey] = payload;
        updates[`configs/teams/${newKey}`] = payload;
        existingTeam.add(lower);
        addedTeams++;
      }

      for (const [lower, info] of discoveredInst.entries()) {
        if (existingInst.has(lower)) continue;
        const newKey = window.generateNewDatabaseKey(instructors);
        const payload = { name: info.name, description: "", links: [] };
        if (info.team) payload.team = info.team;
        instructors[newKey] = payload;
        updates[`configs/instructors/${newKey}`] = payload;
        existingInst.add(lower);
        addedInsts++;
      }

      if (addedTeams === 0 && addedInsts === 0) {
        alert("All instructors and teams from Workshops & Cohorts are already in the database.");
        return;
      }

      await this.database.ref().update(updates);
      alert(`Synced! Added ${addedInsts} instructor(s) and ${addedTeams} team(s).`);
      this.loadData();
    } catch (e) {
      alert("Sync failed: " + e.message);
    }
  }
}

bootstrapApp(PeopleApp, (app) => {
  window.peopleApp = app;
});
