class FavouritesPageApp {
  static CATEGORIES = [
    { id: "all", label: "All Favourites" },
    { id: "workshops", label: "Live Workshops" },
    { id: "cohorts", label: "Cohorts" },
    { id: "courses", label: "Course Series" },
    { id: "resources", label: "Resources" },
    { id: "code_workspace", label: "Code Workspace" },
    { id: "instructors", label: "Instructors" },
    { id: "teams", label: "Teams" }
  ];

  constructor(database) {
    this.database = database;
    this.activeCategory = "all";
    this.userFavs = {};   // node -> { itemId: true }
    this.configs = {};    // node -> { key: data }
    this.sidebarEl = document.getElementById("fav-sidebar");
    this.listEl = document.getElementById("fav-items-list");
    this.layoutEl = document.getElementById("fav-layout");
    this.gateEl = document.getElementById("fav-gate");
    this.statusEl = document.getElementById("fav-status");
  }

  init() {
    document.addEventListener("auth-resolved", () => {
      this.load();
    });
  }

  async load() {
    const user = window.authManager?.auth?.currentUser;
    const authProfile = window.authManager?.userProfile;
    if (this.statusEl) this.statusEl.style.display = "none";

    if (!user || !authProfile) {
      this.layoutEl.style.display = "none";
      this.gateEl.innerHTML = window.authManager.generateRestrictedHTML("Your Favourites", "login");
      return;
    }

    this.gateEl.innerHTML = "";
    const nodes = FavouritesPageApp.CATEGORIES.filter((c) => c.id !== "all").map((c) => c.id);

    try {
      const snaps = await Promise.all(
        nodes.flatMap((n) => [
          this.database.ref(`favourites/${n}/${user.uid}`).once("value"),
          this.database.ref(`configs/${n}`).once("value")
        ])
      );

      nodes.forEach((n, idx) => {
        const favSnap = snaps[idx * 2];
        const cfgSnap = snaps[idx * 2 + 1];
        this.userFavs[n] = favSnap.exists() ? favSnap.val() : {};
        this.configs[n] = cfgSnap.exists() ? cfgSnap.val() : {};
        Favourites.attach(n);
      });

      this.layoutEl.style.display = "grid";
      this.render();
    } catch (e) {
      this.gateEl.innerHTML = `<p class="error-text">Unable to load favourites: ${FPSafe.esc(e.message)}</p>`;
    }
  }

  _resolveItems(node) {
    const favMap = this.userFavs[node] || {};
    const cfg = this.configs[node] || {};
    const results = [];

    Object.keys(favMap).forEach((itemId) => {
      if (!favMap[itemId]) return;

      if (node === "resources" || node === "courses" || node === "code_workspace") {
        const parts = itemId.split("_");
        const idx = parts.pop();
        const groupKey = parts.join("_");
        const group = cfg[groupKey];
        const res = group?.resources?.[Number(idx)];
        if (!group || !res) return;

        const typeParam = node === "courses" ? "?type=courses" : node === "code_workspace" ? "?type=workspace" : "";
        const title = res.title && res.desc ? `${res.title}: ${res.desc}` : (res.desc || res.title || res.link || "Resource");
        const safeUrl = FPSafe.url(res.link) || `resources.html${typeParam}`;
        results.push({
          node,
          id: itemId,
          title,
          subtitle: group.title || "",
          href: safeUrl,
          external: Boolean(FPSafe.url(res.link)),
          ts: window.Favourites ? window.Favourites.timestamp(node, itemId) : 0
        });
      } else if (node === "workshops" || node === "cohorts") {
        const item = cfg[itemId];
        if (!item) return;
        const label = item.slug || FPSafe.slugify(item.title) || itemId;
        results.push({
          node,
          id: itemId,
          title: item.title || "Untitled",
          subtitle: [item.instructor, item.time || item.timeline].filter(Boolean).join(" · "),
          href: `classroom.html?type=${node}&label=${encodeURIComponent(label)}`,
          external: false,
          ts: window.Favourites ? window.Favourites.timestamp(node, itemId) : 0
        });
      } else if (node === "instructors" || node === "teams") {
        const item = cfg[itemId];
        if (!item) return;
        results.push({
          node,
          id: itemId,
          title: item.name || "Untitled",
          subtitle: item.team ? `Team: ${item.team}` : (item.description || "").slice(0, 90),
          href: `instructors.html?tab=${node}&name=${encodeURIComponent(item.name || "")}`,
          external: false,
          ts: window.Favourites ? window.Favourites.timestamp(node, itemId) : 0
        });
      }
    });

    return results;
  }

  render() {
    const allByNode = {};
    let totalCount = 0;

    FavouritesPageApp.CATEGORIES.forEach((cat) => {
      if (cat.id === "all") return;
      const items = this._resolveItems(cat.id);
      allByNode[cat.id] = items;
      totalCount += items.length;
    });

    this.sidebarEl.innerHTML = FavouritesPageApp.CATEGORIES.map((cat) => {
      const count = cat.id === "all" ? totalCount : (allByNode[cat.id]?.length || 0);
      const active = this.activeCategory === cat.id ? " active" : "";
      return `
        <button type="button" class="fav-side-btn${active}" data-fav-cat="${cat.id}">
          <span>${cat.label}</span>
          <span class="fav-side-count">${count}</span>
        </button>
      `;
    }).join("");

    this.sidebarEl.querySelectorAll(".fav-side-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeCategory = btn.dataset.favCat;
        this.render();
      });
    });

    const catLabels = Object.fromEntries(FavouritesPageApp.CATEGORIES.map((c) => [c.id, c.label]));
    const itemsToShow = (
      this.activeCategory === "all"
        ? Object.values(allByNode).flat()
        : (allByNode[this.activeCategory] || [])
    ).sort((a, b) => {
      if ((b.ts || 0) !== (a.ts || 0)) return (b.ts || 0) - (a.ts || 0);
      const na = parseInt(a.id, 10);
      const nb = parseInt(b.id, 10);
      if (!Number.isNaN(na) && !Number.isNaN(nb) && nb !== na) return nb - na;
      return String(a.title || "").localeCompare(String(b.title || ""));
    });

    if (itemsToShow.length === 0) {
      this.listEl.innerHTML = `<div class="glass-card fav-empty">No favourites in ${FPSafe.esc(catLabels[this.activeCategory] || "this category")} yet.</div>`;
      return;
    }

    this.listEl.innerHTML = itemsToShow
      .map((item) => {
        const extAttrs = item.external ? ` target="_blank" rel="noopener noreferrer"` : "";
        return `
          <div class="fav-item-card">
            <div class="fav-item-info">
              <span class="fav-item-cat">${FPSafe.esc(catLabels[item.node] || item.node)}</span>
              <a href="${FPSafe.esc(item.href)}"${extAttrs} class="fav-item-title">${FPSafe.esc(item.title)}</a>
              ${item.subtitle ? `<span class="fav-item-sub">${FPSafe.esc(item.subtitle)}</span>` : ""}
            </div>
            ${Favourites.button(item.node, item.id, { compact: true })}
          </div>
        `;
      })
      .join("");
  }
}

bootstrapApp(FavouritesPageApp, (app) => {
  window.favouritesPageApp = app;
});
