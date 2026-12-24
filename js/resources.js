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
    if (this.typeId === 'workshops') {
      window.location.replace('workshops.html');
      return;
    }
    if (this.typeId === 'cohorts') {
      window.location.replace('cohorts.html');
      return;
    }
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

    const pList = document.querySelectorAll('.header-card p');
    pList.forEach(p => {
        if (p.innerText.includes("Review the materials") || p.innerText.includes("Access") || p.dataset.dynamicDesc) {
            p.innerText = this.activeConfig.desc;
            p.dataset.dynamicDesc = "true"; 
        }
    });
  }

  async loadResources() {
    const allowed = await window.authManager.checkAccess("RESOURCES_ACCESS_LEVEL", this.pageTitleName, this.container, {
      onBeforeBlock: () => {
        const dlBtn = document.getElementById("download-btn");
        if (dlBtn) dlBtn.style.display = "none";
        const statusEl = document.getElementById("status-msg");
        if (statusEl) statusEl.style.display = "none";
      }
    });
    if (!allowed) return;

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

      Favourites.attach(this.activeConfig.db_node);
      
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

  buildResourceCard(key, group) {
    const card = document.createElement("div");
    card.className = "resource-card";
    const listItems = (group.resources || [])
      .map((res, idx) => this.buildListItem(res, `${key}_${idx}`))
      .filter(Boolean)
      .join("");

    card.innerHTML = `
      <div class="card-header-flex">
        <h2 class="card-title-text">${FPSafe.esc(key)}. ${FPSafe.esc(group.title)}</h2>
        <div style="display:flex; gap:8px; align-items:center;">
          <button class="btn btn-secondary btn-small auth-only-nav" onclick="window.resourcesApp.openRequestModal('${FPSafe.esc(key)}')">+ Add</button>
          <button class="btn btn-secondary btn-small admin-only" onclick="window.resourcesApp.openResourceModal('${FPSafe.esc(key)}')">Edit</button>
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
    if (/youtube\.com|youtu\.be|vimeo\.com|recording|video|lecture|playlist/.test(text)) {
      return {
        label: "Video",
        svg: `<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>`
      };
    }
    if (/colab\.research|github\.com|kaggle\.com|\.ipynb|notebook|code|repo/.test(text)) {
      return {
        label: "Code",
        svg: `<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`
      };
    }
    if (/\.pdf|view_resource\.html|arxiv\.org|book|slide|paper/.test(text)) {
      return {
        label: "Document",
        svg: `<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`
      };
    }
    if (res.link) {
      return {
        label: "Article",
        svg: `<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`
      };
    }
    return {
      label: "Note",
      svg: `<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`
    };
  }

  buildListItem(res, bulletKey = null) {
    let linkArea = "";
    const href = FPSafe.esc(FPSafe.url(res.link)); // "" for javascript:/data: etc.
    if (res.desc && href) linkArea = `<a href="${href}" target="_blank" rel="noopener noreferrer">${FPSafe.esc(res.desc)}</a>`;
    else if (href) linkArea = `<a href="${href}" target="_blank" rel="noopener noreferrer">${FPSafe.esc(res.link)}</a>`;
    else if (res.desc) linkArea = `<span>${FPSafe.esc(res.desc)}</span>`;

    let body = "";
    if (res.title && linkArea) body = `<strong>${FPSafe.esc(res.title)}</strong> : ${linkArea}`;
    else if (res.title) body = `<strong>${FPSafe.esc(res.title)}</strong>`;
    else if (linkArea) body = linkArea;
    else return "";

    const icon = this._getResourceIcon(res);
    const upvoteHTML = bulletKey ? Favourites.button(this.activeConfig.db_node, bulletKey, { compact: true }) : "";
    return `<li><div class="res-item-main"><span class="res-icon" title="${icon.label}">${icon.svg}</span><span class="res-item-body">${body}</span></div>${upvoteHTML}</li>`;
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

    if (editKey && this.resourceDataRaw[editKey]) {
      document.getElementById('cms-res-title').value = this.resourceDataRaw[editKey].title;
      this.resourceDataRaw[editKey].resources.forEach(res => this.addSubResourceRow(res));
    } else {
      document.getElementById('cms-res-title').value = "";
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

    if (resourcesList.length === 0) return alert("Please add at least one link/entry.");

    const updates = {};
    const groupPayload = { title: groupTitle, resources: resourcesList };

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
      const filePrefix = this.activeConfig.id === 'standard' ? 'resources_' : `${this.activeConfig.id}_`;
      const filename = this.quizTitle
        ? `${filePrefix}${this.quizTitle.replace(/[^a-z0-9]+/gi, ' ').trim().replace(/\s+/g, '_').toLowerCase()}_offline.html`
        : `${filePrefix}full_offline.html`;
      downloadHtmlFile(filename, htmlString);
      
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
      return `<div class="card"><h2>${FPSafe.esc(key)}. ${FPSafe.esc(group.title)}</h2><ul>${listItems}</ul></div>`;
    }).join("");
    return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${this.pageTitleName} - Offline</title><style>body { font-family: 'Arial', sans-serif; background-color: #000; color: #cbd5e1; margin: 0; padding: 40px 20px; display: flex; justify-content: center; line-height: 1.6; }.container { max-width: 640px; width: 100%; }.header { background: #0b1517; padding: 30px; border-radius: 16px; border: 1px solid #1a2f33; margin-bottom: 24px; text-align: center; border-top: 5px solid #4a7c7b; }h1 { margin: 0 0 10px 0; font-size: 24px; color: #e2e8f0; }.card { background: #0b1517; padding: 24px; border-radius: 16px; border: 1px solid #1a2f33; border-left: 4px solid #4a7c7b; margin-bottom: 20px; }h2 { margin: 0 0 16px 0; font-size: 18px; color: #e2e8f0; }ul { margin: 0; padding-left: 22px; }li { margin-bottom: 12px; }a { color: #6da4a3; text-decoration: underline; text-underline-offset: 3px; }a:hover { color: #e2e8f0; text-decoration-color: #6da4a3; }</style></head><body><div class="container"><div class="header"><h1>${this.pageTitleName}</h1><p style="margin: 0; color: #94a3b8;">Offline Reference Copy</p></div>${contentHtml}</div></body></html>`;
  }

  openRequestModal(preselectKey = null) {
    const user = (window.authManager && window.authManager.auth && window.authManager.auth.currentUser) || firebase.auth().currentUser;
    if (!user) {
      alert("Please sign in to submit a resource request.");
      return;
    }

    const selectEl = document.getElementById("req-res-group");
    const keys = Object.keys(this.resourceDataRaw || {})
      .filter((k) => k !== "null" && this.resourceDataRaw[k])
      .sort((a, b) => Number(a) - Number(b));

    if (keys.length === 0) {
      alert("No existing sections available to add to.");
      return;
    }

    selectEl.innerHTML = keys
      .map((k) => `<option value="${FPSafe.esc(k)}">${FPSafe.esc(k)}. ${FPSafe.esc(this.resourceDataRaw[k].title || "")}</option>`)
      .join("");

    if (preselectKey && this.resourceDataRaw[preselectKey]) {
      selectEl.value = String(preselectKey);
    }

    document.getElementById("req-res-title").value = "";
    document.getElementById("req-res-desc").value = "";
    document.getElementById("req-res-link").value = "";
    FPSafe.bindCharCounter(document.getElementById("req-res-title"), 150);
    FPSafe.bindCharCounter(document.getElementById("req-res-desc"), 200);
    document.getElementById("req-res-link").setAttribute("maxlength", "500");
    document.getElementById("request-resource-modal").style.display = "flex";
  }

  async submitRequest() {
    const user = (window.authManager && window.authManager.auth && window.authManager.auth.currentUser) || firebase.auth().currentUser;
    if (!user) {
      alert("Please sign in to submit a request.");
      return;
    }

    const targetGroupKey = document.getElementById("req-res-group").value.trim();
    const title = document.getElementById("req-res-title").value.trim();
    const desc = document.getElementById("req-res-desc").value.trim();
    const link = document.getElementById("req-res-link").value.trim();

    if (!targetGroupKey || !this.resourceDataRaw[targetGroupKey]) {
      alert("Please select a valid target section.");
      return;
    }
    if (!title) {
      alert("Item Title is required.");
      return;
    }
    if (title.length > 150) {
      alert("Item Title must be 150 characters or fewer.");
      return;
    }
    if (desc.length > 200) {
      alert("Link Label / Display Text must be 200 characters or fewer.");
      return;
    }
    if (link && (link.length > 500 || !FPSafe.isHttpUrl(link))) {
      alert("Please enter a valid http/https URL (max 500 characters).");
      return;
    }

    const btn = document.getElementById("submit-req-res-btn");
    if (btn) btn.disabled = true;

    try {
      const username = (window.authManager.userProfile && window.authManager.userProfile.username) || user.email || "";
      await this.database.ref("requests").push({
        uid: user.uid,
        username,
        type: this.activeConfig.db_node,
        targetGroupKey,
        targetGroupTitle: this.resourceDataRaw[targetGroupKey].title || "",
        payload: { title, desc, link },
        createdAt: firebase.database.ServerValue.TIMESTAMP
      });
      document.getElementById("request-resource-modal").style.display = "none";
      alert("Request submitted for admin review! You can view it on Pending Requests.");
    } catch (e) {
      alert("Error submitting request: " + e.message);
    } finally {
      if (btn) btn.disabled = false;
    }
  }
}

bootstrapApp(ResourcesApp, (app) => { window.resourcesApp = app; });