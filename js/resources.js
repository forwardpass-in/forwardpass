class ResourcesApp {
  constructor(database) {
    this.database = database;
    
    // Default config (overridden by DB if exists)
    this.resourceTypes = {
        standard: { id: "standard", title: "Study Resources", db_node: "resources", quiz_key: "resources_keys", desc: "Review the materials below to assist with your learning.", view_path: "resources", dl_path: "resources" },
        workspace: { id: "workspace", title: "Code Workspace", db_node: "code_workspace", quiz_key: "workspace_keys", desc: "Access Python notebooks, hands-on coding labs, and GitHub projects.", view_path: "workspace", dl_path: "workspace" },
        courses: { id: "courses", title: "Course Series", db_node: "courses", quiz_key: "course_keys", desc: "Access structured lecture series and course materials.", view_path: "courses", dl_path: "courses" },
        workshops: { id: "workshops", title: "Live Workshops", db_node: "workshops", quiz_key: "workshop_keys", desc: "Hands-on live AI workshops, build sessions, and guided labs.", view_path: "workshops", dl_path: "workshops" },
        cohorts: { id: "cohorts", title: "Cohorts", db_node: "cohorts", quiz_key: "cohort_keys", desc: "Cohort schedules, peer study tracks, and group milestones.", view_path: "cohorts", dl_path: "cohorts" }
    };
    
    const urlParams = new URLSearchParams(window.location.search);
    this.quizKey = urlParams.get("quiz_key");
    this.typeId = urlParams.get("type") || 'standard';
    const keysParam = urlParams.get("keys");
    const initialQuery = urlParams.get("q") || "";
    
    // Fallback to standard if unknown parameter is passed
    if (!this.resourceTypes[this.typeId]) this.typeId = 'standard';
    
    this.activeConfig = this.resourceTypes[this.typeId];
    this.dbPath = `configs/${this.activeConfig.db_node}`;
    this.quizKeyField = this.activeConfig.quiz_key;
    this.pageTitleName = this.activeConfig.title;
    
    this.requestedKeys = keysParam ? keysParam.split(',').map(s => s.trim()).filter(Boolean) : null; 
    this.quizTitle = null;     
    this.container = document.getElementById("resources-container");
    this.resourceDataRaw = {};
    this.upvoteCounts = {};
    this.searchQuery = initialQuery.trim().toLowerCase();
    
    document.getElementById('save-res-btn')?.addEventListener('click', () => this.saveResourceGroup());
    const searchInput = document.getElementById('resource-search');
    if (searchInput) {
      if (initialQuery) {
        searchInput.value = initialQuery;
        searchInput.dataset.fromUrl = "true";
      }
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        if (this.dataLoaded) this.renderResources(this.resourceDataRaw);
      });
    }
  }

  init() {
    // Dynamically update Tracking Paths
    const viewsPath = `portal_views/${this.activeConfig.view_path}`;
    const dlPath = `portal_downloads/${this.activeConfig.dl_path}/total`;
    const viewsKey = `visited_${this.activeConfig.view_path}_page`;

    new ViewCounter(this.database, viewsPath, viewsKey, "visitor-count").track();
    this.database.ref(dlPath).on("value", (snap) => {
      const el = document.getElementById("download-count");
      if (el) el.innerText = snap.val() || 0;
    });

    const dlBtn = document.getElementById("download-btn");
    if (dlBtn) dlBtn.addEventListener("click", () => this.downloadResources());

    // Render initial headers synchronously for fast UI loading
    this.renderHeaders();

    this.dataLoaded = false;

    document.addEventListener('auth-resolved', () => {
        if (!this.dataLoaded) {
            this.loadResources();
            this.dataLoaded = true;
        } else {
            this.renderResources(this.resourceDataRaw);
        }
    });
  }

  renderHeaders() {
    document.title = `${this.pageTitleName} — ForwardPass`;
    const h1 = document.querySelector('.header-card h1');
    if (h1) h1.innerText = this.pageTitleName;

    // Highlight active navbar item
    document.querySelectorAll('.nav-item[data-nav-type]').forEach(el => {
      el.classList.toggle('active', el.dataset.navType === this.typeId);
    });

    // Swarm logo banner + wide multi-column grid only for Live Workshops and Cohorts
    const isEventTab = this.typeId === 'workshops' || this.typeId === 'cohorts';
    const headerCard = document.querySelector('.header-card');
    if (headerCard) {
      headerCard.classList.toggle('swarm-hero', isEventTab);
    }
    const pageContent = document.querySelector('.page-content');
    if (pageContent) {
      pageContent.classList.toggle('wide-layout', isEventTab);
    }
    if (this.container) {
      this.container.classList.toggle('grid-cards', isEventTab);
    }

    const pList = document.querySelectorAll('.header-card p');
    pList.forEach(p => {
        if (p.innerText.includes("Review the materials") || p.innerText.includes("Access") || p.dataset.dynamicDesc) {
            p.innerText = this.activeConfig.desc;
            p.dataset.dynamicDesc = "true"; 
        }
    });
  }

  async loadResources() {
    const settings = await window.authManager.fetchSettings();
    const access = settings.RESOURCES_ACCESS_LEVEL || 'unrestricted';
    const user = window.authManager.userProfile;
    const verified = window.authManager.auth.currentUser?.emailVerified;

    window.authManager.injectDiscordPromo(settings);

    if (access !== 'unrestricted' && (!user || user.role !== 'admin')) {
        const dlBtn = document.getElementById("download-btn");
        if (dlBtn) dlBtn.style.display = "none";

        if (!user) {
            this.container.innerHTML = window.authManager.generateRestrictedHTML(this.pageTitleName, "login");
            document.getElementById("status-msg").style.display = "none";
            return;
        }
        if (access === 'enforce_verify_email' && !verified) {
            this.container.innerHTML = window.authManager.generateRestrictedHTML(this.pageTitleName, "verify");
            document.getElementById("status-msg").style.display = "none";
            return;
        }
    }

    try {
      // Fetch dynamic configuration AND active quiz parameters
      const typesSnap = await this.database.ref("settings/resource_types").once("value");
      if (typesSnap.exists()) {
          const dbTypes = typesSnap.val();
          for (const key in dbTypes) {
              this.resourceTypes[key] = { ...this.resourceTypes[key], ...dbTypes[key] };
          }
          // Enforce consistent UI titles regardless of legacy DB labels
          if (this.resourceTypes.courses) this.resourceTypes.courses.title = "Course Series";
          if (this.resourceTypes.workshops) this.resourceTypes.workshops.title = "Live Workshops";
          // Re-sync active config in case properties changed in DB
          this.activeConfig = this.resourceTypes[this.typeId];
          this.dbPath = `configs/${this.activeConfig.db_node}`;
          this.pageTitleName = this.activeConfig.title;
          this.renderHeaders(); // Force UI update
      }

      if (this.quizKey) {
        const quizSnap = await this.database.ref(`configs/index/${this.quizKey}`).once("value");
        if (quizSnap.exists()) {
          this.quizTitle = quizSnap.val().title; 
          const keyArray = quizSnap.val()[this.quizKeyField];
          this.requestedKeys = keyArray ? keyArray.map(String) : [];
        }
      }

      const snapshot = await this.database.ref(this.dbPath).once("value");
      document.getElementById("status-msg").style.display = "none";

      // Subscribe to live upvote counts for this tab
      this.database.ref(`upvotes/${this.activeConfig.db_node}`).on("value", (upSnap) => {
        this.upvoteCounts = upSnap.val() || {};
        this._refreshUpvoteButtons();
      });
      
      // If the database is completely empty, just render an empty screen gracefully
      if (!snapshot.exists()) {
          this.renderResources({});
          return;
      }
      
      const dlBtn = document.getElementById("download-btn");
      if (dlBtn) dlBtn.style.display = "flex";

      this.renderResources(snapshot.val());
    } catch (error) {
      this.showError(error.message);
    }
  }

  renderResources(data) {
    this.resourceDataRaw = data;
    this.container.innerHTML = "";
    let keysToRender = this.requestedKeys || Object.keys(data).filter(k => k !== 'null');
    // Fallback to all keys + search if explicit keys mapping isn't available in DB
    if (this.requestedKeys && !this.requestedKeys.some(k => data[k])) {
      keysToRender = Object.keys(data).filter(k => k !== 'null');
    }

    const isAdmin = window.authManager && window.authManager.userProfile && window.authManager.userProfile.role === 'admin';

    if (isAdmin) {
        this.container.appendChild(this.buildInsertButton("0"));
    }

    if (keysToRender.length === 0) {
      const emptyMsg = document.createElement('p');
      emptyMsg.className = "resource-empty-message";
      emptyMsg.innerText = `No ${this.pageTitleName.toLowerCase()} currently available.`;
      this.container.appendChild(emptyMsg);
      return;
    }

    keysToRender.forEach((key) => {
      if (data[key]) {
          if (this.searchQuery) {
              const group = data[key];
              const normalize = (s) => s.toLowerCase().replace(/[-_\s]+/g, '');
              const groupText = `${group.title || ''} ${group.topic || ''} ${group.instructor || ''} ${group.platform || ''} ${group.university || ''} ${group.time || ''} ${group.timeline || ''} ${group.info || ''} ${(group.resources || []).map(r => `${r.title || ''} ${r.desc || ''}`).join(' ')}`;
              const rawMatch = groupText.toLowerCase().includes(this.searchQuery);
              const normMatch = normalize(groupText).includes(normalize(this.searchQuery));
              if (!rawMatch && !normMatch) return;
          }
          this.container.appendChild(this.buildResourceCard(key, data[key]));
          if (isAdmin) {
              this.container.appendChild(this.buildInsertButton(key));
          }
      }
    });

    if (this.container.children.length === 0 || (isAdmin && this.container.children.length === 1)) {
      const emptyMsg = document.createElement('p');
      emptyMsg.className = "resource-empty-message";
      emptyMsg.innerText = this.searchQuery ? `No resources match "${this.searchQuery}".` : `No ${this.pageTitleName.toLowerCase()} currently available.`;
      this.container.appendChild(emptyMsg);
    }
  }

  _getUpvoteStorageKey(key) {
    return `fp_upvote_${this.activeConfig.db_node}_${key}`;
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
      const count = this._getUpvoteCount(k);
      const active = this._hasUpvoted(k);
      btn.classList.toggle("upvoted", active);
      const countEl = btn.querySelector(".upvote-count");
      if (countEl) countEl.innerText = String(count);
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

    // Optimistic UI update
    const current = this._getUpvoteCount(key);
    this.upvoteCounts[key] = { total: Math.max(0, current + delta) };
    this._refreshUpvoteButtons();

    try {
      await this.database
        .ref(`upvotes/${this.activeConfig.db_node}/${key}/total`)
        .set(firebase.database.ServerValue.increment(delta));
    } catch (e) {
      console.warn("Upvote sync error (ensure upvotes DB rule is enabled):", e.message);
    }
  }

  buildUpvoteButtonHTML(key) {
    const count = this._getUpvoteCount(key);
    const activeClass = this._hasUpvoted(key) ? " upvoted" : "";
    return `
      <button type="button" class="upvote-btn${activeClass}" data-upvote-key="${key}" onclick="window.resourcesApp.toggleUpvote('${key}')" title="Upvote">
        <svg fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><polyline points="18 15 12 9 6 15"></polyline></svg>
        <span class="upvote-count">${count}</span>
      </button>
    `;
  }

  buildResourceCard(key, group) {
    const card = document.createElement("div");
    card.className = "resource-card";
    const listItems = (group.resources || []).map((res) => this.buildListItem(res)).filter(Boolean).join("");
    const upvoteHTML = this.buildUpvoteButtonHTML(key);

    if (this.typeId === "workshops" || this.typeId === "cohorts") {
      const topicPill = group.topic ? `<span class="event-topic-pill">${group.topic}</span>` : "";
      const platformVal = group.platform || group.university || "";
      const platformPill = platformVal ? `<span class="event-platform-pill">${platformVal}</span>` : "";
      const badgesHTML = (topicPill || platformPill) ? `<div class="event-badges">${topicPill}${platformPill}</div>` : "";

      const timeVal = group.time || group.timeline || "";
      const metaRows = [];
      if (group.instructor) {
        metaRows.push(`<div class="event-meta-row"><svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg><span class="event-meta-label">Instructor:</span> <span>${group.instructor}</span></div>`);
      }
      if (timeVal) {
        metaRows.push(`<div class="event-meta-row"><svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg><span class="event-meta-label">Schedule:</span> <span>${timeVal}</span></div>`);
      }
      if (platformVal) {
        metaRows.push(`<div class="event-meta-row"><svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg><span class="event-meta-label">Platform / Univ:</span> <span>${platformVal}</span></div>`);
      }

      const metaHTML = metaRows.length > 0 ? `<div class="event-meta-grid">${metaRows.join("")}</div>` : "";
      const infoHTML = group.info ? `<p class="event-info">${group.info}</p>` : "";
      const linksHTML = listItems ? `<ul class="resource-list" style="margin-bottom: 14px;">${listItems}</ul>` : "";

      card.innerHTML = `
        <div>
          ${badgesHTML}
          <div class="card-header-flex">
            <h2 class="card-title-text">${group.title}</h2>
            <button class="btn btn-secondary btn-small admin-only" onclick="window.resourcesApp.openResourceModal('${key}')">Edit</button>
          </div>
          ${metaHTML}
          ${infoHTML}
          ${linksHTML}
        </div>
        <div class="event-card-footer">
          ${upvoteHTML}
          <span style="font-size:11.5px; color:var(--text-muted);">${this.typeId === "cohorts" ? "Cohort Track" : "Live Session"}</span>
        </div>
      `;
      return card;
    }

    card.innerHTML = `
      <div class="card-header-flex">
        <h2 class="card-title-text">${key}. ${group.title}</h2>
        <div style="display:flex; align-items:center; gap:8px;">
          ${upvoteHTML}
          <button class="btn btn-secondary btn-small admin-only" onclick="window.resourcesApp.openResourceModal('${key}')">Edit</button>
        </div>
      </div>
      <ul class="resource-list">${listItems}</ul>
    `;
    return card;
  }

  buildInsertButton(afterKey) {
    const wrapper = document.createElement("div");
    wrapper.className = "insert-btn-wrapper admin-only";
    
    wrapper.innerHTML = `
      <button class="btn btn-secondary btn-icon btn-circle" onclick="window.resourcesApp.openResourceModal(null, '${afterKey}')" title="Insert New Entry Here">
        <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      </button>
    `;
    return wrapper;
  }

  _getResourceIcon(res) {
    const text = `${res.link || ''} ${res.title || ''} ${res.desc || ''}`.toLowerCase();
    // Video
    if (/youtube\.com|youtu\.be|vimeo\.com|recording|video|lecture|playlist/.test(text)) {
      return {
        label: "Video",
        svg: `<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>`
      };
    }
    // Code / Notebook
    if (/colab\.research|github\.com|kaggle\.com|\.ipynb|notebook|code|repo/.test(text)) {
      return {
        label: "Code",
        svg: `<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`
      };
    }
    // PDF / Book / Slides / Paper
    if (/\.pdf|view_resource\.html|arxiv\.org|book|slide|paper/.test(text)) {
      return {
        label: "Document",
        svg: `<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`
      };
    }
    // Article / Web link
    if (res.link) {
      return {
        label: "Article",
        svg: `<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`
      };
    }
    // Note / Other
    return {
      label: "Note",
      svg: `<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`
    };
  }

  buildListItem(res) {
    let linkArea = "";
    if (res.desc && res.link) linkArea = `<a href="${res.link}" target="_blank" rel="noopener">${res.desc}</a>`;
    else if (res.link) linkArea = `<a href="${res.link}" target="_blank" rel="noopener">${res.link}</a>`;
    else if (res.desc) linkArea = `<span>${res.desc}</span>`;

    let body = "";
    if (res.title && linkArea) body = `<strong>${res.title}</strong> : ${linkArea}`;
    else if (res.title) body = `<strong>${res.title}</strong>`;
    else if (linkArea) body = linkArea;
    else return "";

    const icon = this._getResourceIcon(res);
    return `<li><span class="res-icon" title="${icon.label}">${icon.svg}</span><span class="res-item-body">${body}</span></li>`;
  }

  showError(message) {
    document.getElementById("status-msg").style.display = "none";
    document.getElementById("error-container").style.display = "block";
    document.getElementById("error-container").innerHTML = `<strong>Error:</strong><br>${message}`;
  }

  openResourceModal(editKey = null, insertAfterKey = null) {
    const modal = document.getElementById('resource-modal');
    document.getElementById('res-modal-title').innerText = editKey ? `Edit ${this.pageTitleName}` : (insertAfterKey ? `Insert ${this.pageTitleName}` : `Add ${this.pageTitleName}`);
    document.getElementById('res-edit-key').value = editKey || "";
    
    let insertNode = document.getElementById('res-insert-key');
    if (!insertNode) {
        insertNode = document.createElement('input');
        insertNode.type = 'hidden';
        insertNode.id = 'res-insert-key';
        document.getElementById('resource-modal').appendChild(insertNode);
    }
    insertNode.value = insertAfterKey || "";

    const subContainer = document.getElementById('sub-resources-container');
    subContainer.innerHTML = "";

    const isEventTab = this.typeId === 'workshops' || this.typeId === 'cohorts';
    const eventFields = document.getElementById('event-cms-fields');
    if (eventFields) eventFields.style.display = isEventTab ? 'block' : 'none';

    if (editKey && this.resourceDataRaw[editKey]) {
      const item = this.resourceDataRaw[editKey];
      document.getElementById('cms-res-title').value = item.title || "";
      if (isEventTab) {
        document.getElementById('cms-res-topic').value = item.topic || "";
        document.getElementById('cms-res-instructor').value = item.instructor || "";
        document.getElementById('cms-res-time').value = item.time || item.timeline || "";
        document.getElementById('cms-res-platform').value = item.platform || item.university || "";
        document.getElementById('cms-res-info').value = item.info || "";
      }
      (item.resources || []).forEach(res => this.addSubResourceRow(res));
    } else {
      document.getElementById('cms-res-title').value = "";
      if (isEventTab) {
        document.getElementById('cms-res-topic').value = "";
        document.getElementById('cms-res-instructor').value = "";
        document.getElementById('cms-res-time').value = "";
        document.getElementById('cms-res-platform').value = "";
        document.getElementById('cms-res-info').value = "";
      }
      this.addSubResourceRow(); 
    }
    
    modal.style.display = 'flex';
  }

  addSubResourceRow(data = {title: "", desc: "", link: ""}, insertBeforeElement = null) {
    const container = document.getElementById('sub-resources-container');
    const row = document.createElement('div');
    row.className = "cms-row";
    row.innerHTML = `
      <button type="button" class="btn-close-row" onclick="this.parentElement.remove()" title="Delete Row">X</button>
      <button type="button" class="btn-close-row" style="right: 35px; color: var(--secondary-accent);" title="Insert Link Below" onclick="window.resourcesApp.addSubResourceRow(undefined, this.parentElement.nextSibling)">+</button>
      <div class="form-group form-group-sm"><label>Bullet Title</label><input type="text" class="sub-title" value="${data.title || ''}"></div>
      <div class="form-group form-group-sm"><label>Link Text (Description)</label><input type="text" class="sub-desc" value="${data.desc || ''}"></div>
      <div class="form-group"><label>URL Link</label><input type="text" class="sub-link" value="${data.link || ''}"></div>
    `;
    
    if (insertBeforeElement) {
        container.insertBefore(row, insertBeforeElement);
    } else {
        container.appendChild(row);
    }
  }

  async saveResourceGroup() {
    const editKey = document.getElementById('res-edit-key').value;
    const insertAfterKey = document.getElementById('res-insert-key')?.value;
    const groupTitle = document.getElementById('cms-res-title').value;
    if (!groupTitle) return alert("Group Title is required.");

    const resourcesList = Array.from(document.getElementById('sub-resources-container').children)
      .map(row => ({
          title: row.querySelector('.sub-title').value.trim(),
          desc: row.querySelector('.sub-desc').value.trim(),
          link: row.querySelector('.sub-link').value.trim()
      }))
      .filter(res => res.title || res.desc || res.link);

    const isEventTab = this.typeId === 'workshops' || this.typeId === 'cohorts';
    const groupPayload = { title: groupTitle, resources: resourcesList };

    if (isEventTab) {
      const topic = document.getElementById('cms-res-topic')?.value.trim();
      const instructor = document.getElementById('cms-res-instructor')?.value.trim();
      const time = document.getElementById('cms-res-time')?.value.trim();
      const platform = document.getElementById('cms-res-platform')?.value.trim();
      const info = document.getElementById('cms-res-info')?.value.trim();
      if (topic) groupPayload.topic = topic;
      if (instructor) groupPayload.instructor = instructor;
      if (time) groupPayload.time = time;
      if (platform) groupPayload.platform = platform;
      if (info) groupPayload.info = info;
    }

    if (resourcesList.length === 0 && !groupPayload.info) return alert("Please add at least one link/entry or info description.");

    const updates = {};

    try {
      if (editKey) {
        updates[`${this.dbPath}/${editKey}`] = groupPayload;
      } else if (insertAfterKey) {
        const insertPos = parseInt(insertAfterKey, 10);
        const newKey = insertPos + 1;

        const resSnap = await this.database.ref(this.dbPath).once('value');
        const allRes = resSnap.val() || {};
        const keys = Object.keys(allRes).filter(k => k !== 'null').map(Number).sort((a,b) => b - a);
        
        keys.forEach(k => {
            if (k >= newKey) {
                updates[`${this.dbPath}/${k + 1}`] = allRes[k];
                updates[`${this.dbPath}/${k}`] = null; 
            }
        });
        updates[`${this.dbPath}/${newKey}`] = groupPayload;

        const quizSnap = await this.database.ref('configs/index').once('value');
        const allQuizzes = quizSnap.val() || {};
        
        for (const qk of Object.keys(allQuizzes)) {
            if (allQuizzes[qk][this.quizKeyField]) {
                let updatedArray = allQuizzes[qk][this.quizKeyField].map(oldRef => {
                    const refNum = parseInt(oldRef, 10);
                    return refNum >= newKey ? String(refNum + 1) : oldRef;
                });
                
                if (this.quizKey && qk === this.quizKey) {
                    const idx = updatedArray.indexOf(String(insertAfterKey));
                    if (idx !== -1) {
                        updatedArray.splice(idx + 1, 0, String(newKey));
                    } else if (insertAfterKey === "0") {
                        updatedArray.unshift(String(newKey));
                    }
                }
                updates[`configs/index/${qk}/${this.quizKeyField}`] = updatedArray;
            } else if (this.quizKey && qk === this.quizKey) {
                updates[`configs/index/${qk}/${this.quizKeyField}`] = [String(newKey)];
            }
        }
      } else {
        const targetKey = window.generateNewDatabaseKey(this.resourceDataRaw);
        updates[`${this.dbPath}/${targetKey}`] = groupPayload;

        if (this.quizKey) {
            const quizSnap = await this.database.ref(`configs/index/${this.quizKey}`).once('value');
            const quizData = quizSnap.val() || {};
            const arr = quizData[this.quizKeyField] || [];
            arr.push(targetKey);
            updates[`configs/index/${this.quizKey}/${this.quizKeyField}`] = arr;
        }
      }

      await this.database.ref().update(updates);
      alert("Saved successfully!");
      document.getElementById('resource-modal').style.display = 'none';
      this.loadResources();
    } catch (e) {
      alert("Error saving data: " + e.message);
    }
  }

  downloadResources() {
    if (!this.resourceDataRaw) return;
    const btn = document.getElementById("download-btn");
    const originalHtml = btn.innerHTML;
    btn.innerText = "Saving..."; btn.disabled = true;
    try {
      const htmlString = this.generateOfflineResourcesHtml(this.resourceDataRaw);
      const blob = new Blob([htmlString], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      
      const filePrefix = this.activeConfig.id === 'standard' ? 'resources_' : `${this.activeConfig.id}_`;
      if (this.quizTitle) {
        a.download = `${filePrefix}${this.quizTitle.replace(/[^a-z0-9]+/gi, ' ').trim().replace(/\s+/g, '_').toLowerCase()}_offline.html`;
      } else {
        a.download = `${filePrefix}full_offline.html`;
      }
      document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
      
      const dlPath = `portal_downloads/${this.activeConfig.dl_path}/total`;
      this.database.ref(dlPath).set(firebase.database.ServerValue.increment(1));
    } catch (e) { alert("Failed to download."); } finally { btn.innerHTML = originalHtml; btn.disabled = false; }
  }

  generateOfflineResourcesHtml(data) {
    const keysToRender = this.requestedKeys || Object.keys(data).filter(k=>k!=='null');
    const contentHtml = keysToRender.map(key => {
      const group = data[key];
      if (!group) return "";
      const listItems = group.resources.map(res => this.buildListItem(res)).filter(Boolean).join("");
      return `<div class="card"><h2>${key}. ${group.title}</h2><ul>${listItems}</ul></div>`;
    }).join("");
    return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${this.pageTitleName} - Offline</title><style>body { font-family: 'Arial', sans-serif; background-color: #000; color: #cbd5e1; margin: 0; padding: 40px 20px; display: flex; justify-content: center; line-height: 1.6; }.container { max-width: 640px; width: 100%; }.header { background: #0b1517; padding: 30px; border-radius: 16px; border: 1px solid #1a2f33; margin-bottom: 24px; text-align: center; border-top: 5px solid #4a7c7b; }h1 { margin: 0 0 10px 0; font-size: 24px; color: #e2e8f0; }.card { background: #0b1517; padding: 24px; border-radius: 16px; border: 1px solid #1a2f33; border-left: 4px solid #4a7c7b; margin-bottom: 20px; }h2 { margin: 0 0 16px 0; font-size: 18px; color: #e2e8f0; }ul { margin: 0; padding-left: 22px; }li { margin-bottom: 12px; }a { color: #6da4a3; text-decoration: underline; text-underline-offset: 3px; }a:hover { color: #e2e8f0; text-decoration-color: #6da4a3; }</style></head><body><div class="container"><div class="header"><h1>${this.pageTitleName}</h1><p style="margin: 0; color: #94a3b8;">Offline Reference Copy</p></div>${contentHtml}</div></body></html>`;
  }
}

bootstrapApp(ResourcesApp, (app) => { window.resourcesApp = app; });