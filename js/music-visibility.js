(() => {
  "use strict";

  const pausedOnExit = new Set();
  const isAway = () => document.hidden || document.visibilityState === "hidden" || !document.hasFocus();

  function pauseMusic() {
    document.querySelectorAll("audio").forEach((audio) => {
      if (audio.paused || audio.ended) return;
      pausedOnExit.add(audio);
      audio.pause();
    });
  }

  function resumeMusic() {
    if (isAway()) return;
    for (const audio of pausedOnExit) {
      pausedOnExit.delete(audio);
      if (!audio.isConnected || !audio.paused || audio.ended) continue;
      try {
        audio.play()?.catch?.(() => {});
      } catch (_) {}
    }
  }

  document.addEventListener("play", (event) => {
    if (!(event.target instanceof HTMLAudioElement) || !isAway()) return;
    pausedOnExit.add(event.target);
    event.target.pause();
  }, true);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseMusic();
    else resumeMusic();
  });
  window.addEventListener("pagehide", pauseMusic);
  window.addEventListener("pageshow", resumeMusic);
  window.addEventListener("blur", pauseMusic);
  window.addEventListener("focus", resumeMusic);
})();
