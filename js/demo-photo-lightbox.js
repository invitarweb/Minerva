(() => {
  "use strict";

  const imageSelector = "[data-zoom-photo], #foto-portada, #foto-destacada, #foto-recuerdo-vestimenta, #recuerdo-foto, #hero-emblema, #recuerdo-img, #ubicaciones-lista img, .event-card-media img, .location-card img, .story-photo img, .memory-strip img" + (document.body?.dataset.zoomHeroPhoto === "true" ? ", #hero-image" : "");
  const containerSelector = ".portrait-frame, .memory-strip, .memory-card, .event-card-media, .story-photo";
  let dialog;
  let image;
  let previousFocus;

  function prepareImages() {
    document.querySelectorAll(imageSelector).forEach((item) => {
      if (!item.getAttribute("src") || item.dataset.demoPhotoReady) return;
      item.dataset.demoPhotoReady = "true";
      item.tabIndex = 0;
      item.setAttribute("role", "button");
      item.setAttribute("aria-label", `Ampliar ${item.alt || "imagen"}`);
    });
  }

  function ensureDialog() {
    if (dialog) return;
    dialog = document.createElement("dialog");
    dialog.className = "demo-photo-lightbox";
    dialog.setAttribute("aria-label", "Imagen ampliada");
    dialog.innerHTML = '<button type="button" aria-label="Cerrar imagen">×</button><img alt="">';
    document.body.appendChild(dialog);
    image = dialog.querySelector("img");
    dialog.querySelector("button").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      image.removeAttribute("src");
      document.body.classList.remove("lightbox-open");
      previousFocus?.focus();
    });
  }

  function open(item) {
    if (!item?.currentSrc && !item?.src) return;
    ensureDialog();
    previousFocus = item;
    image.src = item.currentSrc || item.src;
    image.alt = item.alt || "Imagen ampliada";
    document.body.classList.add("lightbox-open");
    dialog.showModal();
  }

  document.addEventListener("click", (event) => {
    const container = event.target.closest?.(containerSelector);
    const item = event.target.closest?.(imageSelector) || container?.querySelector(imageSelector);
    if (item) open(item);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const item = event.target.closest?.(imageSelector);
    if (!item) return;
    event.preventDefault();
    open(item);
  });
  document.addEventListener("DOMContentLoaded", () => {
    prepareImages();
    new MutationObserver(prepareImages).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src"]
    });
  });
})();
