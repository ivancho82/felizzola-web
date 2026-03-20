(function () {
  const SITE_ORIGIN = "https://felizzola.com.co";
  let postsCache = null;

  function setCanonical(href) {
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", href);
  }

  function escapeHtml(s) {
    const div = document.createElement("div");
    div.textContent = s;
    return div.innerHTML;
  }

  function getLang() {
    return window.FelizzolaI18n.getLang();
  }

  function getBundle() {
    return window.FelizzolaI18n.getBundle();
  }

  function t(path) {
    const v = window.FelizzolaI18n.getByPath(getBundle(), path);
    return typeof v === "string" ? v : "";
  }

  function formatPostDate(iso, lang) {
    const d = new Date(iso + "T12:00:00");
    return new Intl.DateTimeFormat(lang === "en" ? "en-CA" : "es-CO", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(d);
  }

  function loadPosts() {
    if (postsCache) return Promise.resolve(postsCache);
    return fetch("data/posts.json", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        postsCache = data;
        return data;
      });
  }

  function renderBlogList() {
    const root = document.querySelector("[data-blog-list]");
    if (!root) return;
    loadPosts()
      .then((posts) => {
        const lang = getLang();
        const sorted = [...posts].sort((a, b) => String(b.date).localeCompare(String(a.date)));
        if (sorted.length === 0) {
          root.innerHTML = '<p class="section__intro">' + escapeHtml(t("blog.empty")) + "</p>";
          return;
        }
        const ul = document.createElement("ul");
        ul.className = "post-list";
        sorted.forEach((post) => {
          let loc = post[lang];
          let fallback = false;
          if (!loc || !loc.title) {
            loc = post.es;
            fallback = lang !== "es";
          }
          if (!loc) return;
          const li = document.createElement("li");
          li.className = "post-card";
          li.innerHTML =
            "<time datetime=\"" +
            escapeHtml(post.date) +
            "\">" +
            escapeHtml(formatPostDate(post.date, lang)) +
            "</time>" +
            "<h2>" +
            escapeHtml(loc.title) +
            "</h2>" +
            "<p>" +
            escapeHtml(loc.excerpt || "") +
            "</p>" +
            '<a class="btn btn--ghost-dark" href="post.html?slug=' +
            encodeURIComponent(post.slug) +
            "\">" +
            escapeHtml(t("blog.readMore")) +
            "</a>";
          if (fallback) {
            const note = document.createElement("p");
            note.className = "notice mt-0";
            note.style.marginTop = "0.75rem";
            note.style.fontSize = "0.85rem";
            note.textContent = t("blog.missingLocale");
            li.appendChild(note);
          }
          ul.appendChild(li);
        });
        root.innerHTML = "";
        root.appendChild(ul);
      })
      .catch(() => {
        root.innerHTML = '<p class="section__intro">' + escapeHtml(t("blog.empty")) + "</p>";
      });
  }

  function getSlugFromQuery() {
    const params = new URLSearchParams(window.location.search);
    return params.get("slug") || "";
  }

  function renderPostDetail() {
    const root = document.querySelector("[data-post-article]");
    if (!root) return;
    const slug = getSlugFromQuery();
    if (!slug) {
      setCanonical(SITE_ORIGIN + "/blog.html");
      showNotFound(root);
      return;
    }
    loadPosts()
      .then((posts) => {
        const post = posts.find((p) => p.slug === slug);
        if (!post) {
          setCanonical(SITE_ORIGIN + "/blog.html");
          showNotFound(root);
          return;
        }
        setCanonical(
          SITE_ORIGIN + "/post.html?slug=" + encodeURIComponent(slug),
        );
        const lang = getLang();
        let loc = post[lang];
        let fallback = false;
        if (!loc || !loc.body) {
          loc = post.es;
          fallback = lang !== "es" && post.es;
        }
        if (!loc) {
          setCanonical(SITE_ORIGIN + "/blog.html");
          showNotFound(root);
          return;
        }
        document.title = loc.title + t("meta.postTitleSuffix");
        const meta = document.querySelector('meta[name="description"]');
        if (meta && loc.excerpt) meta.setAttribute("content", loc.excerpt);

        let html =
          "<header class=\"mb-0\" style=\"margin-bottom:1.5rem\">" +
          "<time datetime=\"" +
          escapeHtml(post.date) +
          "\" style=\"color:var(--muted);font-size:0.9rem\">" +
          escapeHtml(formatPostDate(post.date, lang)) +
          "</time>" +
          "<h1 class=\"section__title\" style=\"margin-top:0.5rem\">" +
          escapeHtml(loc.title) +
          "</h1></header>";
        if (fallback) {
          html +=
            '<p class="notice">' + escapeHtml(t("blog.missingLocale")) + "</p>";
        }
        html += '<div class="article-body">' + loc.body + "</div>";
        html +=
          '<p style="margin-top:2rem"><a class="btn btn--ghost-dark" href="blog.html">' +
          escapeHtml(t("blog.back")) +
          "</a></p>";
        root.innerHTML = html;
      })
      .catch(() => {
        setCanonical(SITE_ORIGIN + "/blog.html");
        showNotFound(root);
      });
  }

  function showNotFound(root) {
    document.title = t("blog.notFound") + t("meta.postTitleSuffix");
    root.innerHTML =
      '<h1 class="section__title">' +
      escapeHtml(t("blog.notFound")) +
      "</h1>" +
      '<p class="section__intro">' +
      escapeHtml(t("blog.notFoundLead")) +
      "</p>" +
      '<p><a class="btn btn--primary" href="blog.html">' +
      escapeHtml(t("blog.back")) +
      "</a></p>";
  }

  function boot() {
    const page = document.body && document.body.getAttribute("data-page");
    if (page === "blog") renderBlogList();
    if (page === "post") renderPostDetail();
  }

  function refresh() {
    postsCache = null;
    const page = document.body && document.body.getAttribute("data-page");
    if (page === "blog") renderBlogList();
    if (page === "post") renderPostDetail();
  }

  window.FelizzolaBlog = { boot, refresh };
})();
