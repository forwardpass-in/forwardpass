class ProfileApp {
  static LINK_ICONS = {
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
    custom: {
      label: "Custom Link",
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`
    }
  };

  static DEFAULT_CITIES = ["Bengaluru", "Mumbai", "Hyderabad", "Pune", "Delhi NCR", "Chennai", "San Francisco", "New York", "London", "Singapore", "Toronto"];
  static DEFAULT_COUNTRIES = ["India", "United States", "United Kingdom", "Canada", "Singapore", "Germany", "Australia"];
  static LIMITS = {
    FULL_NAME: 80,
    DESCRIPTION: 1000,
    WEBSITE: 300,
    CITY: 80,
    COUNTRY: 80,
    LINK_LABEL: 60,
    LINK_URL: 300,
    MAX_LINKS: 20,
    PROJ_TITLE: 120,
    PROJ_DESC: 1000,
    MAX_PROJECTS: 20,
    MAX_PROJ_LINKS: 10,
    CERT_TITLE: 120,
    CERT_TIMELINE: 80,
    CERT_ISSUER: 100,
    CERT_URL: 300,
    MAX_CERTS: 20
  };

  constructor(database) {
    this.database = database;
    const params = new URLSearchParams(window.location.search);
    this.requestedUser = params.get("user") || "";
    this.targetUid = null;
    this.targetUsername = "";
    this.isOwnProfile = false;
    this.usernamesMap = {}; // username -> uid
    this.allProfiles = {};  // uid -> profile
    this.profileData = {};
    this.cohortsCatalog = [];
    this.editingSection = "bio";
    this._unameTimer = null;
    this._unameValid = true;
    this.cities = [...ProfileApp.DEFAULT_CITIES];
    this.countries = [...ProfileApp.DEFAULT_COUNTRIES];
    this.viewEl = document.getElementById("profile-view");
    this.editEl = document.getElementById("profile-edit-card");
    this.statusEl = document.getElementById("profile-status");
    this.searchBarEl = document.getElementById("member-search-bar");

    document.getElementById("save-profile-btn")?.addEventListener("click", () => this.saveProfile());
    this._bindLocationDropdown("prof-city", "city-dropdown", "city-combobox", () => this.cities);
    this._bindLocationDropdown("prof-country", "country-dropdown", "country-combobox", () => this.countries);
    this._bindMemberSearch();
    this._bindUsernameCheck();
  }

  init() {
    document.addEventListener("auth-resolved", () => {
      this.loadProfile();
    });
  }

  async loadProfile() {
    const user = window.authManager?.auth?.currentUser;
    const authProfile = window.authManager?.userProfile;
    if (this.statusEl) this.statusEl.style.display = "none";

    if (!user || !authProfile) {
      if (this.searchBarEl) this.searchBarEl.style.display = "none";
      this.editEl.style.display = "none";
      this.viewEl.innerHTML = window.authManager.generateRestrictedHTML("Member Profiles", "login");
      return;
    }

    if (this.searchBarEl) this.searchBarEl.style.display = "flex";

    try {
      const [namesSnap, locSnap, allProfSnap, cohortsSnap] = await Promise.all([
        this.database.ref("usernames").once("value"),
        this.database.ref("profile_locations").once("value"),
        this.database.ref("profiles").once("value"),
        this.database.ref("configs/cohorts").once("value").catch(() => null)
      ]);

      this.usernamesMap = namesSnap.exists() ? namesSnap.val() : {};
      this.allProfiles = allProfSnap.exists() ? allProfSnap.val() : {};
      if (cohortsSnap && cohortsSnap.exists()) {
        this.cohortsCatalog = Object.entries(cohortsSnap.val() || {})
          .filter(([k, v]) => k !== "null" && v && v.title)
          .map(([, v]) => ({
            title: String(v.title || "").trim(),
            timeline: String(v.timeline || v.time || "").trim(),
            issuer: [v.university, v.platform].filter(Boolean).join(" / ").trim()
          }))
          .sort((a, b) => a.title.localeCompare(b.title));
      }
      if (locSnap.exists()) {
        const locs = locSnap.val() || {};
        this._mergeList(this.cities, Object.values(locs.cities || {}));
        this._mergeList(this.countries, Object.values(locs.countries || {}));
      }

      if (this.requestedUser) {
        const exactMatch = Object.entries(this.usernamesMap).find(
          ([uname]) => uname.toLowerCase() === this.requestedUser.trim().toLowerCase()
        );
        if (!exactMatch) {
          this.viewEl.innerHTML = `<div class="glass-card" style="text-align:center;"><h2 style="color:var(--text-heading);">User Not Found</h2><p style="color:var(--text-secondary);">No member found with username <strong>@${FPSafe.esc(this.requestedUser)}</strong>.</p><a href="profile.html" class="btn btn-primary btn-small">← My Profile</a></div>`;
          return;
        }
        this.targetUsername = exactMatch[0];
        this.targetUid = exactMatch[1];
      } else {
        this.targetUid = user.uid;
        this.targetUsername = authProfile.username || "Member";
      }

      this.isOwnProfile = this.targetUid === user.uid;
      this.profileData = this.allProfiles[this.targetUid] || {};

      this.renderView();
    } catch (e) {
      this.viewEl.innerHTML = `<p class="error-text">Unable to load profile: ${FPSafe.esc(e.message)}</p>`;
    }
  }

  _validateUsernameFormat(val) {
    if (!val || val.length < 2 || val.length > 30) {
      return "Username must be 2–30 characters.";
    }
    if (/[.$#\[\]\/<>"'&`\s]/.test(val)) {
      return "No spaces or special characters (. $ # [ ] / < > \" ' & `) allowed.";
    }
    if (/^(admin(istrator)?|support|moderator|root|staff|forwardpass)$/i.test(val)) {
      return "That username is reserved.";
    }
    return null;
  }

  _bindUsernameCheck() {
    const input = document.getElementById("prof-username");
    const statusEl = document.getElementById("username-status");
    if (!input || !statusEl) return;

    input.addEventListener("input", () => {
      clearTimeout(this._unameTimer);
      const val = input.value.trim();
      const currentUname = window.authManager?.userProfile?.username || "";

      if (val === currentUname) {
        this._unameValid = true;
        statusEl.style.color = "var(--secondary-accent)";
        statusEl.innerText = "✓ Current username";
        return;
      }

      const formatErr = this._validateUsernameFormat(val);
      if (formatErr) {
        this._unameValid = false;
        statusEl.style.color = "var(--red-text)";
        statusEl.innerText = `✗ ${formatErr}`;
        return;
      }

      this._unameValid = false;
      statusEl.style.color = "var(--text-secondary)";
      statusEl.innerText = "Checking availability...";

      this._unameTimer = setTimeout(async () => {
        try {
          const snap = await this.database.ref(`usernames/${val}`).once("value");
          const uid = window.authManager?.auth?.currentUser?.uid;
          if (snap.exists() && snap.val() !== uid) {
            this._unameValid = false;
            statusEl.style.color = "var(--red-text)";
            statusEl.innerText = "✗ Username already taken.";
          } else {
            this._unameValid = true;
            statusEl.style.color = "var(--hover-green)";
            statusEl.innerText = "✓ Available";
          }
        } catch (e) {
          this._unameValid = false;
          statusEl.style.color = "var(--red-text)";
          statusEl.innerText = "✗ Unable to check availability.";
        }
      }, 280);
    });
  }

  _bindMemberSearch() {
    const input = document.getElementById("member-search-input");
    const dropdown = document.getElementById("member-search-dropdown");
    const wrap = document.getElementById("member-combobox");
    if (!input || !dropdown) return;

    const renderMatches = (query = "") => {
      const q = query.trim().toLowerCase();
      if (!q) {
        dropdown.innerHTML = "";
        dropdown.classList.remove("open");
        return;
      }

      const members = Object.entries(this.usernamesMap || {})
        .filter(([uname, uid]) => uname !== "null" && uid)
        .map(([uname, uid]) => {
          const prof = this.allProfiles[uid] || {};
          const fullName = (prof.fullName || "").trim() || uname;
          return { username: uname, fullName };
        })
        .filter((m) => m.fullName.toLowerCase().includes(q))
        .sort((a, b) => a.fullName.localeCompare(b.fullName));

      if (members.length === 0) {
        dropdown.innerHTML = `<div style="padding:8px 10px; font-size:12px; color:var(--text-muted);">No matching members</div>`;
        dropdown.classList.add("open");
        return;
      }

      dropdown.innerHTML = members
        .slice(0, 20)
        .map((m) => `<button type="button" class="loc-option" data-member-username="${FPSafe.esc(m.username)}">${FPSafe.esc(m.fullName)}</button>`)
        .join("");
      dropdown.classList.add("open");

      dropdown.querySelectorAll("[data-member-username]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const uname = btn.dataset.memberUsername;
          window.location.href = `profile.html?user=${encodeURIComponent(uname)}`;
        });
      });
    };

    input.addEventListener("input", () => renderMatches(input.value));
    input.addEventListener("focus", () => {
      if (input.value.trim()) renderMatches(input.value);
    });
    document.addEventListener("click", (e) => {
      if (wrap && !wrap.contains(e.target)) dropdown.classList.remove("open");
    });
  }

  _mergeList(target, incoming) {
    incoming.forEach((v) => {
      const clean = String(v || "").trim();
      if (clean && !target.some((t) => t.toLowerCase() === clean.toLowerCase())) {
        target.push(clean);
      }
    });
    target.sort((a, b) => a.localeCompare(b));
  }

  _bindLocationDropdown(inputId, dropdownId, wrapId, getList) {
    const input = document.getElementById(inputId);
    const dropdown = document.getElementById(dropdownId);
    const wrap = document.getElementById(wrapId);
    if (!input || !dropdown) return;

    const renderOpts = (query = "") => {
      const q = query.trim().toLowerCase();
      const list = getList();
      const matches = list.filter((item) => !q || item.toLowerCase().includes(q));
      const rows = matches.map(
        (item) => `<button type="button" class="loc-option" data-loc-val="${FPSafe.esc(item)}">${FPSafe.esc(item)}</button>`
      );
      if (query.trim() && !list.some((i) => i.toLowerCase() === q)) {
        rows.push(`<button type="button" class="loc-option" data-loc-val="${FPSafe.esc(query.trim())}">+ Add "${FPSafe.esc(query.trim())}"</button>`);
      }
      dropdown.innerHTML = rows.join("");
      dropdown.querySelectorAll(".loc-option").forEach((btn) => {
        btn.addEventListener("click", () => {
          input.value = btn.dataset.locVal;
          dropdown.classList.remove("open");
        });
      });
    };

    input.addEventListener("focus", () => {
      renderOpts(input.value);
      dropdown.classList.add("open");
    });
    input.addEventListener("input", () => {
      renderOpts(input.value);
      dropdown.classList.add("open");
    });
    document.addEventListener("click", (e) => {
      if (wrap && !wrap.contains(e.target)) dropdown.classList.remove("open");
    });
  }

  renderView() {
    const p = this.profileData || {};
    const username = this.targetUsername || "Member";
    const fullName = (p.fullName || "").trim() || username;

    const pills = [];
    if (p.background) pills.push(`<span class="profile-pill">${FPSafe.esc(p.background)}</span>`);
    if (p.experience) pills.push(`<span class="profile-pill">${FPSafe.esc(p.experience)}</span>`);
    if (p.city || p.country) {
      const loc = [p.city, p.country].filter(Boolean).join(", ");
      pills.push(`<span class="profile-pill">${FPSafe.esc(loc)}</span>`);
    }

    const bioHTML = p.description
      ? `<p class="profile-bio">${FPSafe.multiline(p.description)}</p>`
      : `<p class="profile-bio" style="color:var(--text-muted);">${this.isOwnProfile ? "No bio added yet. Click Edit Bio to introduce yourself." : "No bio added yet."}</p>`;

    const actionButtonsHTML = this.isOwnProfile
      ? `<a href="learning-path.html" class="btn btn-secondary btn-small">← Learning Path</a>
         <button type="button" class="btn btn-primary btn-small" onclick="window.profileApp.openSectionEdit('bio')">Edit Bio</button>`
      : `<a href="profile.html" class="btn btn-secondary btn-small">← My Profile</a>`;

    const safeWebsite = FPSafe.url(p.website);
    const websiteHTML = safeWebsite
      ? `<a href="${FPSafe.esc(safeWebsite)}" target="_blank" rel="noopener noreferrer" class="profile-website-link">
          <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          Website
        </a>`
      : "";

    const socialHTML = (p.links || [])
      .map((l) => {
        const safeUrl = FPSafe.url(l.url);
        if (!safeUrl) return "";
        const meta = ProfileApp.LINK_ICONS[l.type] || ProfileApp.LINK_ICONS.custom;
        const label = l.label || meta.label;
        return `<a href="${FPSafe.esc(safeUrl)}" target="_blank" rel="noopener noreferrer" class="social-link" title="${FPSafe.esc(label)}" aria-label="${FPSafe.esc(label)}">${meta.svg}</a>`;
      })
      .filter(Boolean)
      .join("");

    const certsHTML = (p.certificates || [])
      .map((cert) => {
        const safeUrl = FPSafe.url(cert.url);
        const metaParts = [cert.issuer, cert.timeline].filter(Boolean);
        return `
          <div class="project-card">
            <h3 class="project-title" style="margin:0 0 6px 0; font-weight:700; color:var(--text-heading); font-size:1.02rem;">${FPSafe.esc(cert.title || "Certificate")}</h3>
            ${metaParts.length ? `<p class="project-desc" style="color:var(--secondary-accent); margin-bottom:${safeUrl ? "8px" : "0"};">${metaParts.map((m) => FPSafe.esc(m)).join(" · ")}</p>` : ""}
            ${safeUrl ? `<div class="project-links-row"><a href="${FPSafe.esc(safeUrl)}" target="_blank" rel="noopener noreferrer" class="project-link-chip">↗ View Credential</a></div>` : ""}
          </div>
        `;
      })
      .join("");

    const projectsHTML = (p.projects || [])
      .map((proj) => {
        const pLinks = (proj.links || [])
          .map((pl) => {
            const safeUrl = FPSafe.url(pl.url);
            if (!safeUrl) return "";
            const meta = ProfileApp.LINK_ICONS[pl.type] || ProfileApp.LINK_ICONS.custom;
            const label = pl.label || meta.label;
            return `<a href="${FPSafe.esc(safeUrl)}" target="_blank" rel="noopener noreferrer" class="project-link-chip">${meta.svg}<span>${FPSafe.esc(label)}</span></a>`;
          })
          .filter(Boolean)
          .join("");

        return `
          <div class="project-card">
            ${proj.title ? `<h3 class="project-title" style="margin:0 0 8px 0; font-weight:700; color:var(--text-heading); font-size:1.05rem;">${FPSafe.esc(proj.title)}</h3>` : ""}
            ${proj.description ? `<p class="project-desc">${FPSafe.multiline(proj.description)}</p>` : ""}
            ${pLinks ? `<div class="project-links-row">${pLinks}</div>` : ""}
          </div>
        `;
      })
      .join("");

    const linksSectionHTML = (socialHTML || this.isOwnProfile)
      ? `<section class="glass-card" style="padding:20px 24px; margin-bottom:20px;">
          <div class="cms-sub-header" style="margin-top:0;">
            <h2 class="profile-section-title" style="margin:0;">Links</h2>
            ${this.isOwnProfile ? `<button type="button" class="btn btn-secondary btn-small" onclick="window.profileApp.openSectionEdit('links')">Edit Links</button>` : ""}
          </div>
          ${socialHTML ? `<div class="profile-links-row" style="margin-top:12px;">${socialHTML}</div>` : `<p style="margin:8px 0 0 0; color:var(--text-muted); font-size:13px;">No social or writing links added yet.</p>`}
        </section>`
      : "";

    const certsSectionHTML = (certsHTML || this.isOwnProfile)
      ? `<section style="margin-bottom:22px;">
          <div class="cms-sub-header" style="margin-top:0; margin-bottom:10px;">
            <h2 class="profile-section-title" style="margin:0;">Certificates</h2>
            ${this.isOwnProfile ? `<button type="button" class="btn btn-secondary btn-small" onclick="window.profileApp.openSectionEdit('certificates')">Edit Certificates</button>` : ""}
          </div>
          ${certsHTML ? `<div class="projects-stack">${certsHTML}</div>` : `<div class="glass-card" style="padding:18px 22px; color:var(--text-muted); font-size:13px;">No certificates added yet.</div>`}
        </section>`
      : "";

    const projectsSectionHTML = (projectsHTML || this.isOwnProfile)
      ? `<section>
          <div class="cms-sub-header" style="margin-top:0; margin-bottom:10px;">
            <h2 class="profile-section-title" style="margin:0;">Projects</h2>
            ${this.isOwnProfile ? `<button type="button" class="btn btn-secondary btn-small" onclick="window.profileApp.openSectionEdit('projects')">Edit Projects</button>` : ""}
          </div>
          ${projectsHTML ? `<div class="projects-stack">${projectsHTML}</div>` : `<div class="glass-card" style="padding:18px 22px; color:var(--text-muted); font-size:13px;">No projects added yet.</div>`}
        </section>`
      : "";

    this.viewEl.innerHTML = `
      <section class="header-card">
        <div class="profile-header-top">
          <div>
            <h1 style="padding-right:0;">${FPSafe.esc(fullName)}</h1>
            <p style="font-size:13px; color:var(--secondary-accent);">@${FPSafe.esc(username)}</p>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            ${actionButtonsHTML}
          </div>
        </div>
        ${pills.length ? `<div class="profile-badges">${pills.join("")}</div>` : ""}
        ${bioHTML}
        ${websiteHTML ? `<div class="profile-links-row">${websiteHTML}</div>` : ""}
      </section>

      ${linksSectionHTML}
      ${certsSectionHTML}
      ${projectsSectionHTML}
    `;
  }

  openSectionEdit(section = "bio") {
    this.editingSection = section;
    this.toggleEdit(true, section);
  }

  toggleEdit(showEdit, section = this.editingSection || "bio") {
    this.viewEl.style.display = showEdit ? "none" : "block";
    this.editEl.style.display = showEdit ? "block" : "none";
    if (!showEdit) return;

    this.editingSection = section;
    const titles = {
      bio: "Edit Bio",
      links: "Edit Links",
      certificates: "Edit Certificates",
      projects: "Edit Projects"
    };
    const titleEl = document.getElementById("edit-card-title");
    if (titleEl) titleEl.textContent = titles[section] || "Edit Profile";

    this.editEl.querySelectorAll(".edit-section-block").forEach((el) => {
      el.style.display = el.dataset.editSection === section ? "block" : "none";
    });

    const p = this.profileData || {};
    if (section === "bio") {
      const currentUname = window.authManager?.userProfile?.username || this.targetUsername || "";
      document.getElementById("prof-fullname").value = (p.fullName || "").trim() || currentUname;
      document.getElementById("prof-username").value = currentUname;
      this._unameValid = true;
      const unameStatus = document.getElementById("username-status");
      if (unameStatus) {
        unameStatus.style.color = "var(--secondary-accent)";
        unameStatus.innerText = "✓ Current username";
      }
      document.getElementById("prof-desc").value = p.description || "";
      document.getElementById("prof-website").value = p.website || "";
      document.getElementById("prof-experience").value = p.experience || "";
      document.getElementById("prof-background").value = p.background || "";
      document.getElementById("prof-city").value = p.city || "";
      document.getElementById("prof-country").value = p.country || "";
      FPSafe.bindCharCounter(document.getElementById("prof-fullname"), ProfileApp.LIMITS.FULL_NAME);
      FPSafe.bindCharCounter(document.getElementById("prof-desc"), ProfileApp.LIMITS.DESCRIPTION);
    } else if (section === "links") {
      const linksBox = document.getElementById("prof-links-container");
      linksBox.innerHTML = "";
      if (p.links && p.links.length > 0) p.links.forEach((l) => this.addSocialLinkRow(l));
      else this.addSocialLinkRow();
    } else if (section === "certificates") {
      const certsBox = document.getElementById("prof-certs-container");
      certsBox.innerHTML = "";
      if (p.certificates && p.certificates.length > 0) p.certificates.forEach((c) => this.addCertificateRow(c));
      else this.addCertificateRow();
    } else if (section === "projects") {
      const projBox = document.getElementById("prof-projects-container");
      projBox.innerHTML = "";
      if (p.projects && p.projects.length > 0) p.projects.forEach((pr) => this.addProjectRow(pr));
      else this.addProjectRow();
    }
  }

  addCertificateRow(data = { title: "", timeline: "", issuer: "", url: "" }) {
    const container = document.getElementById("prof-certs-container");
    if (!container) return;
    if (container.children.length >= ProfileApp.LIMITS.MAX_CERTS) {
      return alert(`You can add up to ${ProfileApp.LIMITS.MAX_CERTS} certificates.`);
    }
    const row = document.createElement("div");
    row.className = "cms-row cert-cms-row";
    const cohortOpts = this.cohortsCatalog
      .map((c, idx) => `<option value="${idx}">${FPSafe.esc(c.title)}</option>`)
      .join("");

    row.innerHTML = `
      <button type="button" class="btn-close-row" onclick="this.parentElement.remove()" title="Delete Certificate">X</button>
      ${cohortOpts ? `<div class="form-group"><label>Select Existing Cohort (Optional)</label><select class="cert-cohort-select"><option value="">— Select a cohort or enter custom below —</option>${cohortOpts}</select></div>` : ""}
      <div class="form-group"><label>Certificate / Cohort Title *</label><input type="text" class="cert-title-input" maxlength="${ProfileApp.LIMITS.CERT_TITLE}" value="${FPSafe.esc(data.title || "")}" placeholder="e.g. Post Graduate Program in GenAI" /></div>
      <div class="profile-form-grid">
        <div class="form-group"><label>Timeline / Date</label><input type="text" class="cert-timeline-input" maxlength="${ProfileApp.LIMITS.CERT_TIMELINE}" value="${FPSafe.esc(data.timeline || "")}" placeholder="e.g. Jan 2027 – May 2027" /></div>
        <div class="form-group"><label>Issuer / University (Optional)</label><input type="text" class="cert-issuer-input" maxlength="${ProfileApp.LIMITS.CERT_ISSUER}" value="${FPSafe.esc(data.issuer || "")}" placeholder="e.g. IIIT-H / Coursera" /></div>
      </div>
      <div class="form-group" style="margin-bottom:0;"><label>Credential URL (Optional)</label><input type="url" class="cert-url-input" maxlength="${ProfileApp.LIMITS.CERT_URL}" value="${FPSafe.esc(data.url || "")}" placeholder="https://..." /></div>
    `;

    FPSafe.bindCharCounter(row.querySelector(".cert-title-input"), ProfileApp.LIMITS.CERT_TITLE);
    const select = row.querySelector(".cert-cohort-select");
    if (select) {
      select.addEventListener("change", () => {
        const picked = this.cohortsCatalog[Number(select.value)];
        if (!picked) return;
        const titleEl = row.querySelector(".cert-title-input");
        const timeEl = row.querySelector(".cert-timeline-input");
        const issuerEl = row.querySelector(".cert-issuer-input");
        titleEl.value = picked.title.slice(0, ProfileApp.LIMITS.CERT_TITLE);
        if (titleEl._updateCharCounter) titleEl._updateCharCounter();
        if (picked.timeline && !timeEl.value) timeEl.value = picked.timeline.slice(0, ProfileApp.LIMITS.CERT_TIMELINE);
        if (picked.issuer && !issuerEl.value) issuerEl.value = picked.issuer.slice(0, ProfileApp.LIMITS.CERT_ISSUER);
      });
    }

    container.appendChild(row);
  }

  addSocialLinkRow(data = { type: "linkedin", label: "", url: "" }) {
    const container = document.getElementById("prof-links-container");
    if (container.children.length >= ProfileApp.LIMITS.MAX_LINKS) {
      return alert(`You can add up to ${ProfileApp.LIMITS.MAX_LINKS} social & writing links.`);
    }
    const row = document.createElement("div");
    row.className = "cms-row";
    const options = ["linkedin", "x", "medium", "substack", "github", "youtube", "custom"]
      .map((k) => `<option value="${k}"${data.type === k ? " selected" : ""}>${ProfileApp.LINK_ICONS[k].label}</option>`)
      .join("");

    row.innerHTML = `
      <button type="button" class="btn-close-row" onclick="this.parentElement.remove()" title="Delete">X</button>
      <div class="profile-form-grid">
        <div class="form-group form-group-sm"><label>Icon / Type</label><select class="sub-link-type">${options}</select></div>
        <div class="form-group form-group-sm"><label>Custom Label (Optional)</label><input type="text" class="sub-link-label" maxlength="${ProfileApp.LIMITS.LINK_LABEL}" value="${FPSafe.esc(data.label || "")}" placeholder="e.g. Portfolio"></div>
      </div>
      <div class="form-group" style="margin-bottom:0;"><label>URL</label><input type="url" class="sub-link-url" maxlength="${ProfileApp.LIMITS.LINK_URL}" value="${FPSafe.esc(data.url || "")}" placeholder="https://..."></div>
    `;
    container.appendChild(row);
  }

  addProjectRow(data = { title: "", description: "", links: [] }) {
    const container = document.getElementById("prof-projects-container");
    if (container.children.length >= ProfileApp.LIMITS.MAX_PROJECTS) {
      return alert(`You can add up to ${ProfileApp.LIMITS.MAX_PROJECTS} projects.`);
    }
    const row = document.createElement("div");
    row.className = "cms-row project-cms-row";
    row.innerHTML = `
      <button type="button" class="btn-close-row" onclick="this.parentElement.remove()" title="Delete Project">X</button>
      <div class="form-group"><label>Project Title</label><input type="text" class="proj-title-input" maxlength="${ProfileApp.LIMITS.PROJ_TITLE}" value="${FPSafe.esc(data.title || "")}" placeholder="e.g. RAG Evaluation Pipeline"></div>
      <div class="form-group"><label>Project Description</label><textarea class="proj-desc-input" rows="2" maxlength="${ProfileApp.LIMITS.PROJ_DESC}" placeholder="What you built, stack, results...">${FPSafe.esc(data.description || "")}</textarea></div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <span style="font-size:12.5px; color:var(--text-secondary);">Project Links (Optional, max ${ProfileApp.LIMITS.MAX_PROJ_LINKS})</span>
        <button type="button" class="btn btn-secondary btn-small add-proj-link-btn">+ Add Link</button>
      </div>
      <div class="proj-links-list"></div>
    `;

    FPSafe.bindCharCounter(row.querySelector(".proj-title-input"), ProfileApp.LIMITS.PROJ_TITLE);
    FPSafe.bindCharCounter(row.querySelector(".proj-desc-input"), ProfileApp.LIMITS.PROJ_DESC);

    const linksList = row.querySelector(".proj-links-list");
    const addLink = (lData = { type: "github", label: "", url: "" }) => {
      if (linksList.children.length >= ProfileApp.LIMITS.MAX_PROJ_LINKS) {
        return alert(`You can add up to ${ProfileApp.LIMITS.MAX_PROJ_LINKS} links per project.`);
      }
      const lRow = document.createElement("div");
      lRow.className = "cms-row";
      lRow.style.background = "rgba(0,0,0,0.35)";
      const opts = ["github", "youtube", "custom"]
        .map((k) => `<option value="${k}"${lData.type === k ? " selected" : ""}>${ProfileApp.LINK_ICONS[k].label}</option>`)
        .join("");
      lRow.innerHTML = `
        <button type="button" class="btn-close-row" onclick="this.parentElement.remove()" title="Delete Link">X</button>
        <div class="profile-form-grid">
          <div class="form-group form-group-sm"><label>Type</label><select class="proj-link-type">${opts}</select></div>
          <div class="form-group form-group-sm"><label>Custom Label (Optional)</label><input type="text" class="proj-link-label" maxlength="${ProfileApp.LIMITS.LINK_LABEL}" value="${FPSafe.esc(lData.label || "")}" placeholder="e.g. Demo"></div>
        </div>
        <div class="form-group" style="margin-bottom:0;"><label>URL</label><input type="url" class="proj-link-url" maxlength="${ProfileApp.LIMITS.LINK_URL}" value="${FPSafe.esc(lData.url || "")}" placeholder="https://..."></div>
      `;
      linksList.appendChild(lRow);
    };

    row.querySelector(".add-proj-link-btn").addEventListener("click", () => addLink());
    (data.links || []).forEach((l) => addLink(l));
    container.appendChild(row);
  }

  async saveProfile() {
    const user = window.authManager?.auth?.currentUser;
    if (!user) return;

    const oldUsername = window.authManager?.userProfile?.username || this.targetUsername;
    const section = this.editingSection || "bio";
    const L = ProfileApp.LIMITS;
    const base = { ...(this.profileData || {}) };
    const updates = {};
    let newUsername = oldUsername;
    let newFullName = base.fullName || oldUsername;

    if (section === "bio") {
      newUsername = document.getElementById("prof-username").value.trim();
      const rawFullName = document.getElementById("prof-fullname").value.replace(/\s+/g, " ").trim();
      newFullName = rawFullName || newUsername || oldUsername;

      if (newUsername !== oldUsername) {
        const formatErr = this._validateUsernameFormat(newUsername);
        if (formatErr) return alert(formatErr);
        const snap = await this.database.ref(`usernames/${newUsername}`).once("value");
        if (snap.exists() && snap.val() !== user.uid) {
          return alert("That username is already taken. Please choose another.");
        }
      }

      const city = document.getElementById("prof-city").value.trim();
      const country = document.getElementById("prof-country").value.trim();
      const description = document.getElementById("prof-desc").value.trim();
      const website = document.getElementById("prof-website").value.trim();

      if (newFullName.length < 1 || newFullName.length > L.FULL_NAME) {
        return alert(`Full Name must be between 1 and ${L.FULL_NAME} characters.`);
      }
      if (description.length > L.DESCRIPTION) {
        return alert(`Description / Bio must be ${L.DESCRIPTION} characters or fewer.`);
      }
      if (website && (website.length > L.WEBSITE || !FPSafe.isHttpUrl(website))) {
        return alert(`Website must be a valid http(s) URL (max ${L.WEBSITE} characters).`);
      }
      if (city.length > L.CITY) return alert(`City must be ${L.CITY} characters or fewer.`);
      if (country.length > L.COUNTRY) return alert(`Country must be ${L.COUNTRY} characters or fewer.`);

      base.fullName = newFullName;
      base.description = description;
      base.website = website;
      base.experience = document.getElementById("prof-experience").value;
      base.background = document.getElementById("prof-background").value;
      base.city = city;
      base.country = country;

      updates[`profiles/${user.uid}/fullName`] = base.fullName;
      updates[`profiles/${user.uid}/description`] = base.description;
      updates[`profiles/${user.uid}/website`] = base.website;
      updates[`profiles/${user.uid}/experience`] = base.experience;
      updates[`profiles/${user.uid}/background`] = base.background;
      updates[`profiles/${user.uid}/city`] = base.city;
      updates[`profiles/${user.uid}/country`] = base.country;

      if (newUsername && newUsername !== oldUsername) {
        if (oldUsername) updates[`usernames/${oldUsername}`] = null;
        updates[`usernames/${newUsername}`] = user.uid;
        updates[`users/${user.uid}/username`] = newUsername;
      }
      if (city && !this.cities.some((c) => c.toLowerCase() === city.toLowerCase())) {
        const ck = city.toLowerCase().replace(/[^a-z0-9]+/g, "_");
        if (/^[a-z0-9_]{1,80}$/.test(ck)) {
          updates[`profile_locations/cities/${ck}`] = city;
          this._mergeList(this.cities, [city]);
        }
      }
      if (country && !this.countries.some((c) => c.toLowerCase() === country.toLowerCase())) {
        const cok = country.toLowerCase().replace(/[^a-z0-9]+/g, "_");
        if (/^[a-z0-9_]{1,80}$/.test(cok)) {
          updates[`profile_locations/countries/${cok}`] = country;
          this._mergeList(this.countries, [country]);
        }
      }
    } else if (section === "links") {
      const links = Array.from(document.getElementById("prof-links-container").children)
        .map((row) => ({
          type: row.querySelector(".sub-link-type").value,
          label: row.querySelector(".sub-link-label").value.trim(),
          url: row.querySelector(".sub-link-url").value.trim()
        }))
        .filter((l) => l.url);

      if (links.length > L.MAX_LINKS) return alert(`Max ${L.MAX_LINKS} social links allowed.`);
      for (const l of links) {
        if (l.label.length > L.LINK_LABEL) return alert(`Link label must be ${L.LINK_LABEL} characters or fewer.`);
        if (l.url.length > L.LINK_URL || !FPSafe.isHttpUrl(l.url)) {
          return alert(`Each link URL must start with http:// or https:// (max ${L.LINK_URL} characters).`);
        }
      }
      base.links = links;
      updates[`profiles/${user.uid}/links`] = links.length ? links : null;
    } else if (section === "certificates") {
      const certificates = Array.from(document.getElementById("prof-certs-container").children)
        .map((row) => ({
          title: row.querySelector(".cert-title-input").value.trim(),
          timeline: row.querySelector(".cert-timeline-input").value.trim(),
          issuer: row.querySelector(".cert-issuer-input").value.trim(),
          url: row.querySelector(".cert-url-input").value.trim()
        }))
        .filter((c) => c.title || c.timeline || c.issuer || c.url);

      if (certificates.length > L.MAX_CERTS) return alert(`Max ${L.MAX_CERTS} certificates allowed.`);
      for (const c of certificates) {
        if (!c.title || c.title.length > L.CERT_TITLE) {
          return alert(`Each certificate must have a title (1–${L.CERT_TITLE} characters).`);
        }
        if (c.timeline.length > L.CERT_TIMELINE) {
          return alert(`Certificate timeline must be ${L.CERT_TIMELINE} characters or fewer.`);
        }
        if (c.issuer.length > L.CERT_ISSUER) {
          return alert(`Certificate issuer must be ${L.CERT_ISSUER} characters or fewer.`);
        }
        if (c.url && (c.url.length > L.CERT_URL || !FPSafe.isHttpUrl(c.url))) {
          return alert(`Certificate URL must start with http:// or https:// (max ${L.CERT_URL} characters).`);
        }
      }
      base.certificates = certificates;
      updates[`profiles/${user.uid}/certificates`] = certificates.length ? certificates : null;
    } else if (section === "projects") {
      const projects = Array.from(document.getElementById("prof-projects-container").children)
        .map((row) => ({
          title: row.querySelector(".proj-title-input").value.trim(),
          description: row.querySelector(".proj-desc-input").value.trim(),
          links: Array.from(row.querySelector(".proj-links-list").children)
            .map((lr) => ({
              type: lr.querySelector(".proj-link-type").value,
              label: lr.querySelector(".proj-link-label").value.trim(),
              url: lr.querySelector(".proj-link-url").value.trim()
            }))
            .filter((l) => l.url)
        }))
        .filter((pr) => pr.title || pr.description || pr.links.length > 0);

      if (projects.length > L.MAX_PROJECTS) return alert(`Max ${L.MAX_PROJECTS} projects allowed.`);
      for (const pr of projects) {
        if (pr.title.length > L.PROJ_TITLE) return alert(`Project title must be ${L.PROJ_TITLE} characters or fewer.`);
        if (pr.description.length > L.PROJ_DESC) return alert(`Project description must be ${L.PROJ_DESC} characters or fewer.`);
        if (pr.links.length > L.MAX_PROJ_LINKS) return alert(`Max ${L.MAX_PROJ_LINKS} links per project allowed.`);
        for (const pl of pr.links) {
          if (pl.label.length > L.LINK_LABEL) return alert(`Project link label must be ${L.LINK_LABEL} characters or fewer.`);
          if (pl.url.length > L.LINK_URL || !FPSafe.isHttpUrl(pl.url)) {
            return alert(`Each project link URL must start with http:// or https:// (max ${L.LINK_URL} characters).`);
          }
        }
      }
      base.projects = projects;
      updates[`profiles/${user.uid}/projects`] = projects.length ? projects : null;
    }

    try {
      await this.database.ref().update(updates);
      if (section === "bio") {
        if (window.authManager?.userProfile) {
          window.authManager.userProfile.fullName = newFullName || "";
        }
        if (newUsername && newUsername !== oldUsername) {
          await user.updateProfile({ displayName: newUsername });
          if (window.authManager?.userProfile) window.authManager.userProfile.username = newUsername;
          if (oldUsername) delete this.usernamesMap[oldUsername];
          this.usernamesMap[newUsername] = user.uid;
          this.targetUsername = newUsername;
        }
        const authLink = document.querySelector("#auth-status a");
        if (authLink) authLink.textContent = newFullName || this.targetUsername || "User";
      }
      this.allProfiles[user.uid] = base;
      this.profileData = base;
      this.toggleEdit(false);
      this.renderView();
      alert("Saved!");
    } catch (e) {
      alert("Error saving profile: " + e.message);
    }
  }
}

bootstrapApp(ProfileApp, (app) => {
  window.profileApp = app;
});
