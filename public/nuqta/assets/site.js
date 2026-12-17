// Shared by /nuqta/ and /nuqta/privacy/: navbar + footer, language choice, dictionary rendering.
// Each page defines window.NUQTA_DICT = { ar: {...}, en: {...} } before loading this file,
// and marks elements with data-i18n (text), data-i18n-html (markup), data-i18n-alt,
// data-i18n-aria, data-src ("{lang}" is replaced).
(() => {
  const PLAY = "https://play.google.com/store/apps/details?id=com.nuqta.app";
  const RELEASES = "https://github.com/bahaayoussof/Nuqta/releases"; // temporary, until the Play listing is live
  const EMAIL = "baha2.youssef@gmail.com";
  const KEY = "nuqta-lang";
  const LANGS = ["ar", "en"];

  const SHARED = {
    ar: {
      brand: "نُقْطَة",
      navAria: "التنقل الرئيسي",
      navFeatures: "المزايا",
      navScreens: "من جوّه التطبيق",
      navPrivacy: "الخصوصية",
      navCta: "حمّل التطبيق",
      langToggle: "EN",
      langToggleAria: "Switch to English",
      menuOpen: "افتح القائمة",
      footTag: "دفتر النقوط بتاعك. تطبيق أندرويد.",
      footLinks: "روابط",
      footPlay: "Google Play",
      footContact: "تواصل معانا",
      footCopy: "© 2026 Bahaa Youssof",
    },
    en: {
      brand: "Nuqta",
      navAria: "Main",
      navFeatures: "Features",
      navScreens: "Inside the app",
      navPrivacy: "Privacy",
      navCta: "Get the app",
      langToggle: "عربي",
      langToggleAria: "التحويل للعربية",
      menuOpen: "Open menu",
      footTag: "Your gift-money book. An Android app.",
      footLinks: "Links",
      footPlay: "Google Play",
      footContact: "Contact us",
      footCopy: "© 2026 Bahaa Youssof",
    },
  };
  const page = window.NUQTA_DICT || { ar: {}, en: {} };
  const dict = { ar: { ...SHARED.ar, ...page.ar }, en: { ...SHARED.en, ...page.en } };

  // Both languages must carry the same keys, so neither page can drift.
  const missing = LANGS.flatMap((l) =>
    Object.keys(dict[l === "ar" ? "en" : "ar"])
      .filter((k) => !(k in dict[l]))
      .map((k) => `${l}.${k}`),
  );
  if (missing.length) console.error("nuqta i18n: missing keys", missing);

  const isPrivacy = location.pathname.startsWith("/nuqta/privacy");
  const icon = `<img src="/nuqta/assets/icon-192.png" width="32" height="32" alt="" />`;

  const nav = document.createElement("header");
  nav.className = "nav";
  nav.innerHTML = `<div class="wrap nav-in">
  <a class="brand" href="/nuqta/">${icon}<span data-i18n="brand"></span></a>
  <nav class="nav-links" id="nav-menu" data-i18n-aria="navAria">
    <a class="tlink" href="/nuqta/#features" data-i18n="navFeatures"></a>
    <a class="tlink" href="/nuqta/#screens" data-i18n="navScreens"></a>
    <a class="tlink" href="/nuqta/privacy/" data-i18n="navPrivacy"${isPrivacy ? ' aria-current="page"' : ""}></a>
    <a class="btn menu-cta" href="${RELEASES}" data-i18n="navCta"></a>
  </nav>
  <button class="lang-btn" type="button"></button>
  <a class="btn nav-cta" href="${RELEASES}" data-i18n="navCta"></a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav-menu" data-i18n-aria="menuOpen">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-open" d="M4 7h16M4 12h16M4 17h16"/><path class="i-close" d="M6 6l12 12M18 6 6 18"/></svg>
  </button>
</div>`;
  document.body.prepend(nav);

  const foot = document.createElement("footer");
  foot.className = "foot";
  foot.innerHTML = `<div class="wrap foot-in">
  <div><a class="brand" href="/nuqta/">${icon}<span data-i18n="brand"></span></a><p data-i18n="footTag"></p></div>
  <div><h2 data-i18n="footLinks"></h2><ul>
    <li><a class="tlink" href="/nuqta/#features" data-i18n="navFeatures"></a></li>
    <li><a class="tlink" href="/nuqta/privacy/" data-i18n="navPrivacy"></a></li>
    <li><a class="tlink" href="${PLAY}" data-i18n="footPlay"></a></li>
  </ul></div>
  <div><h2 data-i18n="footContact"></h2>
    <a class="tlink" href="mailto:${EMAIL}" dir="ltr">${EMAIL}</a>
    <p dir="ltr" data-i18n="footCopy"></p></div>
</div>`;
  document.body.append(foot);

  // Menu (mobile)
  const menuBtn = nav.querySelector(".menu-btn");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  };
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.querySelector(".nav-links").addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });

  // Shadow after 40px of scroll
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Language
  const fromHash = () => (/^#(ar|en)$/.exec(location.hash) || [])[1];
  const stored = () => {
    try {
      const v = localStorage.getItem(KEY);
      return LANGS.includes(v) ? v : null;
    } catch {
      return null;
    }
  };
  const fromBrowser = () =>
    (navigator.languages || [navigator.language])
      .map((l) => String(l).slice(0, 2).toLowerCase())
      .find((l) => LANGS.includes(l));

  let lang;
  const apply = (l) => {
    lang = l;
    const t = dict[l];
    const get = (k) => (k in t ? t[k] : (console.error("nuqta i18n: no key", l, k), ""));
    const root = document.documentElement;
    root.lang = l;
    root.dir = l === "ar" ? "rtl" : "ltr";
    if (t.title) document.title = t.title;
    if (t.desc) document.querySelector('meta[name="description"]')?.setAttribute("content", t.desc);
    document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = get(el.dataset.i18n)));
    document.querySelectorAll("[data-i18n-html]").forEach((el) => (el.innerHTML = get(el.dataset.i18nHtml)));
    document.querySelectorAll("[data-i18n-alt]").forEach((el) => (el.alt = get(el.dataset.i18nAlt)));
    document
      .querySelectorAll("[data-i18n-aria]")
      .forEach((el) => el.setAttribute("aria-label", get(el.dataset.i18nAria)));
    document.querySelectorAll("[data-src]").forEach((el) => (el.src = el.dataset.src.replace("{lang}", l)));
    const btn = nav.querySelector(".lang-btn");
    btn.textContent = t.langToggle;
    btn.lang = l === "ar" ? "en" : "ar";
    btn.setAttribute("aria-label", t.langToggleAria);
  };

  nav.querySelector(".lang-btn").addEventListener("click", () => {
    const next = lang === "ar" ? "en" : "ar";
    try {
      localStorage.setItem(KEY, next);
    } catch {}
    if (fromHash()) history.replaceState(null, "", "#" + next); // keep a deep link from overriding the choice
    apply(next);
  });
  addEventListener("hashchange", () => fromHash() && apply(fromHash()));

  apply(fromHash() || stored() || fromBrowser() || "ar");
})();
