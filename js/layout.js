/**
 * Single source of truth for the ForwardPass navigation bar and footer.
 * Renders into #app-navbar and #app-footer placeholders on every page.
 */
class LayoutShell {
  static LEARN_ITEMS = [
    { id: "roadmap", label: "Learning Path", href: "learning-path.html" },
    { id: "courses", label: "Course Series", href: "resources.html?type=courses" },
    { id: "standard", label: "Resources", href: "resources.html" },
    { id: "quizzes", label: "Quizzes", href: "quizzes.html" },
    { id: "workspace", label: "Code Workspace", href: "resources.html?type=workspace" },
    { id: "instructors", label: "Instructors & Teams", href: "instructors.html" }
  ];

  static DEFAULT_DISCORD_URL = "https://discord.gg/fMsJHSfTtN";

  static DISCORD_SVG = `<svg class="nav-discord-icon" width="15" height="15" viewBox="0 0 127.14 96.36" fill="currentColor" aria-hidden="true"><path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a67.55,67.55,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.31,60,73.31,53s5-12.74,11.43-12.74S96.1,46,96,53,91.08,65.69,84.69,65.69Z"/></svg>`;

  static FAV_SVG = `<svg class="nav-fav-icon" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;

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
    this._bindDropdown();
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
    if (path === "instructors.html") return "instructors";
    if (path === "favourites.html") return "favourites";
    if (path === "requests.html") return "requests";
    if (path === "review.html") return "review";
    if (path === "profile.html") return "profile";
    if (path === "resources.html") {
      return new URLSearchParams(window.location.search).get("type") || "standard";
    }
    return "standard";
  }

  renderNavbar() {
    const mount = document.getElementById("app-navbar");
    if (!mount) return;

    const activeKey = this.detectActiveKey();
    const isLearnActive = LayoutShell.LEARN_ITEMS.some((i) => i.id === activeKey);

    const learnItemsHTML = LayoutShell.LEARN_ITEMS.map((item) => {
      const active = item.id === activeKey ? " active" : "";
      return `<a href="${item.href}" class="nav-dropdown-item${active}" data-nav-id="${item.id}">${item.label}</a>`;
    }).join("");

    mount.innerHTML = `
      <header class="navbar">
        <div class="navbar-inner">
          <a href="index.html" class="brand-link">
            <img src="docs/images/fp_logo.png" alt="ForwardPass Logo" class="brand-logo" />
            <span class="brand-name">Forward<span>Pass</span></span>
          </a>

          <nav class="nav-links" id="primary-nav">
            <a href="workshops.html" class="nav-item${activeKey === "workshops" ? " active" : ""}" data-nav-id="workshops"><span class="live-dot"></span>Live Workshops</a>
            <a href="cohorts.html" class="nav-item${activeKey === "cohorts" ? " active" : ""}" data-nav-id="cohorts">Cohorts</a>

            <div class="nav-dropdown" id="nav-learn-dropdown">
              <button type="button" class="nav-item nav-dropdown-trigger${isLearnActive ? " active" : ""}" id="nav-learn-btn" aria-expanded="false" aria-haspopup="true">
                Learn
                <svg class="nav-caret" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>
              <div class="nav-dropdown-menu" role="menu">
                ${learnItemsHTML}
              </div>
            </div>

            <a href="${LayoutShell.DEFAULT_DISCORD_URL}" target="_blank" rel="noopener" class="nav-item nav-community" id="nav-community-link">
              ${LayoutShell.DISCORD_SVG}
              <span>Community</span>
            </a>

            <a href="favourites.html" class="nav-item nav-fav${activeKey === "favourites" ? " active" : ""}" data-nav-id="favourites">
              ${LayoutShell.FAV_SVG}
              <span>Favourites</span>
            </a>

            <a href="requests.html" class="nav-item auth-only-nav${activeKey === "requests" ? " active" : ""}" data-nav-id="requests">Pending Requests</a>
            <a href="review.html" class="nav-item admin-only${activeKey === "review" ? " active" : ""}" data-nav-id="review">Review</a>

            <a href="profile.html" class="nav-item${activeKey === "profile" ? " active" : ""}" data-nav-id="profile">Profile</a>
          </nav>

          <div class="nav-right">
            <div class="auth-area">
              <div class="auth-info" id="auth-status"></div>
              <div id="auth-actions"></div>
            </div>
            <button class="nav-toggle" aria-label="Toggle navigation" onclick="document.getElementById('primary-nav').classList.toggle('open')">
              <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>
      </header>
    `;
  }

  _bindDropdown() {
    const dropdown = document.getElementById("nav-learn-dropdown");
    const btn = document.getElementById("nav-learn-btn");
    if (!dropdown || !btn) return;

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = dropdown.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });

    document.addEventListener("click", (e) => {
      if (!dropdown.contains(e.target)) {
        dropdown.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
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
