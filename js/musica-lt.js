(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  const openSelectors = [
    "#opening-envelope",
    "#open-invitation",
    "#entrada",
    "[data-open]",
    ".envelope-card",
    ".envelope-panel",
    ".overlay-card",
    ".open-seal",
    ".seal-control",
    ".seal-button"
  ];
  const openEvents = ["pointerdown", "touchstart", "touchend", "click"];
  const toggleEvents = ["pointerdown", "touchstart", "click"];
  const state = {
    audio: null,
    toggle: null,
    buttonBound: null,
    audioBound: null,
    openBound: false,
    lifecycleBound: false,
    userPaused: false,
    lastToggleAt: 0,
    lastPlayError: null
  };

  function setup(data) {
    const music = data?.musica || {};
    const audio = findAudio();
    const toggle = findToggle();
    const src = music.src || "";

    if (!audio || !toggle || music.activo === false || !src) {
      if (toggle) toggle.hidden = true;
      return;
    }

    state.audio = audio;
    state.toggle = toggle;
    configureAudio(audio, src);
    toggle.hidden = false;

    bindToggle();
    bindAudio();
    bindOpenUnlock();
    bindLifecycle();
    updateState();
  }

  function findAudio() {
    return byId("music") || document.querySelector("audio");
  }

  function findToggle() {
    return byId("music-toggle") || document.querySelector("[data-music]");
  }

  function byId(id) {
    return ns.helpers?.byId?.(id) || document.getElementById(id);
  }

  function configureAudio(audio, src) {
    if (audio.getAttribute("src") !== src) {
      audio.src = src;
      try {
        audio.load();
      } catch (_) {}
    }

    audio.loop = true;
    audio.preload = "auto";
    audio.autoplay = false;
    audio.removeAttribute("autoplay");
    audio.muted = false;
    if (audio.volume === 0) audio.volume = 1;
  }

  function bindToggle() {
    const toggle = state.toggle;
    if (!toggle || state.buttonBound === toggle) return;

    const onToggle = () => {
      const now = Date.now();
      if (now - state.lastToggleAt < 450) return;
      state.lastToggleAt = now;
      toggleMusic();
    };

    toggleEvents.forEach(eventName => {
      toggle.addEventListener(eventName, onToggle, { passive: true });
    });
    state.buttonBound = toggle;
  }

  function bindAudio() {
    const audio = state.audio;
    if (!audio || state.audioBound === audio) return;

    audio.addEventListener("play", updateState);
    audio.addEventListener("pause", updateState);
    audio.addEventListener("ended", updateState);
    state.audioBound = audio;
  }

  function bindOpenUnlock() {
    if (state.openBound) return;

    const targets = Array.from(document.querySelectorAll(openSelectors.join(",")));
    const unlock = () => {
      state.userPaused = false;
      play({ respectUserPause: false });
    };

    targets.forEach(target => {
      openEvents.forEach(eventName => {
        target.addEventListener(eventName, unlock, { capture: true, passive: true });
      });
    });

    window.addEventListener("entradaInteraccion", () => play());
    window.addEventListener("sobreAbierto", () => play());
    window.addEventListener("invitacionAbierta", () => play());
    state.openBound = true;
  }

  function bindLifecycle() {
    if (state.lifecycleBound) return;

    document.addEventListener("visibilitychange", () => {
      if (isHidden()) pause(false);
    });
    window.addEventListener("pagehide", () => pause(false));
    state.lifecycleBound = true;
  }

  function isHidden() {
    return document.hidden || document.visibilityState === "hidden";
  }

  function toggleMusic() {
    const audio = state.audio || findAudio();
    if (!audio) return Promise.resolve(false);

    if (audio.paused) {
      state.userPaused = false;
      return play({ respectUserPause: false });
    }

    return pause(true);
  }

  function tryPlay() {
    return play();
  }

  function play(options = {}) {
    const audio = state.audio || findAudio();
    const respectUserPause = options.respectUserPause !== false;

    if (!audio || !audio.src || isHidden()) {
      updateState();
      return Promise.resolve(false);
    }

    if (respectUserPause && state.userPaused) {
      updateState();
      return Promise.resolve(false);
    }

    audio.muted = false;
    if (audio.volume === 0) audio.volume = 1;

    if (!audio.paused) {
      updateState();
      return Promise.resolve(true);
    }

    state.lastPlayError = null;
    const playPromise = audio.play();
    if (!playPromise || typeof playPromise.then !== "function") {
      updateState();
      return Promise.resolve(!audio.paused);
    }

    return playPromise.then(() => {
      state.lastPlayError = null;
      updateState();
      return true;
    }).catch(error => {
      state.lastPlayError = error;
      updateState();
      return false;
    });
  }

  function pause(markUserPaused = true) {
    const audio = state.audio || findAudio();
    if (markUserPaused) state.userPaused = true;
    if (audio && !audio.paused) audio.pause();
    updateState();
    return Promise.resolve(false);
  }

  function updateState() {
    const audio = state.audio || findAudio();
    const toggle = state.toggle || findToggle();
    if (!audio || !toggle) return;

    const active = !audio.paused;
    toggle.classList.toggle("is-playing", active);
    toggle.classList.toggle("is-muted", !active);
    toggle.setAttribute("aria-pressed", String(active));
    toggle.setAttribute("aria-label", active ? "Pausar música" : "Activar música");

    if (state.lastPlayError) {
      toggle.dataset.audioBlocked = "true";
    } else {
      delete toggle.dataset.audioBlocked;
    }
  }

  ns.musica = { setup, tryPlay, play, pause, toggleMusic, updateState, update: updateState };
})();
