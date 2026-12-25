/* Full-screen viewer for images, MP4, YouTube/Vimeo embeds and PDFs. */
const Lightbox = (() => {
  let items = [];
  let index = 0;
  const root = () => document.getElementById("lightbox");
  const content = () => document.getElementById("lb-content");
  const caption = () => document.getElementById("lb-caption");

  function embedHTML(m) {
    if (m.type === "video" && m.embed === "youtube") {
      return `<iframe src="https://www.youtube-nocookie.com/embed/${m.embedId}" title="${m.title || ""}" allowfullscreen></iframe>`;
    }
    if (m.type === "video" && m.embed === "vimeo") {
      return `<iframe src="https://player.vimeo.com/video/${m.embedId}" title="${m.title || ""}" allowfullscreen></iframe>`;
    }
    if (m.type === "video") {
      return `<video src="${m.src}" controls playsinline preload="metadata"></video>`;
    }
    if (m.type === "pdf") {
      return `<iframe src="${m.src}" title="${m.title || ""}"></iframe>`;
    }
    return `<img src="${m.src}" alt="${m.title || ""}">`;
  }

  function show() {
    const m = items[index];
    if (!m) return;
    content().innerHTML = m.src || m.embedId
      ? embedHTML(m)
      : `<p>File not yet added: ${m.title || "untitled"}</p>`;
    const img = content().querySelector("img");
    if (img) {
      img.addEventListener("error", () => { img.replaceWith(Object.assign(document.createElement("p"), { textContent: "Image file missing." })); });
      img.addEventListener("click", () => img.classList.toggle("zoomed"));
    }
    const dl = m.download && m.src ? ` · <a href="${m.src}" download style="color:#d4b483">Download</a>` : "";
    caption().innerHTML = `${m.title || ""}${m.description ? " — " + m.description : ""}${dl}`;
  }

  function open(list, i = 0) {
    items = list; index = i;
    root().hidden = false;
    document.body.style.overflow = "hidden";
    show();
    root().querySelector(".lb-close").focus();
  }
  function close() {
    root().hidden = true;
    content().innerHTML = "";
    document.body.style.overflow = "";
  }
  const step = (d) => { index = (index + d + items.length) % items.length; show(); };

  document.addEventListener("DOMContentLoaded", () => {
    root().querySelector(".lb-close").addEventListener("click", close);
    root().querySelector(".lb-prev").addEventListener("click", () => step(-1));
    root().querySelector(".lb-next").addEventListener("click", () => step(1));
    root().addEventListener("click", (e) => { if (e.target === root()) close(); });
    document.addEventListener("keydown", (e) => {
      if (root().hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
  });

  return { open, close };
})();
