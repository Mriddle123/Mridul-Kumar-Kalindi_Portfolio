/* Renders index-page sections from JSON. Edit data/*.json, not this file. */
const Content = (() => {
  const el = (tag, attrs = {}, text) => {
    const n = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const getJSON = async (path) => {
    try {
      const r = await fetch(path);
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } catch (err) {
      console.warn(`Could not load ${path}:`, err);
      return null;
    }
  };
  const categoryLabel = (gallery, id) => gallery?.categories.find((c) => c.id === id)?.label || id;

  // One media card (used by the portfolio gallery and project detail pages)
  function mediaCard(m, onOpen, projectLabel) {
    const card = el("button", { class: "media-card", type: "button" });
    const thumb = el("div", { class: "media-thumb" });
    const src = m.thumb || (m.type === "image" ? m.src : null);
    if (src) {
      const img = el("img", { src, alt: m.title || "", loading: "lazy" });
      img.onerror = () => { img.remove(); thumb.textContent = "Preview unavailable"; };
      thumb.append(img);
    } else {
      thumb.textContent = "Preview unavailable";
    }
    const info = el("div", { class: "info" });
    if (projectLabel) info.append(el("small", {}, projectLabel));
    info.append(el("h3", { style: "font-size:1rem;margin:.2rem 0 0" }, m.title || "Untitled"));
    if (m.description) info.append(el("p", {}, m.description));
    card.append(thumb, info);
    card.addEventListener("click", onOpen);
    return card;
  }

  const endKey = (e) => (e.end === "Present" ? 9999 : Number(e.end));
  const byRecent = (a, b) => (endKey(b) - endKey(a)) || (Number(b.start) - Number(a.start));

  async function renderTimeline() {
    const data = await getJSON("data/experience.json");
    const list = document.getElementById("timeline");
    if (!data || !list) return;
    const addList = (parent, items) => {
      if (!items || !items.length) return;
      const ul = el("ul");
      items.forEach((i) => ul.append(el("li", {}, i)));
      parent.append(ul);
    };
    [...data.entries].sort(byRecent).forEach((e) => {
      const li = el("li");
      if (e.roles) {
        li.append(el("h3", {}, e.company));
        li.append(el("p", { class: "meta" }, `${e.location} · ${e.start} – ${e.end}`));
        const ol = el("ol", { class: "role-list" });
        [...e.roles].sort(byRecent).forEach((r) => {
          const ri = el("li", { class: "role" });
          ri.append(el("h4", {}, r.title));
          ri.append(el("p", { class: "meta" }, `${r.location} · ${r.start} – ${r.end}`));
          if (r.badge) ri.append(el("span", { class: "deputation-badge" }, r.badge));
          addList(ri, r.responsibilities);
          ol.append(ri);
        });
        li.append(ol);
      } else {
        li.append(el("h3", {}, `${e.title} · ${e.company}`));
        li.append(el("p", { class: "meta" }, `${e.location} · ${e.start} – ${e.end}`));
        addList(li, e.responsibilities);
      }
      list.append(li);
    });
  }

  async function renderSkills() {
    const data = await getJSON("data/skills.json");
    const groups = document.getElementById("skill-groups");
    if (!data || !groups) return;
    data.groups.forEach((g) => {
      const card = el("div", { class: "card" });
      card.append(el("h3", {}, g.name));
      const ul = el("ul");
      g.items.forEach((i) => ul.append(el("li", {}, i)));
      card.append(ul);
      groups.append(card);
    });
    const sw = document.getElementById("software");
    data.software.forEach((s) => sw.append(el("li", {}, s.name)));
  }

  // Projects list: one linked card per project, opens its detail page
  async function renderCases() {
    const [idx, gallery] = await Promise.all([getJSON("data/projects.json"), getJSON("data/gallery.json")]);
    const list = document.getElementById("case-list");
    if (!idx || !list) return;
    list.className = "project-grid";
    sortProjects(idx.projects).forEach((p) => {
      const card = el("a", { class: "project-card", href: `project.html?id=${encodeURIComponent(p.id)}` });
      if (p.cover) card.append(el("img", { class: "cover-img", src: p.cover, alt: "", loading: "lazy" }));
      card.append(el("span", { class: "tag-label" }, categoryLabel(gallery, p.category)));
      card.append(el("span", { class: "year-badge" }, p.period));
      card.append(el("h3", {}, p.title));
      card.append(el("p", { class: "case-meta" }, [p.period, p.location].filter(Boolean).join(" · ")));
      card.append(el("p", {}, p.summary));
            card.append(el("span", { class: "read-more" }, "View project →"));
      list.append(card);
    });
  }

  // Deliverable Samples: reports, automation scripts, plugin videos and tricks, filtered by category
  const SAMPLE_TYPES = { report: "Report", script: "Script", video: "Plugin video", tip: "Tip" };
  const mk = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.append(...kids);
    return n;
  };
  const isSafeHref = (u) => typeof u === "string" && (/^assets\//.test(u) || /^https:\/\//.test(u));
  const playable = (it) => it.type === "video" || (it.type === "tip" && !!it.mediaType && !!(it.src || it.embedId));
  const asLightbox = (it) => ({ ...it, type: it.type === "video" ? "video" : it.mediaType });

  function sampleCard(it, list) {
    const card = mk("article", { class: "sample-card", "data-type": it.type });
    if (playable(it)) {
      const thumb = mk("div", { class: "sample-thumb" });
      if (it.thumb) {
        const img = mk("img", { src: it.thumb, alt: "", loading: "lazy" });
        img.addEventListener("error", () => img.remove());
        thumb.append(img);
      }
      const isVideo = it.type === "video";
      thumb.append(mk("span", { class: "play-btn", "aria-hidden": "true" }, isVideo ? "▶" : "⤢"));
      const btn = mk("button", { class: "sample-media", type: "button", "aria-label": `${isVideo ? "Play" : "View"}: ${it.title}` }, thumb);
      btn.addEventListener("click", () => Lightbox.open(list.map(asLightbox), list.indexOf(it)));
      card.append(btn);
    }
    const kicker = SAMPLE_TYPES[it.type] + (it.language ? ` · ${it.language}` : "");
    const body = mk("div", { class: "sample-body" },
      mk("p", { class: "sample-kicker" }, kicker),
      mk("h3", { class: "sample-title" }, it.title),
      mk("p", { class: "sample-desc" }, it.description || ""));
    if (it.tags && it.tags.length) body.append(mk("ul", { class: "tag-list" }, ...it.tags.map((t) => mk("li", {}, t))));
    card.append(body);

    const foot = mk("div", { class: "sample-foot" });
    if (it.file && isSafeHref(it.file)) {
      const attrs = it.download ? { href: it.file, download: "" } : { href: it.file, target: "_blank", rel: "noopener noreferrer" };
      const label = it.download ? (it.type === "script" ? "Download script" : "Download") : "Open document ↗";
      foot.append(mk("a", { class: "cred-link", ...attrs }, label));
    }
    if (it.url && isSafeHref(it.url)) foot.append(mk("a", { class: "cred-link", href: it.url, target: "_blank", rel: "noopener noreferrer" }, "Source ↗"));
    if (foot.childNodes.length) card.append(foot);
    return card;
  }

  async function renderGallery() {
    const data = await getJSON("data/samples.json");
    const filters = document.getElementById("filters");
    const grid = document.getElementById("gallery");
    const status = document.getElementById("samples-status");
    if (!data || !filters || !grid) return;
    const items = data.items || [];
    const count = (id) => (id === "all" ? items.length : items.filter((i) => i.category === id).length);

    const show = (id) => {
      const shown = items.filter((i) => id === "all" || i.category === id);
      const media = shown.filter(playable);
      grid.replaceChildren(...(shown.length
        ? shown.map((it) => sampleCard(it, media))
        : [mk("p", { class: "empty-note" }, "Deliverable samples will be listed here as they are published.")]));
      filters.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === id)));
      if (status) status.textContent = `Showing ${shown.length} sample${shown.length === 1 ? "" : "s"}.`;
    };

    filters.replaceChildren();
    for (const [id, label] of [["all", "All"], ...data.categories.map((c) => [c.id, c.label])]) {
      const b = mk("button", { type: "button", "data-filter": id, "aria-pressed": "false" }, `${label} (${count(id)})`);
      b.addEventListener("click", () => show(id));
      filters.append(b);
    }
    show("all");
  }

  const sortProjects = (list) =>
    [...list].sort((a, b) => (b.endYear - a.endYear) || (b.startYear - a.startYear) || a.title.localeCompare(b.title));

  return { el, getJSON, categoryLabel, mediaCard, sortProjects, renderTimeline, renderSkills, renderCases, renderGallery };
})();

