// The cookie notice, and the Google Analytics tag it asks about. Every page on the site loads this one file.
// Nothing comes from Google and no cookie is set until the visitor presses Accept. Their answer stays in their own
// browser, and "Cookies" in the footer asks them again.
(function () {
  var KEY = "analytics-cookies"; // "yes" or "no", in the browser's local storage
  var answer = null, loaded = false, notice = null;

  function read() {
    try { answer = localStorage.getItem(KEY) || answer; } catch (e) { /* storage is off: keep this page's answer */ }
  }

  function save(value) {
    answer = value;
    try { localStorage.setItem(KEY, value); } catch (e) { /* storage is off: the next page asks again */ }
  }

  // the Google Analytics tag, allowed to count visits and nothing to do with ads
  function loadAnalytics() {
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied"
    });
    window.gtag("consent", "update", { analytics_storage: "granted" });
    window.gtag("js", new Date());
    var tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtm.js?id=GTM-T42SGXFJ";
    document.head.appendChild(tag);
  }

  // Analytics' cookies are _ga and _ga_<property>, set on the widest domain the browser allows
  function clearCookies() {
    var host = location.hostname.split(".");
    document.cookie.split("; ").forEach(function (cookie) {
      var name = cookie.split("=")[0];
      if (!/^_ga(_|$)/.test(name)) return;
      document.cookie = name + "=; path=/; max-age=0";
      for (var i = 0; i < host.length - 1; i++) {
        document.cookie = name + "=; path=/; max-age=0; domain=" + host.slice(i).join(".");
      }
    });
  }

  function show() {
    if (notice) return;
    notice = document.createElement("section");
    notice.className = "cookie-notice";
    notice.tabIndex = -1;
    notice.setAttribute("aria-label", "Cookies");
    notice.innerHTML =
      '<p>This site uses cookies. <a href="/privacy/">Privacy policy</a></p>' +
      '<div><button type="button" data-answer="yes">Accept</button>' +
      '<button type="button" data-answer="no">Decline</button></div>';
    notice.addEventListener("click", function (e) {
      var value = e.target.getAttribute("data-answer");
      if (value) { save(value); apply(); }
    });
    document.body.appendChild(notice);
  }

  function hide() {
    if (!notice) return;
    if (notice.contains(document.activeElement)) again.focus({ preventScroll: true });
    notice.remove();
    notice = null;
  }

  // do what the answer says, or ask when there isn't one
  function apply() {
    read();
    if (answer === "yes") {
      if (!loaded) loadAnalytics();
    } else if (loaded) {
      location.reload(); // a yes became a no: start the page again without the tag, which clears its cookies
      return;
    } else {
      clearCookies();
    }
    if (answer) hide(); else show();
  }

  var style = document.createElement("style");
  style.textContent =
    // a link reached with the Tab key stops clear of the notice. The room goes on the link, never on the page as
    // scroll-padding: that makes selecting text near the bottom of the window scroll the page.
    "html:has(.cookie-notice) :focus-visible:not(.cookie-notice, .cookie-notice *) { scroll-margin-bottom: 12rem; }" +
    // 1.5rem up, because Chrome scrolls the page while a selection is dragged within 20 px of the window's edge
    ".cookie-notice { position: sticky; bottom: 1.5rem; z-index: 10; box-sizing: border-box; width: calc(100% - 2rem);" +
    " max-width: 44rem; margin: 1rem auto 1.5rem; padding: 1rem 1.25rem; display: flex; flex-wrap: wrap;" +
    " align-items: center; gap: .75rem 1.25rem; border: 2px solid var(--ink); border-radius: 1rem;" +
    " background: var(--page); color: var(--ink); font: .95rem/1.5 var(--text); }" +
    ".cookie-notice p { flex: 1 1 20rem; margin: 0; }" +
    ".cookie-notice div { display: flex; gap: .6rem; }" +
    ".cookie-notice button { font: inherit; font-weight: 650; padding: .5rem 1.2rem; border: 0; border-radius: 999px;" +
    " background: var(--ink); color: var(--page); cursor: pointer; }" +
    ".cookie-again { font: inherit; padding: 0; border: 0; background: none; cursor: pointer; }" +
    ".cookie-notice a { color: inherit; white-space: nowrap; }" +
    ".cookie-again { color: var(--link, inherit); }" + // as each page's own links
    ".cookie-notice a, .cookie-again { text-decoration: underline;" +
    " text-decoration-color: var(--accent); text-underline-offset: .18em; }" +
    ".cookie-notice:focus-visible, .cookie-notice :focus-visible, .cookie-again:focus-visible {" +
    " outline: 2px solid var(--accent); outline-offset: 2px; }";
  document.head.appendChild(style);

  var again = document.createElement("button");
  again.type = "button";
  again.className = "cookie-again";
  again.textContent = "Cookies";
  again.addEventListener("click", function () { show(); notice.focus(); });
  document.querySelector("footer").append(" · ", again);

  apply();
  // the Back button can bring this page back as it was before the visitor answered on another one
  window.addEventListener("pageshow", function (e) { if (e.persisted) apply(); });
})();
