(() => {
  if (!/Android/i.test(navigator.userAgent || "")) return;
  document.documentElement.classList.add("is-android");
  document.body.classList.add("is-android");
  const setHeight = () => {
    const h = window.visualViewport?.height || window.innerHeight;
    document.documentElement.style.setProperty("--app-height", h + "px");
  };
  setHeight();
  window.addEventListener("resize", setHeight, { passive: true });
  window.visualViewport?.addEventListener("resize", setHeight, { passive: true });
})();
