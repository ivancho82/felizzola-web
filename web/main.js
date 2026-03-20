(function () {
  function escapeHtml(s) {
    const div = document.createElement("div");
    div.textContent = s;
    return div.innerHTML;
  }

  function initNav() {
    const toggle = document.querySelector("[data-nav-toggle]");
    const nav = document.querySelector("[data-nav]");
    if (!toggle || !nav) return;
    const openLabel = () =>
      window.FelizzolaI18n.getByPath(window.FelizzolaI18n.getBundle(), "nav.openMenu");
    const closeLabel = () =>
      window.FelizzolaI18n.getByPath(window.FelizzolaI18n.getBundle(), "nav.closeMenu");

    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      const t = open ? closeLabel() : openLabel();
      if (typeof t === "string") toggle.textContent = t;
    });
  }

  function setCurrentNavLink() {
    const file = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      if (href === file || (file === "" && href === "index.html")) {
        a.setAttribute("aria-current", "page");
      } else {
        a.removeAttribute("aria-current");
      }
    });
  }

  function typeLabel(category, bundle) {
    const map = {
      design: bundle.projects.typeDesign,
      construction: bundle.projects.typeBuild,
      supervision: bundle.projects.typeSupervision,
    };
    return map[category] || category;
  }

  let activeFilter = "all";

  const SHOWCASE_IMAGES = [
    "assets/img/project-01.jpg",
    "assets/img/project-02.jpg",
    "assets/img/project-03.jpg",
    "assets/img/project-04.jpg",
    "assets/img/project-05.jpg",
    "assets/img/project-06.jpg",
    "assets/img/project-07.jpg",
    "assets/img/project-08.jpg",
    "assets/img/project-09.jpg",
    "assets/img/project-10.jpg",
  ];

  function renderHeroExperience() {
    const el = document.querySelector("[data-experience-years]");
    if (!el) return;
    const years = Math.max(0, new Date().getFullYear() - 1991);
    el.textContent = String(years);
  }

  function renderProjects() {
    const root = document.querySelector("[data-projects-grid]");
    const bundle = window.FelizzolaI18n.getBundle();
    if (!root || !bundle || !Array.isArray(bundle.featuredProjects)) return;
    root.innerHTML = "";
    bundle.featuredProjects.forEach((p, i) => {
      const article = document.createElement("article");
      article.className = "showcase-card project-card";
      article.dataset.category = p.category;
      const badge = typeLabel(p.category, bundle);
      const show = activeFilter === "all" || p.category === activeFilter;
      if (!show) article.classList.add("is-hidden");
      const imgUrl = SHOWCASE_IMAGES[i % SHOWCASE_IMAGES.length];
      article.innerHTML =
        '<div class="showcase-card__media" style="background-image:url(\'' +
        imgUrl +
        '\')" aria-hidden="true"></div>' +
        '<div class="showcase-card__body">' +
        '<div class="showcase-card__meta">' +
        '<span class="showcase-card__badge">' +
        escapeHtml(String(badge)) +
        "</span>" +
        "<span>" +
        escapeHtml(String(p.year)) +
        "</span></div>" +
        "<h3>" +
        escapeHtml(String(p.title)) +
        "</h3>" +
        "<p>" +
        escapeHtml(String(p.summary)) +
        "</p></div>";
      root.appendChild(article);
    });
  }

  function initProjectFilters() {
    const root = document.querySelector("[data-projects-grid]");
    if (!root) return;
    const buttons = document.querySelectorAll("[data-project-filter]");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.getAttribute("data-project-filter") || "all";
        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
        root.querySelectorAll(".showcase-card").forEach((card) => {
          const cat = card.dataset.category;
          const show = activeFilter === "all" || cat === activeFilter;
          card.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  function formatPostDate(iso, lang) {
    const d = new Date(iso + "T12:00:00");
    return new Intl.DateTimeFormat(lang === "en" ? "en-CA" : "es-CO", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(d);
  }

  function renderNewsTeaser() {
    const container = document.querySelector("[data-news-teaser]");
    if (!container) return;
    const lang = window.FelizzolaI18n.getLang();
    fetch("data/posts.json", { cache: "no-store" })
      .then((r) => r.json())
      .then((posts) => {
        const sorted = [...posts].sort((a, b) => String(b.date).localeCompare(String(a.date)));
        const top = sorted.slice(0, 3);
        const ul = document.createElement("ul");
        ul.className = "news-list";
        top.forEach((post) => {
          const loc = post[lang] || post.es;
          if (!loc) return;
          const li = document.createElement("li");
          const time = document.createElement("time");
          time.dateTime = post.date;
          time.textContent = formatPostDate(post.date, lang);
          const a = document.createElement("a");
          a.href = "post.html?slug=" + encodeURIComponent(post.slug);
          a.textContent = loc.title;
          li.appendChild(time);
          li.appendChild(a);
          ul.appendChild(li);
        });
        container.innerHTML = "";
        container.appendChild(ul);
      })
      .catch(() => {
        container.innerHTML = "";
      });
  }

  function getFormError(key) {
    const bundle = window.FelizzolaI18n.getBundle();
    const v = bundle && window.FelizzolaI18n.getByPath(bundle, "formErrors." + key);
    return typeof v === "string" ? v : "";
  }

  function initContactForm() {
    const form = document.querySelector("[data-contact-form]");
    if (!form) return;

    form.querySelectorAll("input, textarea").forEach((field) => {
      field.addEventListener("input", () => {
        const group = field.closest(".form-group");
        if (group) group.classList.remove("is-invalid");
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.querySelector('[name="name"]');
      const email = form.querySelector('[name="email"]');
      const phone = form.querySelector('[name="phone"]');
      const message = form.querySelector('[name="message"]');
      let ok = true;

      function invalidate(el, key) {
        const group = el && el.closest(".form-group");
        if (!group) return;
        group.classList.add("is-invalid");
        const err = group.querySelector(".form-error");
        if (err) err.textContent = getFormError(key);
        ok = false;
      }

      form.querySelectorAll(".form-group").forEach((g) => g.classList.remove("is-invalid"));

      if (!name || !String(name.value).trim()) invalidate(name, "name");
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email || !emailRe.test(String(email.value).trim())) invalidate(email, "email");
      if (!message || String(message.value).trim().length < 10) invalidate(message, "message");

      if (!ok) return;

      const subject = encodeURIComponent("[Web] Contacto Felizzola Ingeniería");
      const body = encodeURIComponent(
        "Nombre: " +
          String(name.value).trim() +
          "\nCorreo: " +
          String(email.value).trim() +
          "\nTeléfono: " +
          (phone ? String(phone.value).trim() : "") +
          "\n\n" +
          String(message.value).trim()
      );
      window.location.href =
        "mailto:angela.cuervo@felizzola.com.co?subject=" + subject + "&body=" + body;
    });
  }

  function refreshDynamicContent() {
    renderHeroExperience();
    renderProjects();
    renderNewsTeaser();
    if (window.FelizzolaBlog && typeof window.FelizzolaBlog.refresh === "function") {
      window.FelizzolaBlog.refresh();
    }
  }

  function boot() {
    initNav();
    setCurrentNavLink();
    renderHeroExperience();
    renderProjects();
    initProjectFilters();
    renderNewsTeaser();
    initContactForm();
    if (window.FelizzolaBlog && typeof window.FelizzolaBlog.boot === "function") {
      window.FelizzolaBlog.boot();
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    window.FelizzolaI18n.init().then(() => {
      boot();
      window.addEventListener("felizzola:languagechange", refreshDynamicContent);
    });
  });
})();