// Disciplines section: one card per discipline with scope and reference standards
(() => {
  const renderServices = async () => {
    const data = await Content.getJSON("data/services.json");
    const grid = document.getElementById("discipline-grid");
    if (!data || !grid) return;
    data.disciplines.forEach((d) => {
      const card = Content.el("article", { class: "card discipline-card" });
      card.append(Content.el("h3", {}, d.name));
      card.append(Content.el("p", {}, d.scope));
      const tags = Content.el("ul", { class: "tag-list", "aria-label": "Reference standards" });
      d.standards.forEach((s) => tags.append(Content.el("li", {}, s)));
      card.append(tags);
      grid.append(card);
    });
  };
  document.addEventListener("DOMContentLoaded", renderServices);
})();

// Stats band: every figure is computed from the data files, except the US data centre count from the resume
(() => {
  const { el, getJSON } = Content;
  const render = async () => {
    const [projects, services, journey] = await Promise.all([
      getJSON("data/projects.json"), getJSON("data/services.json"), getJSON("data/career-timeline.json"),
    ]);
    const ul = document.getElementById("stats");
    if (!ul || !journey) return;
    const first = journey.years[0].year, last = journey.years[journey.years.length - 1].year;
    const regions = new Set();
    journey.years.forEach((y) => y.regions.forEach((r) => regions.add(r)));
    const items = [
      ["8+", "Years of BIM delivery"],
      [services ? services.disciplines.length : "", "Engineering disciplines"],
      [projects ? projects.projects.length : "", "Portfolio projects"],
      [regions.size, "Countries and regions"],
      ["30+", "US data centre projects delivered"],
    ];
    items.forEach(([value, label]) => {
      const li = el("li", { class: "stat" });
      li.append(el("strong", {}, String(value)), el("span", {}, label));
      ul.append(li);
    });
  };
  document.addEventListener("DOMContentLoaded", render);
})();

