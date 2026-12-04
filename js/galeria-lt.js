(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  function render(data) {
    const { byId, hide, escapeHtml, cssUrl } = ns.helpers;
    const list = byId("gallery-list");
    ns.state.galleryItems = (data.imagenes.galeria || [])
      .map(item => typeof item === "string" ? item : (item?.src || item?.imagen || item?.foto || ""))
      .filter(Boolean);

    if (!list || !ns.state.galleryItems.length) return hide("galeria");

    const galleryLayout = buildGalleryLayout(ns.state.galleryItems.length);

    list.innerHTML = ns.state.galleryItems.map((src, index) => {
      const layout = galleryLayout[index] || { rowSize: 1, rowIndex: index, slot: 0 };
      const motion = getGalleryMotion(layout);
      const sizeClass = layout.rowSize === 1 ? "is-gallery-wide" : "is-gallery-tile";
      return `
      <button class="gallery-item ${sizeClass}" type="button" data-index="${index}" data-gallery-row="${layout.rowIndex}" data-gallery-slot="${layout.slot}" data-gallery-x="${motion.x}" data-gallery-y="${motion.y}" data-gallery-rot="${motion.rot}" style="--gallery-origin:${motion.origin}">
        <img src="${escapeHtml(src)}" alt="Foto ${index + 1} de ${escapeHtml(data.nombre)}" loading="lazy">
      </button>
    `;
    }).join("");

    list.querySelectorAll(".gallery-item").forEach(button => {
      const index = Number(button.dataset.index || 0);
      if (ns.state.galleryItems[index]) button.style.setProperty("--gallery-src", cssUrl(ns.state.galleryItems[index]));
      const startX = Number(button.dataset.galleryX || 0);
      const startY = Number(button.dataset.galleryY || 0);
      const startRot = Number(button.dataset.galleryRot || 0);
      button.style.setProperty("--gallery-x", `${startX}%`);
      button.style.setProperty("--gallery-y", `${startY}px`);
      button.style.setProperty("--gallery-rot", `${startRot}deg`);
      button.style.setProperty("--gallery-opacity", "0.62");
      button.style.setProperty("--gallery-scale", "0.97");
      button.addEventListener("click", () => ns.lightbox?.open?.(index));
    });

    initGalleryScrollMotion(list);
  }

  function buildGalleryLayout(total) {
    const firstPattern = [1, 2, 2, 1, 2, 1];
    const repeatPattern = [2, 2, 1, 2, 1];
    const layout = [];
    let rowIndex = 0;
    let itemIndex = 0;
    let tileGroupIndex = 0;
    let wideGroupIndex = 0;
    let pattern = firstPattern;

    while (itemIndex < total) {
      for (const requestedSize of pattern) {
        if (itemIndex >= total) break;
        const remaining = total - itemIndex;
        const rowSize = Math.min(requestedSize, remaining);
        const isPairRow = requestedSize === 2 && rowSize === 2;
        const visualSize = isPairRow ? 2 : 1;
        const groupIndex = isPairRow ? tileGroupIndex++ : wideGroupIndex++;
        for (let slot = 0; slot < rowSize; slot += 1) {
          layout[itemIndex + slot] = { rowIndex, rowSize: visualSize, slot, groupIndex };
        }
        itemIndex += rowSize;
        rowIndex += 1;
      }
      pattern = repeatPattern;
    }

    return layout;
  }

  function getGalleryMotion(layout) {
    if (layout.rowSize === 2) {
      const fromTop = layout.groupIndex % 2 === 1;
      const side = layout.slot === 0 ? -1 : 1;
      const rotSign = side * (fromTop ? 1 : -1);
      return {
        x: side * 18,
        y: fromTop ? -28 : 28,
        rot: rotSign * 18,
        origin: `${side < 0 ? "left" : "right"} ${fromTop ? "top" : "bottom"}`
      };
    }

    const side = layout.groupIndex % 2 === 0 ? -1 : 1;
    return {
      x: side * 24,
      y: 0,
      rot: side * 10,
      origin: side < 0 ? "left center" : "right center"
    };
  }

  function initGalleryScrollMotion(root) {
    const items = Array.from(root?.querySelectorAll(".gallery-item") || []).map(node => ({
      node,
      x: Number(node.dataset.galleryX || 0),
      y: Number(node.dataset.galleryY || 0),
      current: 0
    }));
    if (!items.length) return;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      items.forEach(({ node }) => {
        node.style.setProperty("--gallery-x", "0%");
        node.style.setProperty("--gallery-y", "0px");
        node.style.setProperty("--gallery-rot", "0deg");
        node.style.setProperty("--gallery-opacity", "1");
        node.style.setProperty("--gallery-scale", "1");
        node.style.setProperty("--gallery-blur", "0px");
      });
      return;
    }

    const clamp = value => Math.min(1, Math.max(0, value));
    const styles = root ? getComputedStyle(root) : null;
    const readRatio = (name, fallback) => {
      const ratio = Number.parseFloat(styles?.getPropertyValue(name));
      return Number.isFinite(ratio) ? clamp(ratio) : fallback;
    };
    let motionStartRatio = readRatio("--gallery-motion-start", 0.76);
    let motionEndRatio = readRatio("--gallery-motion-end", 0.18);
    if (motionStartRatio <= motionEndRatio) {
      motionStartRatio = 0.76;
      motionEndRatio = 0.18;
    }
    let raf = 0;
    const easeOut = value => 1 - Math.pow(1 - value, 3);

    const render = () => {
      raf = 0;
      const height = window.innerHeight || document.documentElement.clientHeight || 1;
      const start = height * motionStartRatio;
      const end = height * motionEndRatio;
      let keepAnimating = false;

      items.forEach(item => {
        const rect = item.node.getBoundingClientRect();
        const target = clamp((start - rect.top) / (start - end));
        item.current += (target - item.current) * 0.075;
        if (Math.abs(target - item.current) > 0.003) keepAnimating = true;

        const progress = easeOut(item.current);
        const rest = 1 - progress;
        item.node.style.setProperty("--gallery-x", `${(item.x * rest).toFixed(2)}%`);
        item.node.style.setProperty("--gallery-y", `${(item.y * rest).toFixed(2)}px`);
        item.node.style.setProperty("--gallery-rot", `${(Number(item.node.dataset.galleryRot || 0) * rest).toFixed(2)}deg`);
        item.node.style.setProperty("--gallery-opacity", (0.62 + progress * 0.38).toFixed(3));
        item.node.style.setProperty("--gallery-scale", (0.97 + progress * 0.03).toFixed(3));
        item.node.style.setProperty("--gallery-blur", `${(rest * 0.9).toFixed(2)}px`);
      });

      if (keepAnimating) raf = requestAnimationFrame(render);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("invitacionAbierta", schedule);
  }

  ns.secciones.galeria = { render };
})();
