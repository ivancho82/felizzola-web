(function () {
  const STORAGE_KEY = "felizzola-lang";
  const SUPPORTED = ["es", "en"];

  let currentLang = "es";
  /** @type {Record<string, unknown> | null} */
  let bundle = null;

  function getByPath(obj, path) {
    if (!obj || !path) return null;
    return path.split(".").reduce((o, key) => {
      if (o == null) return null;
      return Object.prototype.hasOwnProperty.call(o, key) ? o[key] : null;
    }, obj);
  }

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("lang");
    if (q && SUPPORTED.includes(q)) return q;
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && SUPPORTED.includes(stored)) return stored;
    const nav = (navigator.language || "es").toLowerCase();
    if (nav.startsWith("en")) return "en";
    return "es";
  }

  async function loadBundle(lang) {
    const res = await fetch(`locales/${lang}.json`, { cache: "no-store" });
    if (!res.ok) throw new Error(`Locale ${lang} failed`);
    return res.json();
  }

  function applyMeta() {
    const page = document.body && document.body.getAttribute("data-page");
    let title = getByPath(bundle, "meta.title");
    let desc = getByPath(bundle, "meta.description");
    if (page === "contact") {
      title = getByPath(bundle, "meta.contactTitle") || title;
      desc = getByPath(bundle, "meta.contactDescription") || desc;
    } else if (page === "blog") {
      title = getByPath(bundle, "meta.blogTitle") || title;
      desc = getByPath(bundle, "meta.blogDescription") || desc;
    } else if (page === "post") {
      title = getByPath(bundle, "meta.blogTitle") || title;
      desc = getByPath(bundle, "meta.blogDescription") || desc;
    }
    if (typeof title === "string") document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && typeof desc === "string") metaDesc.setAttribute("content", desc);
  }

  function applyI18nAttributes(root) {
    const scope = root || document;
    scope.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = getByPath(bundle, key);
      if (typeof val === "string") el.textContent = val;
    });
    scope.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      const val = getByPath(bundle, key);
      if (typeof val === "string") el.innerHTML = val;
    });
    scope.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      const val = getByPath(bundle, key);
      if (typeof val === "string") el.setAttribute("placeholder", val);
    });
    scope.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria-label");
      const val = getByPath(bundle, key);
      if (typeof val === "string") el.setAttribute("aria-label", val);
    });
  }

  function updateLanguageSwitcher() {
    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      const lang = btn.getAttribute("data-lang-btn");
      const active = lang === currentLang;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.classList.toggle("is-active", active);
    });
  }

  /**
   * @param {string} lang
   * @param {{ skipStorage?: boolean }} [opts]
   */
  async function setLanguage(lang, opts) {
    if (!SUPPORTED.includes(lang)) lang = "es";
    bundle = await loadBundle(lang);
    currentLang = lang;
    document.documentElement.lang = lang;
    if (!opts || !opts.skipStorage) localStorage.setItem(STORAGE_KEY, lang);
    applyMeta();
    applyI18nAttributes(document);
    updateLanguageSwitcher();
    window.dispatchEvent(
      new CustomEvent("felizzola:languagechange", {
        detail: { lang: currentLang, bundle },
      })
    );
  }

  async function init() {
    const initial = detectInitialLang();
    await setLanguage(initial, { skipStorage: false });
    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lang = btn.getAttribute("data-lang-btn");
        if (lang && SUPPORTED.includes(lang)) setLanguage(lang);
      });
    });
  }

  window.FelizzolaI18n = {
    init,
    setLanguage,
    getLang: () => currentLang,
    getBundle: () => bundle,
    getByPath,
    SUPPORTED,
    applyI18nAttributes,
    applyMeta,
  };
})();
