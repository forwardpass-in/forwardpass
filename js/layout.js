/**
 * Single source of truth for the ForwardPass navigation bar and footer.
 * Renders into #app-navbar and #app-footer placeholders on every page.
 */
class LayoutShell {
  static NAV_ITEMS = [
    { id: "roadmap", label: "Roadmap", href: "index.html" },
    { id: "workshops", label: "Live Workshops", href: "workshops.html", live: true },
    { id: "cohorts", label: "Cohorts", href: "cohorts.html" },
    { id: "courses", label: "Course Series", href: "resources.html?type=courses" },
    { id: "quizzes", label: "Practice Quizzes", href: "quizzes.html" },
    { id: "standard", label: "Study Resources", href: "resources.html" },
    { id: "workspace", label: "Code Workspace", href: "resources.html?type=workspace" }
  ];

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
  }

  detectActiveKey() {
    if (document.body.dataset.navActive) {
      return document.body.dataset.navActive;
    }
    const path = window.location.pathname.split("/").pop() || "index.html";
    if (path === "index.html" || path === "") return "roadmap";
    if (path === "quizzes.html" || path === "quiz.html") return "quizzes";
    if (path === "workshops.html") return "workshops";
    if (path === "cohorts.html") return "cohorts";
    if (path === "resources.html") {
      const type = new URLSearchParams(window.location.search).get("type") || "standard";
      return type;
    }
    return "standard";
  }

  renderNavbar() {
    const mount = document.getElementById("app-navbar");
    if (!mount) return;

    const activeKey = this.detectActiveKey();
    const linksHTML = LayoutShell.NAV_ITEMS.map((item) => {
      const isActive = item.id === activeKey ? " active" : "";
      const liveDot = item.live ? `<span class="live-dot"></span>` : "";
      return `<a href="${item.href}" class="nav-item${isActive}" data-nav-id="${item.id}">${liveDot}${item.label}</a>`;
    }).join("");

    mount.innerHTML = `
      <header class="navbar">
        <div class="navbar-inner">
          <a href="index.html" class="brand-link">
            <img src="docs/images/fp_logo.png" alt="ForwardPass Logo" class="brand-logo" />
            <span class="brand-name">Forward<span>Pass</span></span>
          </a>
          <nav class="nav-links" id="primary-nav">${linksHTML}</nav>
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
