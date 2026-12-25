/* Loads JSON content and renders sections. Edit data/*.json, not this file. */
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
  // Fallback preview when a media file is missing
  const mediaSrc = (src) => src || null;

  async function renderTimeline() {
    const data = await getJSON("data/experience.json");
    const list = document.getElementById("timeline");
    if (!data || !list) return;
    data.entries.forEach((e) => {
      const li = el("li");
      li.append(el("h3", {}, `${e.title} · ${e.company}`));
      li.append(el("p", { class: "meta" }, `${e.location} · ${e.start} – ${e.end}`));
      const addList = (items, label) => {
        if (!items || !items.length) return;
        li.append(el("h4", {}, label));
        const ul = el("ul");
        items.forEach((i) => ul.append(el("li", {}, i)));
        li.append(ul);
      };
      addList(e.responsibilities, "Responsibilities");
      addList(e.achievements, "Achievements");
      list.append(li);
    });
  }

  async function renderSkills() {
    const data = await getJSON("data/skills.json");
    if (!data) return;
    const groups = document.getElementById("skill-groups");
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

  async function renderGallery() {
    const [gallery, projects] = await Promise.all([
      getJSON("data/gallery.json"),
      getJSON("data/projects.json"),
    ]);
    if (!gallery || !projects) return;
    const filters = document.getElementById("filters");
    const grid = document.getElementById("gallery");
    const allMedia = projects.projects.flatMap((p) =>
      (p.media || []).map((m) => ({ ...m, project: p.title }))
    );

    const draw = (catId) => {
      grid.innerHTML = "";
      const items = catId === "all" ? allMedia : allMedia.filter((m) => m.category === catId);
      if (!items.length) {
        grid.append(el("p", { class: "empty-note" }, "No media added to this category yet. Add items to data/projects.json."));
        return;
      }
      items.forEach((m, idx) => {
        const card = el("button", { class: "media-card", type: "button" });
        const thumb = el("div", { class: "media-thumb" });
        const src = m.thumb || (m.type === "image" ? m.src : null);
        if (src) {
          const img = el("img", { src, alt: m.title || "", loading: "lazy" });
          img.onerror = () => { img.remove(); thumb.textContent = m.type.toUpperCase() + " — file missing"; };
          thumb.append(img);
        } else {
          thumb.textContent = `${m.type.toUpperCase()} preview`;
        }
        const info = el("div", { class: "info" });
        info.append(el("small", {}, m.project));
        info.append(el("h3", { style: "font-size:1rem;margin:.2rem 0 0" }, m.title || "Untitled"));
        info.append(el("p", {}, m.description || ""));
        card.append(thumb, info);
        card.addEventListener("click", () => Lightbox.open(items, idx));
        grid.append(card);
      });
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

  async function renderCases() {
    const [projects, gallery] = await Promise.all([getJSON("data/projects.json"), getJSON("data/gallery.json")]);
    const list = document.getElementById("case-list");
    if (!projects || !list) return;
    const labelOf = (id) => (gallery?.categories.find((c) => c.id === id)?.label || id);
    projects.projects.forEach((p) => {
      const d = el("details");
      d.append(el("summary", {}, p.title));
      const body = el("div", { class: "case-body" });
      const left = el("div");
      left.append(el("p", { class: "case-meta" }, `${p.location} · ${labelOf(p.category)}`));
      left.append(el("h4", {}, "Description"), el("p", {}, p.description));
      left.append(el("h4", {}, "My role"), el("p", {}, p.role));
      const right = el("div");
      const addList = (title, items) => {
        if (!items || !items.length) return;
        right.append(el("h4", {}, title));
        const ul = el("ul");
        items.forEach((i) => ul.append(el("li", {}, i)));
        right.append(ul);
      };
      addList("Scope of work", p.scope);
      addList("Engineering challenges", p.challenges);
      addList("Deliverables", p.deliverables);
      body.append(left, right);
      d.append(body);
      list.append(d);
    });
  }

  return { renderTimeline, renderSkills, renderGallery, renderCases, mediaSrc, getJSON };
})();
