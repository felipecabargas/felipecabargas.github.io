/* Google Analytics 4 with consent.
 *
 * In the EU/EEA, the UK and Switzerland (guessed from the visitor's time zone),
 * nothing loads until the visitor clicks Accept. Everywhere else GA loads straight
 * away, analytics only: no ad storage, no ad personalisation. The choice is kept in
 * localStorage and can be changed from the "Cookie settings" link in the footer.
 *
 * Set data-ga on the script tag: <script src="/js/analytics.js" data-ga="G-XXXX" defer></script>
 * Optional: data-privacy="/privacy" for the policy link.
 */
(function () {
  var me = document.currentScript;
  var ID = me && me.getAttribute("data-ga");
  var PRIVACY = (me && me.getAttribute("data-privacy")) || "/privacy";
  if (!ID) return;
  var KEY = "consent-analytics";

  function needsConsent() {
    var tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    if (!tz) return true; // can't tell: ask
    return /^Europe\//.test(tz) ||
      /^(Atlantic\/(Canary|Madeira|Azores|Reykjavik|Faroe)|Arctic\/Longyearbyen|Asia\/(Nicosia|Famagusta)|Africa\/Ceuta)$/.test(tz);
  }
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied" });
    gtag("js", new Date());
    gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ID);
    document.head.appendChild(s);
  }
  function forget() {
    // drop GA cookies on this site after a decline
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (/^_ga/.test(name)) {
        var host = location.hostname, parts = host.split(".");
        var domains = ["", host, "." + host, "." + parts.slice(-2).join(".")];
        domains.forEach(function (d) {
          document.cookie = name + "=; Max-Age=0; path=/" + (d ? "; domain=" + d : "");
        });
      }
    });
  }

  function es() { return (document.documentElement.lang || "").slice(0, 2) === "es"; }
  var bar;
  function banner() {
    if (bar) { bar.hidden = false; return; }
    bar = document.createElement("div");
    bar.className = "consent-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", es() ? "Cookies" : "Cookies");
    bar.innerHTML =
      '<p>' + (es()
        ? 'Uso Google Analytics para contar visitas. Solo se activa si aceptas. <a href="' + PRIVACY + '?lang=es">Privacidad</a>'
        : 'I use Google Analytics to count visits. It only runs if you accept. <a href="' + PRIVACY + '">Privacy</a>') +
      '</p><div class="consent-actions">' +
      '<button type="button" data-consent="denied">' + (es() ? "Rechazar" : "Decline") + '</button>' +
      '<button type="button" data-consent="granted" class="primary">' + (es() ? "Aceptar" : "Accept") + '</button></div>';
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("[data-consent]");
      if (!b) return;
      var v = b.getAttribute("data-consent");
      save(v);
      bar.hidden = true;
      if (v === "granted") load(); else { forget(); if (loaded) location.reload(); }
    });
    document.body.appendChild(bar);
  }

  // footer link: <a href="#" data-consent-settings>Cookie settings</a>
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-consent-settings]");
    if (!a) return;
    e.preventDefault();
    banner();
  });

  var choice = saved();
  if (choice === "granted") load();
  else if (choice === "denied") { /* respect it */ }
  else if (needsConsent()) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", banner);
    else banner();
  } else load();
})();
