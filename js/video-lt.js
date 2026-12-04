(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};

  function setup(data) {
    const { byId } = ns.helpers;
    const wrapper = byId("video-backdrop");
    const video = byId("video-player");
    const src = data.video.src || "";
    let shouldResume = false;

    if (!wrapper || !video || data.video.activo === false || !src) {
      wrapper?.classList.add("is-disabled");
      return;
    }

    video.src = src;
    video.load();
    video.play().catch(() => {});

    const pauseVideo = () => {
      shouldResume = !video.paused;
      video.pause();
    };
    const resumeVideo = () => {
      if (!shouldResume || document.hidden) return;
      video.play().catch(() => {});
      shouldResume = false;
    };

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) pauseVideo();
      else resumeVideo();
    });
    window.addEventListener("pagehide", pauseVideo);
    window.addEventListener("blur", () => {
      window.setTimeout(() => {
        if (document.hidden || document.visibilityState === "hidden") pauseVideo();
      }, 250);
    });
  }

  ns.video = { setup };
})();
