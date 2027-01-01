/**
 * Single source of truth for the ForwardPass persistent left sidebar and footer.
 * Renders into #app-navbar and #app-footer placeholders on every page.
 */
class LayoutShell {
  static DEFAULT_DISCORD_URL = "https://discord.gg/fMsJHSfTtN";

  static ICONS = {
    favourites: `<svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
    workshops: `<svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>`,
    cohorts: `<svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
    instructors: `<svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    roadmap: `<svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
    resources: `<svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    courses: `<svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>`,
    quizzes: `<svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
    workspace: `<svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    discord: `<svg class="sidebar-icon" viewBox="0 0 127.14 96.36" fill="currentColor" aria-hidden="true"><path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a67.55,67.55,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.31,60,73.31,53s5-12.74,11.43-12.74S96.1,46,96,53,91.08,65.69,84.69,65.69Z"/></svg>`,
    requests: `<svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    review: `<svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
    profile: `<svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    settings: `<svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`
  };

  static FOOTER_TEXT = "© ForwardPass : Reinforced Learning. Distilled Intelligence. Forward Deployed.";

  static SOCIAL_LINKS = [
    {
      label: "ForwardPass on LinkedIn",
      title: "LinkedIn",
      href: "https://www.linkedin.com/company/forwardpasshq",
      external: true,
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>`
    },
    {
      label: "ForwardPass on X",
      title: "X",
      href: "https://x.com/forwardpasshq",
      external: true,
      svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`
    },
    {
      label: "Email ForwardPass",
      title: "forwardpass.in@gmail.com",
      href: "mailto:forwardpass.in@gmail.com",
      external: false,
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>`
    }
  ];

  init() {
    this.renderNavbar();
    this.renderFooter();
    this._bindSidebarDrawer();
    this._syncCommunityUrl();
  }

  detectActiveKey() {
    if (document.body.dataset.navActive) {
      return document.body.dataset.navActive;
    }
    const path = window.location.pathname.split("/").pop() || "index.html";
    if (path === "learning-path.html" || path === "index.html" || path === "") return "roadmap";
    if (path === "quizzes.html" || path === "quiz.html") return "quizzes";
    if (path === "workshops.html") return "workshops";
    if (path === "cohorts.html") return "cohorts";
    if (path === "classroom.html") {
      return new URLSearchParams(window.location.search).get("type") === "cohorts" ? "cohorts" : "workshops";
    }
    if (path === "instructors.html") return "instructors";
    if (path === "favourites.html") return "favourites";
    if (path === "requests.html") return "requests";
    if (path === "review.html") return "review";
    if (path === "profile.html") return "profile";
    if (path === "settings.html") return "settings";
    if (path === "resources.html") {
      return new URLSearchParams(window.location.search).get("type") || "standard";
    }
    return "standard";
  }

  _navLink({ id, href, label, icon, extraClass = "", liveDot = false, external = false }) {
    const activeKey = this.detectActiveKey();
    const activeClass = id && activeKey === id ? " active" : "";
    const attrs = external ? ` target="_blank" rel="noopener"` : "";
    const dot = liveDot ? `<span class="live-dot"></span>` : "";
    return `<a href="${href}" class="sidebar-link${activeClass} ${extraClass}"${id ? ` data-nav-id="${id}"` : ""}${attrs}>${icon}<span>${dot}${label}</span></a>`;
  }

  renderNavbar() {
    const mount = document.getElementById("app-navbar");
    if (!mount) return;

    mount.innerHTML = `
      <div class="mobile-topbar">
        <a href="index.html" class="brand-link">
          <img src="docs/images/fp_logo.png" alt="ForwardPass Logo" class="brand-logo" />
          <span class="brand-name">Forward<span>Pass</span></span>
        </a>
        <button type="button" class="nav-toggle" id="sidebar-toggle-btn" aria-label="Toggle sidebar">
          <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>

      <div class="sidebar-backdrop" id="sidebar-backdrop"></div>

      <aside class="sidebar" id="app-sidebar" aria-label="Primary Navigation">
        <div class="sidebar-header">
          <a href="index.html" class="brand-link">
            <img src="docs/images/fp_logo.png" alt="ForwardPass Logo" class="brand-logo" />
            <span class="brand-name">Forward<span>Pass</span></span>
          </a>
        </div>

        <nav class="sidebar-nav">
          <div class="sidebar-group" data-group="workspace">
            <button type="button" class="sidebar-group-toggle" aria-expanded="false">
              <span>Workspace</span>
              <svg class="sidebar-caret" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
            <div class="sidebar-group-items">
              ${this._navLink({ id: "favourites", href: "favourites.html", label: "My Favourites", icon: LayoutShell.ICONS.favourites })}
              ${this._navLink({ id: "workshops", href: "workshops.html", label: "Live Workshop", icon: LayoutShell.ICONS.workshops, liveDot: true })}
              ${this._navLink({ id: "cohorts", href: "cohorts.html", label: "Cohorts", icon: LayoutShell.ICONS.cohorts })}
              ${this._navLink({ id: "instructors", href: "instructors.html", label: "Instructors / Teams", icon: LayoutShell.ICONS.instructors })}
            </div>
          </div>

          <div class="sidebar-group" data-group="learn">
            <button type="button" class="sidebar-group-toggle" aria-expanded="false">
              <span>Learn and Build</span>
              <svg class="sidebar-caret" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
            <div class="sidebar-group-items">
              ${this._navLink({ id: "roadmap", href: "learning-path.html", label: "Learning Path", icon: LayoutShell.ICONS.roadmap })}
              ${this._navLink({ id: "standard", href: "resources.html", label: "Resources", icon: LayoutShell.ICONS.resources })}
              ${this._navLink({ id: "courses", href: "resources.html?type=courses", label: "Course Series", icon: LayoutShell.ICONS.courses })}
              ${this._navLink({ id: "quizzes", href: "quizzes.html", label: "Quizzes", icon: LayoutShell.ICONS.quizzes })}
              ${this._navLink({ id: "workspace", href: "resources.html?type=workspace", label: "Code Workspace", icon: LayoutShell.ICONS.workspace })}
            </div>
          </div>

          <div class="sidebar-group">
            <a href="${LayoutShell.DEFAULT_DISCORD_URL}" target="_blank" rel="noopener" class="sidebar-link nav-community" id="nav-community-link">
              ${LayoutShell.ICONS.discord}
              <span>Community</span>
            </a>
          </div>

          <div class="sidebar-group auth-only-nav" data-group="requests">
            <button type="button" class="sidebar-group-toggle" aria-expanded="false">
              <span>Requests</span>
              <svg class="sidebar-caret" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
            <div class="sidebar-group-items">
              ${this._navLink({ id: "requests", href: "requests.html", label: "Pending", icon: LayoutShell.ICONS.requests, extraClass: "auth-only-nav" })}
              ${this._navLink({ id: "review", href: "review.html", label: "Review", icon: LayoutShell.ICONS.review, extraClass: "admin-only" })}
            </div>
          </div>
        </nav>

        <div class="sidebar-account">
          <div class="sidebar-group" data-group="account">
            <button type="button" class="sidebar-group-toggle" aria-expanded="false">
              <span>Account</span>
              <svg class="sidebar-caret" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
            <div class="sidebar-group-items">
              ${this._navLink({ id: "profile", href: "profile.html", label: "My Profile", icon: LayoutShell.ICONS.profile })}
              ${this._navLink({ id: "settings", href: "settings.html", label: "Settings", icon: LayoutShell.ICONS.settings, extraClass: "admin-only" })}
            </div>
          </div>
          <div class="sidebar-user-row auth-info" id="auth-status"></div>
          <div class="sidebar-actions-row" id="auth-actions"></div>
        </div>
      </aside>
    `;
  }

  _bindSidebarDrawer() {
    const sidebar = document.getElementById("app-sidebar");
    const toggleBtn = document.getElementById("sidebar-toggle-btn");
    const backdrop = document.getElementById("sidebar-backdrop");
    if (!sidebar) return;

    const close = () => {
      sidebar.classList.remove("open");
      if (backdrop) backdrop.classList.remove("open");
    };

    toggleBtn?.addEventListener("click", () => {
      const open = sidebar.classList.toggle("open");
      if (backdrop) backdrop.classList.toggle("open", open);
    });

    backdrop?.addEventListener("click", close);
    sidebar.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", close);
    });

    const groups = Array.from(sidebar.querySelectorAll(".sidebar-group[data-group]"));
    const setGroupOpen = (targetGroup, open) => {
      targetGroup.classList.toggle("open", open);
      const btn = targetGroup.querySelector(".sidebar-group-toggle");
      if (btn) btn.setAttribute("aria-expanded", String(open));
    };

    const activeGroup = groups.find((g) => g.querySelector(".sidebar-link.active"));
    const workspaceGroup = groups.find((g) => g.dataset.group === "workspace") || groups[0];
    const hasInteracted = sessionStorage.getItem("fp_sidebar_interacted") === "1";

    let initialGroup = workspaceGroup;
    if (activeGroup && (hasInteracted || activeGroup.dataset.group !== "account")) {
      initialGroup = activeGroup;
    }

    groups.forEach((g) => setGroupOpen(g, g === initialGroup));

    groups.forEach((group) => {
      const btn = group.querySelector(".sidebar-group-toggle");
      if (btn) {
        btn.addEventListener("click", () => {
          sessionStorage.setItem("fp_sidebar_interacted", "1");
          const willOpen = !group.classList.contains("open");
          groups.forEach((g) => setGroupOpen(g, g === group ? willOpen : false));
        });
      }
      group.querySelectorAll(".sidebar-link").forEach((link) => {
        link.addEventListener("click", () => {
          sessionStorage.setItem("fp_sidebar_interacted", "1");
        });
      });
    });
  }

  async _syncCommunityUrl() {
    try {
      if (!firebase?.database) return;
      const snap = await firebase.database().ref("settings/discord_link1_join").once("value");
      const url = snap.val();
      const link = document.getElementById("nav-community-link");
      if (link && url) link.href = url;
    } catch (e) {
      /* fallback to DEFAULT_DISCORD_URL */
    }
  }

  renderFooter() {
    const mount = document.getElementById("app-footer");
    if (!mount) return;

    const socialHTML = LayoutShell.SOCIAL_LINKS.map((s) => {
      const attrs = s.external ? ` target="_blank" rel="noopener"` : "";
      return `<a href="${s.href}"${attrs} class="social-link" aria-label="${s.label}" title="${s.title}">${s.svg}</a>`;
    }).join("");

    mount.innerHTML = `
      <footer class="site-footer">
        <div class="footer-inner">
          <div class="footer-brand">
            <span>${LayoutShell.FOOTER_TEXT}</span>
          </div>
          <div class="footer-links">${socialHTML}</div>
        </div>
      </footer>
    `;
  }
}

window.LayoutShell = LayoutShell;