// Career journey: one expandable entry per year
(() => {
  const { el, getJSON } = Content;
  const field = (label, value) => {
    const p = el("p", { class: "journey-field" });
    p.append(el("strong", {}, label + ": "), document.createTextNode(value));
    return p;
  };
  const listField = (label, items) => {
    if (!items || !items.length) return null;
    const wrap = el("div", { class: "journey-field" });
    wrap.append(el("strong", {}, label));
    const ul = el("ul", { class: "tag-list" });
    items.forEach((i) => ul.append(el("li", {}, i)));
    wrap.append(ul);
    return wrap;
  };
  const render = async () => {
    const data = await getJSON("data/career-timeline.json");
    const root = document.getElementById("journey-list");
    if (!data || !root) return;
    data.years.forEach((y, i) => {
      const d = el("details", { class: "journey-item" });
      if (i === data.years.length - 1) d.open = true;
      d.append(el("summary", {}, `${y.year} · ${y.role} · ${y.region}`));
      const body = el("div", { class: "journey-body" });
      body.append(field("Role", y.role), field("Region", y.region), field("Level of detail", y.lod));
      [listField("Projects", y.projects), listField("Trades", y.trades), listField("Scope of work", y.scope),
       listField("Software", y.software), listField("Skills", y.skills), listField("Additional tasks", y.tasks)]
        .filter(Boolean).forEach((n) => body.append(n));
      d.append(body);
      root.append(d);
    });
  };
  document.addEventListener("DOMContentLoaded", render);
})();

// Licences and certifications: filterable credential cards
(() => {
  const CATEGORIES = { bim: "BIM & ISO 19650", mep: "MEP / Revit", dc: "Data Centre & ICT", pm: "Project Management" };
  const FILTERS = [["bim", "BIM & Standards"], ["mep", "MEP & Revit"], ["dc", "Data Centre & ICT"], ["pm", "Management"]];
  const make = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.append(...kids);
    return n;
  };
  const isHttps = (u) => { try { return new URL(u).protocol === "https:"; } catch { return false; } };
  const extLink = (href, text) => make("a", { class: "cred-link", href, target: "_blank", rel: "noopener noreferrer" },
    text, make("span", { class: "sr-only" }, " (opens in a new tab)"));

  const credentialCard = (c) => {
    const meta = make("dl", { class: "cred-meta" });
    const row = (label, value) => meta.append(make("div", {}, make("dt", {}, label), make("dd", {}, value)));
    row("Issued", c.issued);
    if (c.credentialId) row("Credential ID", c.credentialId);

    const foot = make("div", { class: "cred-foot" }, make("span", { class: "cat-pill" }, CATEGORIES[c.key]));
    if (c.verifyUrl && isHttps(c.verifyUrl)) foot.append(extLink(c.verifyUrl, "Verify credential ↗"));
    if (c.certificateUrl && isHttps(c.certificateUrl)) foot.append(extLink(c.certificateUrl, "View certificate ↗"));

    return make("article", { class: "cred-card", "data-cat": c.key },
      make("div", { class: "cred-head" },
        make("span", { class: "cred-mark", "aria-hidden": "true" }, c.mark),
        make("span", { class: "cred-badge", role: "img", "aria-label": "Recorded credential", title: "Recorded credential" }, "✓")),
      make("h3", { class: "cred-title" }, c.title),
      make("p", { class: "cred-issuer" }, c.issuer),
      meta, foot);
  };

  const init = async () => {
    const data = await Content.getJSON("data/certifications.json");
    const grid = document.getElementById("cert-grid");
    const bar = document.getElementById("cert-filters");
    const status = document.getElementById("cert-status");
    if (!data || !grid) return;
    const items = data.groups.flatMap((g) => g.items.map((it) => ({ ...it, key: g.key })));
    const count = (f) => (f === "all" ? items.length : items.filter((i) => i.key === f).length);

    const show = (f) => {
      const shown = items.filter((i) => f === "all" || i.key === f);
      grid.replaceChildren(...shown.map(credentialCard));
      if (bar) bar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === f)));
      if (status) status.textContent = `Showing ${shown.length} of ${items.length} credentials.`;
    };
    if (bar) {
      for (const [f, label] of [["all", "All"], ...FILTERS]) {
        const b = make("button", { type: "button", "data-filter": f, "aria-pressed": "false" }, `${label} (${count(f)})`);
        b.addEventListener("click", () => show(f));
        bar.append(b);
      }
    }
    show("all");
  };
  document.addEventListener("DOMContentLoaded", init);
})();
