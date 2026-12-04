(() => {
  let shell;
  let stage;
  let resizeObserver;

  function getViewportSize() {
    const vv = window.visualViewport;
    return {
      width: Math.max(320, vv ? vv.width : window.innerWidth),
      height: Math.max(568, vv ? vv.height : window.innerHeight)
    };
  }

  function isDesktopPhonePreview(width, height) {
    return width >= 768 && width > height;
  }

  function updatePreviewVars() {
    const { width, height } = getViewportSize();
    const desktopPreview = isDesktopPhonePreview(width, height);
    const root = document.documentElement;
    const isPc = !/android|iphone|ipad|ipod/i.test(navigator.userAgent || "");
    root.classList.toggle("is-pc", isPc);
    document.body.classList.toggle("is-pc", isPc);

    let previewWidth = width;
    let previewHeight = height;
    let previewScale = 1;

    if (desktopPreview) {
      const chromeMargin = 36;
      previewWidth = Math.min(430, ((height - chromeMargin) * 9) / 16, width - chromeMargin);
      previewHeight = Math.min(height - chromeMargin, (previewWidth * 16) / 9);
      previewScale = previewWidth / width;
    }

    root.style.setProperty("--preview-width", `${previewWidth}px`);
    root.style.setProperty("--preview-height", `${previewHeight}px`);
    root.style.setProperty("--preview-scale", String(previewScale));
    document.body.classList.toggle("desktop-phone-preview", desktopPreview);
  }

  function updateShellHeight() {
    if (!shell || !stage) return;
    if (!document.body.classList.contains("desktop-phone-preview")) {
      shell.style.height = "auto";
      return;
    }
    const scale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--preview-scale")) || 1;
    const scaledHeight = Math.ceil(stage.scrollHeight * scale);
    const minHeight = Math.ceil(parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--preview-height")) || window.innerHeight || 568);
    shell.style.height = `${Math.max(scaledHeight, minHeight)}px`;
  }

  function refreshPreview() {
    updatePreviewVars();
    updateShellHeight();
  }

  function initPreview() {
    shell = document.querySelector(".phone-preview-shell");
    stage = document.querySelector(".phone-preview-stage");
    refreshPreview();
    if ("ResizeObserver" in window && stage) {
      resizeObserver = new ResizeObserver(() => updateShellHeight());
      resizeObserver.observe(stage);
    }
    setTimeout(updateShellHeight, 120);
    setTimeout(updateShellHeight, 800);
  }

  window.addEventListener("DOMContentLoaded", initPreview, { once: true });
  window.addEventListener("load", refreshPreview);
  window.addEventListener("resize", refreshPreview);
  window.addEventListener("orientationchange", () => {
    setTimeout(refreshPreview, 80);
    setTimeout(refreshPreview, 420);
  });
  window.addEventListener("invitacionAbierta", refreshPreview);
  window.addEventListener("sobreAbierto", refreshPreview);

  if ("MutationObserver" in window) {
    const observer = new MutationObserver(() => refreshPreview());
    window.addEventListener("DOMContentLoaded", () => {
      const main = document.getElementById("contenido-principal") || document.getElementById("invitation");
      if (main) observer.observe(main, { attributes: true, childList: true, subtree: true, attributeFilter: ["hidden", "class", "style"] });
      if (document.body) observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    }, { once: true });
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", refreshPreview);
    window.visualViewport.addEventListener("scroll", refreshPreview);
  }
})();
