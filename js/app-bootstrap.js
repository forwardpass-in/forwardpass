/**
 * Utility to generate the next highest numerical key for Firebase records.
 */
function generateNewDatabaseKey(dataset) {
    const existingKeys = Object.keys(dataset).filter(k => k !== 'null').map(Number);
    return existingKeys.length > 0 ? String(Math.max(...existingKeys) + 1) : "1";
}

/**
 * Shared helper to trigger a client-side HTML file download.
 */
function downloadHtmlFile(filename, htmlString) {
    const blob = new Blob([htmlString], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/**
 * Boots the shared LayoutShell, AuthManager, and the given page-controller class
 * once the DOM is ready.
 *
 * @param {new (database: firebase.database.Database) => {init: () => void}} AppClass
 * @param {(app: object) => void} [onReady]
 */
function bootstrapApp(AppClass, onReady) {
  document.addEventListener("DOMContentLoaded", () => {
    if (window.LayoutShell) {
      new window.LayoutShell().init();
    }

    // Force-clear browser autofill on search inputs (unless pre-populated from URL ?q=)
    document.querySelectorAll('.search-input').forEach((input) => {
      if (input.dataset.fromUrl === 'true') return;
      input.value = '';
      [80, 250, 600].forEach((delay) => {
        setTimeout(() => {
          if (input.dataset.fromUrl !== 'true' && document.activeElement !== input && input.value !== '') {
            input.value = '';
          }
        }, delay);
      });
    });

    // Initialize Auth globally after LayoutShell renders #auth-status / #auth-actions
    window.authManager = new AuthManager(firebase.database());

    const app = new AppClass(firebase.database());
    app.init();
    if (onReady) {
      onReady(app);
    }
  });
}
