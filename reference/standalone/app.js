// CENTOP ACADEMY — shared vanilla JS for every standalone page.
// Replaces the React state in src/components/academy-ui.tsx (SiteHeader / SiteFooter)
// and the "sonner" toasts (src/components/ui/sonner.tsx).
(function () {
  var MENU =
    '<svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16"/><path d="M4 18h16"/><path d="M4 6h16"/></svg>';
  var CLOSE =
    '<svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

  // SiteHeader: mobile menu toggle (.desktop-nav gets .mobile-nav-open under 760px)
  var nav = document.querySelector(".desktop-nav");
  var btn = document.querySelector(".mobile-menu-button");
  if (nav && btn) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("mobile-nav-open");
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      btn.setAttribute("aria-expanded", String(open));
      btn.innerHTML = open ? CLOSE : MENU;
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("mobile-nav-open");
        btn.innerHTML = MENU;
      });
    });
  }

  // Toasts (stand-in for sonner). Exposed for pages.js.
  function toast(title, description) {
    var t = document.createElement("div");
    t.setAttribute("role", "status");
    t.style.cssText =
      "position:fixed;right:20px;bottom:20px;z-index:60;max-width:340px;padding:14px 16px;" +
      "border:1px solid var(--border);border-radius:8px;background:var(--popover);color:var(--popover-foreground);" +
      "box-shadow:0 8px 24px rgb(0 0 0 / .12);font-size:13px;line-height:1.5;transition:opacity .3s";
    var s = document.createElement("strong");
    s.style.cssText = "display:block;font-weight:600";
    s.textContent = title;
    t.appendChild(s);
    if (description) {
      var d = document.createElement("span");
      d.style.color = "var(--muted-foreground)";
      d.textContent = description;
      t.appendChild(d);
    }
    document.body.appendChild(t);
    setTimeout(function () {
      t.style.opacity = "0";
    }, 3200);
    setTimeout(function () {
      t.remove();
    }, 3600);
  }
  window.centopToast = toast;

  // SiteFooter: newsletter form
  var form = document.querySelector(".footer-newsletter form");
  if (form)
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      toast("Sample preview only", "Newsletter signup is not connected.");
      form.reset();
    });
})();
