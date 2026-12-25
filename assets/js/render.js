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
      img.onerror = () => { img.remove(); thumb.textContent = m.type.toUpperCase() + " file missing"; };
      thumb.append(img);
    } else {
      thumb.textContent = `${m.type.toUpperCase()} preview`;
    }
    const info = el("div", { class: "info" });
    if (projectLabel) info.append(el("small", {}, projectLabel));
    info.append(el("h3", { style: "font-size:1rem;margin:.2rem 0 0" }, m.title || "Untitled"));
    if (m.description) info.append(el("p", {}, m.description));
    card.append(thumb, info);
    card.addEventListener("click", onOpen);
    return card;
  }

  async function renderTimeline() {
    const data = await getJSON("data/experience.json");
    const list = document.getElementById("timeline");
    if (!data || !list) return;
    data.entries.forEach((e) => {
      const li = el("li");
      li.append(el("h3", {}, `${e.title} · ${e.company}`));
      li.append(el("p", { class: "meta" }, `${e.location} · ${e.start} – ${e.end}`));
      if (e.responsibilities?.length) {
        const ul = el("ul");
        e.responsibilities.forEach((i) => ul.append(el("li", {}, i)));
        li.append(ul);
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
    idx.projects.forEach((p) => {
      const card = el("a", { class: "project-card", href: `project.html?id=${encodeURIComponent(p.id)}` });
      if (p.cover) card.append(el("img", { class: "cover-img", src: p.cover, alt: "", loading: "lazy" }));
      card.append(el("span", { class: "tag-label" }, categoryLabel(gallery, p.category)));
      card.append(el("h3", {}, p.title));
      card.append(el("p", { class: "case-meta" }, [p.location, p.sector].filter(Boolean).join(" · ")));
      card.append(el("p", {}, p.summary));
      if (p.status === "placeholder") card.append(el("span", { class: "badge" }, "Details to confirm"));
      card.append(el("span", { class: "read-more" }, "View project →"));
      list.append(card);
    });
  }

  // Portfolio gallery: all media from every case study, with category filters
  async function renderGallery() {
    const [idx, cs, gallery] = await Promise.all([
      getJSON("data/projects.json"), getJSON("data/case-studies.json"), getJSON("data/gallery.json"),
    ]);
    const filters = document.getElementById("filters");
    const grid = document.getElementById("gallery");
    if (!idx || !cs || !filters || !grid) return;
    const allMedia = idx.projects.flatMap((p) =>
      (cs.cases[p.id]?.media || []).map((m) => ({ ...m, project: p.title, category: m.category || p.category }))
    );

    const draw = (catId) => {
      grid.innerHTML = "";
      const items = catId === "all" ? allMedia : allMedia.filter((m) => m.category === catId);
      if (!items.length) {
        grid.append(el("p", { class: "empty-note" }, "No media added to this category yet. Add items in data/case-studies.json."));
        return;
      }
      items.forEach((m, i) => grid.append(mediaCard(m, () => Lightbox.open(items, i), m.project)));
    };

    const makeBtn = (id, label) => {
      const b = el("button", { type: "button", "aria-pressed": id === "all" ? "true" : "false" }, label);
      b.addEventListener("click", () => {
        filters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", "false"));
        b.setAttribute("aria-pressed", "true");
        draw(id);
      });
      return b;
    };
    filters.append(makeBtn("all", "All"));
    gallery.categories.forEach((c) => filters.append(makeBtn(c.id, c.label)));
    draw("all");
  }

  return { el, getJSON, categoryLabel, mediaCard, renderTimeline, renderSkills, renderCases, renderGallery };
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
