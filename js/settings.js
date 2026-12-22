/**
 * settings.js
 * Admin-only Portal Settings & Database Cleanup page.
 */
class SettingsApp {
  constructor(database) {
    this.database = database;
  }

  init() {
    document.addEventListener("auth-resolved", () => {
      this.loadSettings();
    });
    if (window.authManager && (window.authManager.userProfile !== null || document.body.classList.contains("logged-in-mode"))) {
      this.loadSettings();
    }
  }

  async loadSettings() {
    const statusEl = document.getElementById("settings-status");
    const gateEl = document.getElementById("settings-gate");
    const contentEl = document.getElementById("settings-content");

    const user = (window.authManager && window.authManager.auth && window.authManager.auth.currentUser) || firebase.auth().currentUser;
    const profile = window.authManager && window.authManager.userProfile;

    if (!user) {
      if (statusEl) statusEl.style.display = "none";
      if (contentEl) contentEl.style.display = "none";
      if (gateEl) {
        gateEl.innerHTML = window.authManager.generateRestrictedHTML("Portal Settings", "login");
        gateEl.style.display = "block";
      }
      return;
    }

    if (!profile || profile.role !== "admin") {
      if (statusEl) statusEl.style.display = "none";
      if (contentEl) contentEl.style.display = "none";
      if (gateEl) {
        gateEl.innerHTML = `
          <div class="glass-card" style="text-align:center; padding:36px 24px;">
            <h3 style="margin:0 0 8px 0; color:var(--text-primary);">Admin Access Required</h3>
            <p style="margin:0; color:var(--text-secondary);">Only administrators can manage portal settings and database cleanup.</p>
          </div>
        `;
        gateEl.style.display = "block";
      }
      return;
    }

    if (gateEl) {
      gateEl.innerHTML = "";
      gateEl.style.display = "none";
    }

    try {
      const settings = await window.authManager.fetchSettings();
      document.getElementById("cms-quiz-access").value = settings.QUIZ_ACCESS_LEVEL || "unrestricted";
      document.getElementById("cms-res-access").value = settings.RESOURCES_ACCESS_LEVEL || "unrestricted";
      document.getElementById("cms-discord-show").value = settings.show_discord_promo === true ? "true" : "false";
      document.getElementById("cms-discord-link1").value = settings.discord_link1_join || "https://discord.com";
      document.getElementById("cms-discord-link2").value = settings.discord_link2_channel || "https://discord.com";

      if (statusEl) statusEl.style.display = "none";
      if (contentEl) contentEl.style.display = "flex";
    } catch (e) {
      if (statusEl) {
        statusEl.style.display = "block";
        statusEl.textContent = "Failed to load settings: " + e.message;
      }
    }
  }

  async saveSettings() {
    const btn = document.getElementById("save-settings-btn");
    if (btn) btn.disabled = true;

    const quizAccess = document.getElementById("cms-quiz-access").value;
    const resAccess = document.getElementById("cms-res-access").value;
    const showDiscord = document.getElementById("cms-discord-show").value === "true";
    const link1 = document.getElementById("cms-discord-link1").value.trim();
    const link2 = document.getElementById("cms-discord-link2").value.trim();

    try {
      await this.database.ref("settings").update({
        QUIZ_ACCESS_LEVEL: quizAccess,
        RESOURCES_ACCESS_LEVEL: resAccess,
        show_discord_promo: showDiscord,
        discord_link1_join: link1,
        discord_link2_channel: link2
      });
      alert("Portal Settings updated successfully!");
    } catch (e) {
      alert("Error saving settings: " + e.message);
    } finally {
      if (btn) btn.disabled = false;
    }
  }
}

bootstrapApp(SettingsApp, (app) => {
  window.settingsApp = app;
  app.init();
});
