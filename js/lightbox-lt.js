(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};

  function setup() {
    const { byId } = ns.helpers;
    byId("lightbox-close")?.addEventListener("click", close);
    byId("lightbox-prev")?.addEventListener("click", () => open((ns.state.galleryIndex || 0) - 1));
    byId("lightbox-next")?.addEventListener("click", () => open((ns.state.galleryIndex || 0) + 1));
    byId("lightbox")?.addEventListener("click", event => {
      if (event.target.id === "lightbox") close();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") close();
      if (!byId("lightbox")?.hidden && event.key === "ArrowLeft") open((ns.state.galleryIndex || 0) - 1);
      if (!byId("lightbox")?.hidden && event.key === "ArrowRight") open((ns.state.galleryIndex || 0) + 1);
    });
    if (document.body.dataset.swipeGallery === "true") {
      const lightbox = byId("lightbox");
      let startX = null;
      lightbox?.addEventListener("touchstart", event => {
        startX = event.touches[0]?.clientX ?? null;
      }, { passive: true });
      lightbox?.addEventListener("touchend", event => {
        if (startX === null) return;
        const distance = (event.changedTouches[0]?.clientX ?? startX) - startX;
        startX = null;
        if (Math.abs(distance) > 45) open((ns.state.galleryIndex || 0) + (distance < 0 ? 1 : -1));
      }, { passive: true });
    }
  }

  function open(index) {
    const { byId, setImage } = ns.helpers;
    const items = ns.state.galleryItems || [];
    if (!items.length) return;
    ns.state.galleryIndex = (index + items.length) % items.length;
    setImage("lightbox-image", items[ns.state.galleryIndex]);
    byId("lightbox").hidden = false;
    document.body.classList.add("lightbox-open");
  }

  function close() {
    const { byId } = ns.helpers;
    byId("lightbox").hidden = true;
    byId("lightbox-image")?.removeAttribute("src");
    document.body.classList.remove("lightbox-open");
  }

  ns.lightbox = { setup, open, close };
})();
