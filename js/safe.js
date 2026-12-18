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
  window.FPSafe = { esc, url, multiline: (s) => esc(s).replace(/\r?\n/g, "<br>") };
})();
