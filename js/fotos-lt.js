(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  function render(data) {
    renderStoryPhoto(data);
    renderMemoryStrip(data);
  }

  function renderStoryPhoto(data) {
    const { cssUrl } = ns.helpers;
    const story = document.querySelector(".story-photo");
    if (!story) return;
    const image = story.querySelector("img");
    const text = story.querySelector("span");
    const src = data.imagenes.destacada || image?.getAttribute("src") || "";
    if (image && src) {
      image.src = src;
      image.alt = `Retrato destacado de ${data.nombre}`;
      story.style.setProperty("--story-src", cssUrl(src));
    }
    if (text && data.imagenes.destacadaTexto) text.textContent = data.imagenes.destacadaTexto;
  }

  function renderMemoryStrip(data) {
    const { escapeHtml, cssUrl } = ns.helpers;
    const memory = document.querySelector(".memory-strip");
    if (!memory) return;
    const franja = Array.isArray(data.imagenes.franja) && data.imagenes.franja.length
      ? data.imagenes.franja
      : [data.imagenes.recuerdo].filter(Boolean);

    if (!franja.length) {
      memory.hidden = true;
      return;
    }

    memory.innerHTML = franja.map((src, index) => `
      <img src="${escapeHtml(src)}" alt="Momento ${index + 1} de ${escapeHtml(data.nombre)}" loading="lazy">
    `).join("");
    memory.style.setProperty("--memory-src", cssUrl(franja[0]));
  }

  ns.secciones.fotos = { render, renderStoryPhoto, renderMemoryStrip };
})();
