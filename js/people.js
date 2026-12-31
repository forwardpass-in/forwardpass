class PeopleApp {
  static LINK_TYPES = window.FPIcons;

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
          const tHref = `instructors.html?tab=teams&name=${encodeURIComponent(tName)}`;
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
}

bootstrapApp(PeopleApp, (app) => {
  window.peopleApp = app;
});
