(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};

  function setup(data) {
    const { byId, setText } = ns.helpers;
    const envelope = byId("opening-envelope");
    const button = byId("open-invitation");
    const video = byId("entrada-video");
    const posterFrame = byId("entrada-primer-frame") || envelope?.querySelector(".entry-poster-frame");
    const invitation = byId("invitation");
    const entrada = data.entrada || {};
    const sobre = data.sobre || {};
    const useEnvelope = sobre.activo !== false && !ns.state.preview;
    const entryVideo = firstText(entrada.video, entrada.src, video?.getAttribute("src"));
    const entryPoster = firstText(entrada.poster, posterFrame?.getAttribute("src"), video?.getAttribute("poster"));
    const hasEntryVideo = Boolean(video && entryVideo);
    let opened = false;
    let videoStarted = false;
    let fallbackTimer = 0;

    bindEntryViewportHeight();
    setText("envelope-kicker", sobre.kicker || "Invitación XV");
    setText("envelope-hint", sobre.hint || "Toca para abrir");
    setText("seal-initial", data.nombre.charAt(0).toUpperCase());
    setText("entrada-boton", firstText(entrada.boton, sobre.boton, sobre.hint, "Abrir invitación"));

    if (video) {
      if (entryVideo) video.setAttribute("src", entryVideo);
      if (entryPoster) video.setAttribute("poster", entryPoster);
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.removeAttribute("controls");
    }

    if (hasEntryVideo) {
      envelope?.classList.add("has-entry-video");
    } else {
      envelope?.classList.remove("has-entry-video");
    }

    if (posterFrame && entryPoster) {
      posterFrame.setAttribute("src", entryPoster);
    }

    envelope?.classList.remove("is-entry-loading");

    const hidePosterFrame = () => {
      if (!posterFrame) return;
      posterFrame.hidden = true;
      posterFrame.style.display = "none";
    };

    const open = () => {
      if (opened) return;
      opened = true;
      window.clearTimeout(fallbackTimer);
      hidePosterFrame();
      envelope?.classList.remove("is-video-playing");
      video?.pause?.();
      if (invitation) invitation.hidden = false;
      document.body.classList.add("is-open");
      document.body.style.overflow = "";
      window.dispatchEvent(new Event("entradaInteraccion"));
      window.dispatchEvent(new Event("invitacionAbierta"));
      window.dispatchEvent(new Event("sobreAbierto"));
      ns.musica?.tryPlay?.();
      hideEnvelope(envelope, 720);
    };

    ns.overlay.open = open;

    if (!useEnvelope) {
      hideEnvelope(envelope, 0);
      open();
      return;
    }

    const startEntry = () => {
      if (opened || videoStarted) return;
      if (!video || !firstText(video.getAttribute("src"), entryVideo)) {
        open();
        return;
      }

      videoStarted = true;
      hidePosterFrame();
      envelope?.classList.add("is-video-playing");
      window.dispatchEvent(new Event("entradaInteraccion"));
      ns.musica?.tryPlay?.();

      try {
        video.currentTime = 0;
      } catch (_) {}

      video.addEventListener("ended", open, { once: true });
      video.addEventListener("error", open, { once: true });
      fallbackTimer = window.setTimeout(open, 8500);

      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(open);
      }
    };

    button?.addEventListener("click", startEntry);
    envelope?.addEventListener("click", event => {
      if (event.target.closest("#music-toggle, [data-music]")) return;
      startEntry();
    });
    envelope?.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") startEntry();
    });
  }

  function hideEnvelope(envelope, delay) {
    if (!envelope) return;
    envelope.setAttribute("aria-hidden", "true");
    envelope.style.pointerEvents = "none";
    envelope.classList.add("is-leaving");
    window.setTimeout(() => {
      envelope.hidden = true;
      envelope.style.display = "none";
    }, delay);
  }

  function firstText(...values) {
    return values.find(value => typeof value === "string" && value.trim())?.trim() || "";
  }

  function bindEntryViewportHeight() {
    const root = document.documentElement;
    const update = () => {
      const viewport = window.visualViewport;
      const height = Math.ceil(viewport?.height || window.innerHeight || document.documentElement.clientHeight || 0);
      if (height > 0) root.style.setProperty("--entry-viewport-height", `${height}px`);
    };

    update();
    window.visualViewport?.addEventListener("resize", update);
    window.visualViewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", () => window.setTimeout(update, 120));
  }

  ns.overlay = { setup, open: null };
})();
