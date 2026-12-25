/* Project detail page: reads ?id= and combines projects.json with case-studies.json. */
document.addEventListener("DOMContentLoaded", async () => {
  const { el, getJSON, categoryLabel, mediaCard } = Content;
  const root = document.getElementById("detail");
  const id = new URLSearchParams(location.search).get("id");

  const [idx, cs, gallery] = await Promise.all([
    getJSON("data/projects.json"), getJSON("data/case-studies.json"), getJSON("data/gallery.json"),
  ]);
  if (!idx || !cs) { root.textContent = "Project information is unavailable."; return; }
  idx.projects = Content.sortProjects(idx.projects);
  const yr = document.getElementById("year");
  if (yr) yr.textContent = new Date().getFullYear();

  const i = idx.projects.findIndex((p) => p.id === id);
  if (i < 0) {
    root.innerHTML = '<p>Project not found.</p><p><a href="index.html#projects">Back to all projects</a></p>';
    return;
  }
  const p = idx.projects[i];
  const c = cs.cases[p.id] || {};
  document.title = `${p.title} | Mridul Kumar Kalindi`;

  const listBlock = (title, items) => {
    if (!items || !items.length) return null;
    const wrap = el("div");
    wrap.append(el("h3", {}, title));
    const ul = el("ul");
    items.forEach((t) => ul.append(el("li", {}, t)));
    wrap.append(ul);
    return wrap;
  };

  // Header
  const hero = el("header", { class: "detail-hero" });
  hero.append(el("a", { class: "tag-label", href: "index.html#projects" }, "← All projects"));
  hero.append(el("h1", {}, p.title));
  hero.append(el("p", { class: "case-meta" }, [p.period, p.location].filter(Boolean).join(" · ")));
  hero.append(el("span", { class: "tag-label" }, categoryLabel(gallery, p.category)));
  root.append(hero);
  if (p.cover) root.append(el("img", { class: "detail-cover", src: p.cover, alt: p.title }));

  // Main content and side panel
  const body = el("div", { class: "detail-body" });
  const main = el("div");
  main.append(el("h3", {}, "Overview"), el("p", {}, p.summary));
  if (c.role) main.append(el("h3", {}, "My role"), el("p", {}, c.role));
  [listBlock("Responsibilities", c.responsibilities), listBlock("Engineering challenges", c.challenges), listBlock("Deliverables", c.deliverables)]
    .filter(Boolean).forEach((n) => main.append(n));

  const side = el("aside", { class: "detail-side" });
  const card = el("div", { class: "card" });
  card.append(el("h3", {}, "Project details"));
  const dl = el("ul");
  dl.append(el("li", {}, `Location: ${p.location}`));
  if (p.sector) dl.append(el("li", {}, `Sector: ${p.sector}`));
  if (c.lod) dl.append(el("li", {}, `Level of detail: ${c.lod}`));
  if (c.standards) dl.append(el("li", {}, `Standards: ${c.standards}`));
  card.append(dl);
  if (c.trades?.length) { card.append(el("h4", {}, "Trades")); const t = el("ul", { class: "tag-list" }); c.trades.forEach((x) => t.append(el("li", {}, x))); card.append(t); }
  if (c.bim_scope?.length) { card.append(el("h4", {}, "BIM scope")); const t = el("ul", { class: "tag-list" }); c.bim_scope.forEach((x) => t.append(el("li", {}, x))); card.append(t); }
  if (c.software?.length) { card.append(el("h4", {}, "Software")); const t = el("ul", { class: "tag-list" }); c.software.forEach((x) => t.append(el("li", {}, x))); card.append(t); }
  side.append(card);
  body.append(main, side);
  root.append(body);

  // Project images (section appears only when media exists)
  const items = c.media || [];
  if (items.length) {
    const mediaWrap = el("section", { class: "detail-media" });
    mediaWrap.append(el("h3", { class: "sub-title" }, "Project images"));
    const grid = el("div", { class: "gallery" });
    items.forEach((m, n) => grid.append(mediaCard(m, () => Lightbox.open(items, n))));
    mediaWrap.append(grid);
    root.append(mediaWrap);
  }

  // Previous / next navigation
  const pager = el("nav", { class: "pager", "aria-label": "Project navigation" });
  const prev = idx.projects[i - 1], next = idx.projects[i + 1];
  pager.append(prev ? el("a", { class: "btn", href: `project.html?id=${prev.id}` }, `← ${prev.title}`) : el("span"));
  pager.append(next ? el("a", { class: "btn", href: `project.html?id=${next.id}` }, `${next.title} →`) : el("span"));
  root.append(pager);

  // Theme toggle (shared preference with the home page)
  const saved = (() => { try { return localStorage.getItem("theme"); } catch { return null; } })();
  if (saved) document.documentElement.setAttribute("data-theme", saved);
  document.querySelector(".theme-toggle").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch {}
  });
});
