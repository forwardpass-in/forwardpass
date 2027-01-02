/**
 * Output-safety helpers. Load BEFORE layout.js / auth.js / page controllers.
 *
 * Everything that comes from the database (titles, links, usernames, quiz text…)
 * is untrusted: admin accounts can be compromised and users can write their own
 * profile. Never interpolate such values into innerHTML directly.
 *
 *   FPSafe.esc(text)      -> HTML-escaped text (use for text AND attribute values)
 *   FPSafe.url(link)      -> the link if it is http(s)/mailto/same-site, otherwise "" (blocks javascript:/data:)
 *   FPSafe.multiline(txt) -> escaped text with line breaks preserved
 */
(function () {
  const MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;" };
  const esc = (s) => String(s ?? "").replace(/[&<>"'`]/g, (c) => MAP[c]);
  const url = (u) => {
    const s = String(u ?? "").trim();
    if (!s) return "";
    try {
      const p = new URL(s, location.origin).protocol; // the URL parser ignores tabs/newlines, like browsers do
      return p === "http:" || p === "https:" || p === "mailto:" ? s : "";
    } catch (e) {
      return "";
    }
  };
  const isHttpUrl = (u) => {
    const s = String(u ?? "").trim();
    if (!s) return false;
    return /^https?:\/\/.+/i.test(s);
  };
  const bindCharCounter = (inputEl, maxLen) => {
    if (!inputEl || !maxLen) return;
    inputEl.setAttribute("maxlength", String(maxLen));
    let counter = inputEl.nextElementSibling;
    if (!counter || !counter.classList.contains("char-counter")) {
      counter = document.createElement("div");
      counter.className = "char-counter";
      inputEl.insertAdjacentElement("afterend", counter);
    }
    const update = () => {
      const left = Math.max(0, maxLen - (inputEl.value || "").length);
      counter.textContent = `${left} characters left`;
      counter.classList.toggle("warn", left <= Math.ceil(maxLen * 0.1) && left > 0);
      counter.classList.toggle("limit", left === 0);
    };
    inputEl.addEventListener("input", update);
    inputEl._updateCharCounter = update;
    update();
  };
  const isValidLinkedInUrl = (u) => {
    const s = String(u ?? "").trim();
    return /^https:\/\/(www\.)?linkedin\.com\/(in|company|pub)\/[A-Za-z0-9._%-]+\/?(\?.*)?$/i.test(s);
  };
  const isValidGitHubUrl = (u) => {
    const s = String(u ?? "").trim();
    return /^https:\/\/(www\.)?github\.com\/[A-Za-z0-9-]+(\/[A-Za-z0-9._-]+)?\/?(\?.*)?$/i.test(s);
  };
  const slugify = (s) =>
    String(s ?? "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80);
  const linkifyMultiline = (s) => {
    const escaped = esc(s);
    const linked = escaped.replace(/(https?:\/\/[^\s<>"']+)/gi, (match) => {
      let clean = match;
      let trailing = "";
      while (/[.,);:!?]$/.test(clean)) {
        trailing = clean.slice(-1) + trailing;
        clean = clean.slice(0, -1);
      }
      const rawUrl = clean.replace(/&amp;/g, "&");
      const safe = url(rawUrl);
      if (!safe) return match;
      return `<a href="${esc(safe)}" target="_blank" rel="noopener noreferrer">${clean}</a>${trailing}`;
    });
    return linked.replace(/\r?\n/g, "<br>");
  };
  const EDIT_SVG = `<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`;
  const REMOVE_SVG = `<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;
  const editIconBtn = (onclickAttr, title = "Edit") =>
    `<button type="button" class="admin-icon-btn admin-only" title="${esc(title)}" aria-label="${esc(title)}" onclick="${esc(onclickAttr)}">${EDIT_SVG}</button>`;
  const removeIconBtn = (onclickAttr, title = "Remove") =>
    `<button type="button" class="admin-icon-btn admin-icon-btn-remove admin-only" title="${esc(title)}" aria-label="${esc(title)}" onclick="${esc(onclickAttr)}">${REMOVE_SVG}</button>`;
  window.FPSafe = { esc, url, isHttpUrl, isValidLinkedInUrl, isValidGitHubUrl, bindCharCounter, slugify, linkifyMultiline, editIconBtn, removeIconBtn, multiline: (s) => esc(s).replace(/\r?\n/g, "<br>") };
})();
