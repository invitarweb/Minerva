(() => {
  const ua = navigator.userAgent || "";
  const isIphone = /iPhone|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) <= 820);
  if (!isIphone) return;
  document.documentElement.classList.add("is-iphone");
  document.body.classList.add("is-iphone");
  const setHeight = () => {
    const h = window.visualViewport?.height || window.innerHeight;
    document.documentElement.style.setProperty("--app-height", h + "px");
  };
  setHeight();
  window.addEventListener("resize", setHeight, { passive: true });
  window.addEventListener("orientationchange", () => setTimeout(setHeight, 120), { passive: true });
  window.visualViewport?.addEventListener("resize", setHeight, { passive: true });
  document.addEventListener("gesturestart", event => event.preventDefault(), { passive: false });
})();
