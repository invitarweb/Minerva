// ================================================
// MARK: MOTOR-LETI
// Orquestador: no contiene datos ni estilos de secciones.
// Cada bloque visual vive en js/secciones o js/logicas.
// ================================================

(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  const state = ns.state = ns.state || {};
  const params = new URLSearchParams(window.location.search);

  const defaultSections = {
    hero: true,
    heroFoto: true,
    fecha: true,
    mensaje: true,
    fotoDestacada: true,
    familia: true,
    ubicaciones: true,
    itinerario: true,
    regalos: true,
    vestimenta: true,
    notas: true,
    informacion: true,
    galeria: true,
    buzon: true,
    confirmacion: true,
    final: true
  };

  const sectionTargets = {
    hero: ["#inicio"],
    heroFoto: [".hero-media"],
    fecha: ["#fecha"],
    mensaje: ["#mensaje"],
    fotoDestacada: [".story-photo", ".memory-strip"],
    familia: ["#familia"],
    ubicaciones: ["#ubicaciones"],
    itinerario: ["#itinerario"],
    regalos: ["#regalos"],
    vestimenta: ["#vestimenta"],
    informacion: ["#informacion"],
    galeria: ["#galeria"],
    buzon: ["#buzon"],
    confirmacion: ["#confirmacion"],
    final: ["#cierre"]
  };

  state.preview = params.get("preview") === "1";
  state.capture = params.get("capture") === "1";
  state.galleryItems = state.galleryItems || [];
  state.galleryIndex = state.galleryIndex || 0;

  if (state.capture) activateCaptureMode();

  document.addEventListener("DOMContentLoaded", start);

  async function start() {
    try {
      const config = prepareRenderConfig(await loadLocalConfig());
      state.config = config;

      ns.meta.apply(config);
      applyMetaFromJson(config);
      applyGuiaRosa(config);
      ns.overlay.setup(config);
      ns.video.setup(config);
      ns.musica.setup(config);

      renderIf("hero", () => ns.secciones.hero.render(config), () => cleanHeroPhoto());
      renderIf("fecha", () => ns.secciones.reloj?.render?.(config));
      renderIf("mensaje", () => ns.secciones.intro.render(config));
      renderIf("fotoDestacada", () => ns.secciones.fotos.render(config), () => hidePhotoSections());
      renderIf("familia", () => ns.secciones.familia.render(config));
      renderIf("ubicaciones", () => ns.secciones.ubicaciones.render(config), () => cleanLocations());
      renderIf("itinerario", () => ns.secciones.itinerario.render(config));
      renderIf("regalos", () => ns.secciones.regalos.render(config));
      renderIf("vestimenta", () => ns.secciones.vestimenta.render(config));
      renderIf("galeria", () => ns.secciones.galeria.render(config), () => cleanGallery());
      renderIf("informacion", () => ns.secciones.informacion.render(config));
      renderIf("buzon", () => ns.secciones.buzon.render(config));
      renderIf("confirmacion", () => ns.secciones.confirmacion.render(config));
      renderIf("final", () => ns.secciones.cierre.render(config));
      ns.secciones.credito.render(config);

      applyLabels(config);
      const visibility = applySectionVisibility(config);
      cleanLocationCardsWithoutUrl();
      if (visibility.galeria) ns.lightbox.setup();
      ns.reveal.setup();
      setupAutoScroll(config);
      window.dispatchEvent(new CustomEvent("demo:ready", { detail: { ...config, __visibility: visibility } }));
    } catch (error) {
      console.error(error);
      document.body.classList.add("data-error");
    }
  }

  async function loadLocalConfig() {
    try {
      const inline = document.getElementById("objeto-xv");
      let json;
      if (inline) {
        json = JSON.parse(inline.textContent);
      } else {
        const response = await fetch(document.body.dataset.demoJson || "objeto-xv.json", { cache: "no-store" });
        if (!response.ok) throw new Error("No se pudo cargar objeto-xv.json");
        json = await response.json();
      }
      const raw = mergePageConfig(json);
      state.rawConfig = raw;

      const config = ns.datos.normalizeConfig(raw);
      attachEditableData(config, raw);
      return mergePageConfig(config);
    } catch (error) {
      console.warn("MARK: DATOS-LETI-LOCAL", error);
      return mergePageConfig(await ns.datos.loadConfig());
    }
  }

  function attachEditableData(config, raw) {
    config.__rawConfig = raw;
    config.respuestaFotos = raw?.respuestaFotos !== false;
    config.meta = raw?.meta || {};
    config.labels = raw?.labels || {};
    config.formulario = raw?.formulario || {};
    config.secciones = normalizeSections(raw?.secciones);
    config.guiaRosa = raw?.guiaRosa || config.guiaRosa;
    config.imagenes = normalizeImages(raw, config);
    config.ubicaciones = normalizeLocations(raw?.ubicaciones || config.ubicaciones);
  }

  function normalizeSections(secciones = {}) {
    const result = { ...defaultSections };
    if (!secciones || typeof secciones !== "object") return result;
    Object.keys(result).forEach((key) => {
      if (typeof secciones[key] === "boolean") result[key] = secciones[key];
    });
    return result;
  }

  function normalizeImages(raw, config) {
    const imagenes = raw?.imagenes || {};
    return {
      portada: firstText(imagenes.portada, config.imagenes?.portada),
      portadaAlt: firstText(imagenes.portadaAlt, `Foto principal de ${config.nombre}`),
      destacada: firstText(imagenes.destacada),
      destacadaAlt: firstText(imagenes.destacadaAlt, `Retrato destacado de ${config.nombre}`),
      destacadaTexto: firstText(imagenes.destacadaTexto),
      recuerdo: firstText(imagenes.recuerdo),
      franja: Array.isArray(imagenes.franja) ? imagenes.franja.filter(hasText) : [],
      galeria: Array.isArray(imagenes.galeria) ? imagenes.galeria.filter(hasText) : []
    };
  }

  function normalizeLocations(items) {
    if (!Array.isArray(items)) return [];
    return items.map((item, index) => {
      const tipo = normalizeTipo(item?.tipo, index);
      return {
        ...item,
        tipo,
        titulo: firstText(item?.titulo, tipo === "ceremonia" ? "Ceremonia" : "Recepcion"),
        activo: item?.activo !== false
      };
    }).filter((item) => item.activo !== false && (hasText(item.titulo) || hasText(item.lugar) || hasText(item.url)));
  }

  function normalizeTipo(value, index) {
    const text = String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (text.includes("ceremon") || index === 0) return "ceremonia";
    return "evento";
  }

  function prepareRenderConfig(config) {
    const copy = cloneData(config);
    if (!sectionActive(copy, "heroFoto")) {
      copy.imagenes.portada = "";
    }
    if (!sectionActive(copy, "fotoDestacada")) {
      copy.imagenes.destacada = "";
      copy.imagenes.recuerdo = "";
      copy.imagenes.franja = [];
    }
    if (!sectionActive(copy, "galeria")) {
      copy.imagenes.galeria = [];
    }
    if (!sectionActive(copy, "ubicaciones")) {
      copy.ubicaciones = [];
    }
    return copy;
  }

  function renderIf(key, render, cleanup) {
    if (sectionActive(state.config || {}, key)) {
      render?.();
      return;
    }
    cleanup?.();
    sectionTargets[key]?.forEach((selector) => {
      document.querySelectorAll(selector).forEach((node) => setVisible(node, false));
    });
  }

  function applyMetaFromJson(config) {
    const meta = config.meta || {};
    const title = firstText(meta.titulo, `${config.tituloEvento} - ${config.nombre}`);
    const description = firstText(meta.descripcion, config.metaDescripcion, config.frase, title);
    document.title = title;
    setAttr("meta-description", "content", description);
    setAttr("meta-theme-color", "content", meta.themeColor);
    setAttr("og-title", "content", firstText(meta.titulo, title));
    setAttr("og-description", "content", description);
    setAttr("og-image", "content", firstText(meta.imagen, config.imagenes?.portada));
    setAttr("og-image-secure-url", "content", firstText(meta.imagenSecureUrl, meta.imagen));
    setAttr("og-image-type", "content", meta.imagenTipo);
    setAttr("og-image-width", "content", meta.imagenAncho);
    setAttr("og-image-height", "content", meta.imagenAlto);
    setAttr("og-url", "content", firstText(meta.url, meta.canonical));
    setAttr("twitter-title", "content", firstText(meta.twitterTitulo, title));
    setAttr("twitter-description", "content", firstText(meta.twitterDescripcion, description));
    setAttr("twitter-image", "content", firstText(meta.twitterImagen, meta.imagen));
    setAttr("twitter-card", "content", firstText(meta.twitterCard, "summary_large_image"));
    setAttr("canonical-link", "href", firstText(meta.canonical, meta.url));
    setAttr("favicon-link", "href", meta.favicon);
  }

  function applyLabels(config) {
    const labels = config.labels || {};
    const formulario = config.formulario || {};
    setText("nav-ubicaciones", labels.navUbicaciones);
    setText("nav-itinerario", labels.navItinerario);
    setText("nav-confirmacion", labels.navConfirmacion);
    setText("intro-eyebrow", labels.introEyebrow);
    setText("familia-eyebrow", labels.familiaEyebrow);
    setText("ubicaciones-eyebrow", labels.ubicacionesEyebrow);
    setText("itinerario-eyebrow", labels.itinerarioEyebrow);
    setText("regalos-eyebrow", labels.regalosEyebrow);
    setText("vestimenta-eyebrow", labels.vestimentaEyebrow);
    setText("galeria-eyebrow", labels.galeriaEyebrow);
    setText("informacion-eyebrow", labels.informacionEyebrow);
    setText("buzon-eyebrow", labels.buzonEyebrow);
    setText("confirmacion-eyebrow", labels.confirmacionEyebrow);
    setText("final-eyebrow", labels.finalEyebrow);
    setText("wish-button", formulario.buzonBoton);
    setText("rsvp-attendance-yes", formulario.asistenciaSi);
    setText("rsvp-attendance-no", formulario.asistenciaNo);
    setText("rsvp-button", formulario.botonConfirmacion);
    setAttr("wish-message", "placeholder", formulario.buzonPlaceholder);
    setAttr("rsvp-name", "placeholder", formulario.nombrePlaceholder);
    setAttr("rsvp-name", "aria-label", formulario.nombrePlaceholder);
    setAttr("rsvp-guests", "aria-label", formulario.invitadosLabel);
    setAttr("rsvp-note", "placeholder", formulario.notaPlaceholder);
    setAttr("rsvp-note", "aria-label", formulario.notaPlaceholder);
    setAttr("open-invitation", "aria-label", firstText(config.sobre?.hint, labels.entradaBoton));
  }

  function applySectionVisibility(config) {
    const visibility = {};
    Object.keys(sectionTargets).forEach((key) => {
      const visible = sectionActive(config, key);
      visibility[key] = visible;
      sectionTargets[key].forEach((selector) => {
        document.querySelectorAll(selector).forEach((node) => setVisible(node, visible));
      });
    });

    if (!visibility.heroFoto) cleanHeroPhoto();
    document.getElementById("inicio")?.classList.toggle("hero-sin-foto", !visibility.heroFoto);
    if (!visibility.fotoDestacada) hidePhotoSections();
    if (!visibility.galeria) cleanGallery();
    if (!visibility.ubicaciones) cleanLocations();
    updateNavigation(visibility);
    return visibility;
  }

  function sectionActive(config, key) {
    const secciones = config?.secciones || {};
    if (secciones[key] === false) return false;
    if (key === "informacion" && secciones.notas === false) return false;
    switch (key) {
      case "hero":
        return true;
      case "heroFoto":
        return hasText(config?.imagenes?.portada);
      case "fecha":
        return hasText(config?.fecha) || Boolean(config?.reloj);
      case "mensaje":
        return hasText(config?.introTitulo) || hasText(config?.introTexto);
      case "fotoDestacada":
        return config?.respuestaFotos !== false && collectPhotoSources([config?.imagenes?.destacada, config?.imagenes?.recuerdo, config?.imagenes?.franja]).length > 0;
      case "familia":
        return Array.isArray(config?.familia) && config.familia.length > 0;
      case "ubicaciones":
        return Array.isArray(config?.ubicaciones) && config.ubicaciones.length > 0;
      case "itinerario":
        return Array.isArray(config?.itinerario) && config.itinerario.length > 0;
      case "regalos":
        return hasGifts(config?.regalos);
      case "vestimenta":
        return Boolean(config?.vestimenta && (hasText(config.vestimenta.titulo) || hasText(config.vestimenta.texto)));
      case "informacion":
        return (Array.isArray(config?.informacion) && config.informacion.length > 0) || hasText(config?.hashtag);
      case "galeria":
        return config?.respuestaFotos !== false && Array.isArray(config?.imagenes?.galeria) && config.imagenes.galeria.length > 0;
      case "buzon":
        return config?.buzon?.activo !== false && hasText(config?.buzon?.telefono);
      case "confirmacion":
        return config?.confirmacion?.activo !== false && hasText(config?.confirmacion?.telefono);
      case "final":
        return hasText(config?.despedida) || hasText(config?.cierre?.nota);
      default:
        return true;
    }
  }

  function hasGifts(regalos) {
    if (!regalos || typeof regalos !== "object") return false;
    return Object.values(regalos).some((item) => item && typeof item === "object" && item.activo !== false);
  }

  function collectPhotoSources(value) {
    const sources = [];
    const add = (item) => {
      if (!item) return;
      if (Array.isArray(item)) {
        item.forEach(add);
        return;
      }
      if (typeof item === "object") {
        add(item.src || item.url || item.foto || item.imagen);
        return;
      }
      const text = String(item).trim();
      if (text) sources.push(text);
    };
    add(value);
    return sources;
  }

  function hidePhotoSections() {
    document.querySelectorAll(".story-photo, .memory-strip").forEach((node) => {
      node.querySelectorAll("img").forEach((img) => {
        img.removeAttribute("src");
        img.removeAttribute("srcset");
      });
      setVisible(node, false);
    });
  }

  function cleanHeroPhoto() {
    const img = document.getElementById("hero-image");
    document.getElementById("inicio")?.classList.add("hero-sin-foto");
    if (!img) return;
    img.removeAttribute("src");
    img.removeAttribute("srcset");
  }

  function cleanGallery() {
    state.galleryItems = [];
    const list = document.getElementById("gallery-list");
    if (list) list.innerHTML = "";
    const lightbox = document.getElementById("lightbox");
    if (lightbox) lightbox.hidden = true;
  }

  function cleanLocations() {
    const list = document.getElementById("locations-list");
    if (list) list.innerHTML = "";
  }

  function cleanLocationCardsWithoutUrl() {
    document.querySelectorAll('.location-card[href="#"]').forEach((card) => {
      card.removeAttribute("href");
      card.removeAttribute("target");
      card.removeAttribute("rel");
      card.setAttribute("role", "group");
    });
  }

  function updateNavigation(visibility) {
    setVisible(document.getElementById("nav-ubicaciones"), visibility.ubicaciones);
    setVisible(document.getElementById("nav-itinerario"), visibility.itinerario);
    setVisible(document.getElementById("nav-confirmacion"), visibility.confirmacion);
  }

  function setVisible(node, visible) {
    if (!node || state.preview) return;
    node.hidden = !visible;
    node.classList.toggle("esconder", !visible);
    if (visible) node.removeAttribute("aria-hidden");
    else node.setAttribute("aria-hidden", "true");
  }

  function applyGuiaRosa(config) {
    const section = document.getElementById("fecha");
    const guia = config.guiaRosa || {};
    const imagenes = guia.imagenes || {};
    if (!section || guia.activo === false) return;

    section.classList.add("reloj-guia-rosa");
    setCssVar(section, "--gr-bg", cssBackground(guia.fondo));

    const imageVars = {
      top: "--gr-img-top",
      guirnalda1: "--gr-img-guirnalda-1",
      guirnalda2: "--gr-img-guirnalda-2",
      guirnalda3: "--gr-img-guirnalda-3",
      guirnalda4: "--gr-img-guirnalda-4",
      reloj1: "--gr-img-reloj-1",
      reloj2: "--gr-img-reloj-2",
      reloj3: "--gr-img-reloj-3",
      reloj4: "--gr-img-reloj-4",
      ornamento: "--gr-img-ornamento"
    };

    Object.entries(imageVars).forEach(([key, cssVar]) => {
      setCssVar(section, cssVar, cssImage(imagenes[key]));
    });
  }

  function setText(id, value = "") {
    const node = document.getElementById(id);
    if (node) node.textContent = value || "";
  }

  function setAttr(id, attr, value) {
    const node = document.getElementById(id);
    if (!node) return;
    if (!hasText(value)) node.removeAttribute(attr);
    else node.setAttribute(attr, value);
  }

  function setCssVar(node, name, value) {
    if (value) node.style.setProperty(name, value);
  }

  function cssImage(value) {
    if (!value || String(value).trim() === "none") return "none";
    return ns.helpers.cssUrl(value);
  }

  function setupAutoScroll(data) {
    const options = data?.autoScroll || data?.__rawConfig?.autoScroll || {};
    if (options.activo !== true || state.capture) return;

    const root = () => document.scrollingElement || document.documentElement;
    const top = () => window.scrollY || root().scrollTop || 0;
    const max = () => Math.max(0, root().scrollHeight - innerHeight);
    const speed = Number.isFinite(options.velocidad) ? options.velocidad : 0.75;
    const delay = Number.isFinite(options.inicioMs) ? options.inicioMs : 900;
    const resumeDelay = Number.isFinite(options.reanudarMs) ? options.reanudarMs : 3600;
    let active = false;
    let paused = true;
    let touching = false;
    let target = 0;
    let timer = 0;
    let lastStep = 0;
    let resume = 0;
    let waitingBottom = false;
    let lastLimit = 0;

    const stop = () => {
      if (timer) cancelAnimationFrame(timer);
      timer = 0;
    };
    const showNotice = () => {
      if (options.aviso === false || document.querySelector(".auto-scroll-notice")) return;
      const notice = document.createElement("p");
      notice.className = "auto-scroll-notice";
      notice.setAttribute("role", "status");
      notice.textContent = "La invitación avanzará automáticamente. Toca la pantalla para pausarla.";
      document.body.append(notice);
      requestAnimationFrame(() => notice.classList.add("is-visible"));
      setTimeout(() => {
        notice.classList.remove("is-visible");
        setTimeout(() => notice.remove(), 260);
      }, 4600);
    };
    const blocked = () => touching || document.hidden || document.body.classList.contains("lightbox-open") || document.activeElement?.matches?.("input, textarea, select, [contenteditable='true']");
    const pause = (ms = resumeDelay) => {
      if (!active) return;
      paused = true;
      waitingBottom = false;
      stop();
      clearTimeout(resume);
      if (ms) resume = setTimeout(play, ms);
    };
    const waitForGrowingContent = () => {
      paused = true;
      waitingBottom = true;
      lastLimit = max();
      stop();
      clearTimeout(resume);
      resume = setTimeout(() => {
        if (waitingBottom && max() > lastLimit + 8) play();
      }, 1200);
    };
    const maybeResumeAfterGrowth = () => {
      if (!active || !waitingBottom || blocked() || max() <= lastLimit + 8) return;
      waitingBottom = false;
      target = top();
      play();
    };
    const tick = (now) => {
      timer = 0;
      if (!active || paused || blocked()) {
        stop();
        return;
      }
      // Avance por tiempo real: misma velocidad en pantallas de 60, 90 o 120 Hz.
      const elapsed = lastStep ? Math.min(now - lastStep, 64) : 16;
      lastStep = now;
      target = Math.max(target, top());
      const limit = max();
      if (target >= limit - 2) {
        waitForGrowingContent();
        return;
      }
      // Una sola escritura por cuadro, con decimales (en celulares avanza en subpíxeles).
      target = Math.min(limit, target + speed * (elapsed / 16));
      // Si otro script regresó scroll-behavior a smooth, cada paso se volvería animación y avanzaría a bloques.
      if (document.documentElement.style.scrollBehavior !== "auto") document.documentElement.style.scrollBehavior = "auto";
      scrollTo(0, target);
      timer = requestAnimationFrame(tick);
    };
    function play() {
      if (!active || blocked()) {
        pause(900);
        return;
      }
      waitingBottom = false;
      paused = false;
      document.documentElement.style.scrollBehavior = "auto";
      // MARK: AVANCE SINCRONIZADO - un paso por cuadro de pantalla (requestAnimationFrame).
      // Antes era setInterval(16ms): se desfasaba del refresco y daba tirones.
      lastStep = 0;
      // Al reanudar parte de donde está la página (la persona pudo subir con el dedo).
      if (!timer) target = top();
      if (!timer) timer = requestAnimationFrame(tick);
    }
    const startScroll = () => {
      if (active) return;
      active = true;
      showNotice();
      document.activeElement?.blur?.();
      if ("ResizeObserver" in window) {
        const observer = new ResizeObserver(maybeResumeAfterGrowth);
        observer.observe(document.body);
      }
      document.addEventListener("load", maybeResumeAfterGrowth, true);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        target = top();
        setTimeout(play, delay);
      }));
    };

    ["touchstart", "pointerdown"].forEach((name) => addEventListener(name, () => {
      touching = true;
      paused = true;
      stop();
      clearTimeout(resume);
    }, { passive: true }));
    ["touchend", "pointerup", "pointercancel"].forEach((name) => addEventListener(name, () => {
      touching = false;
      pause();
    }, { passive: true }));
    ["wheel", "keydown"].forEach((name) => addEventListener(name, () => pause(), { passive: true }));
    addEventListener("blur", () => pause(0));
    document.addEventListener("visibilitychange", () => document.hidden ? pause(0) : pause(900));
    addEventListener("invitacionAbierta", startScroll, { once: true });
    if (document.body.classList.contains("is-open")) startScroll();
  }

  function cssBackground(value) {
    const text = String(value || "").trim();
    if (!text) return "";
    if (/^url\(/i.test(text)) {
      const rawUrl = text.replace(/^url\((['"]?)(.*?)\1\)$/i, "$2");
      return ns.helpers.cssUrl(rawUrl);
    }
    return text;
  }

  function cloneData(data) {
    if (typeof structuredClone === "function") return structuredClone(data);
    return JSON.parse(JSON.stringify(data));
  }

  function firstText(...values) {
    const value = values.find((item) => hasText(item));
    return hasText(value) ? String(value).trim() : "";
  }

  function hasText(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  function activateCaptureMode() {
    document.documentElement.classList.add("capture-mode");
    document.body?.classList.add("capture-mode");
  }

  function readPageConfigFromHtml() {
    const body = document.body || {};
    const dataset = body.dataset || {};
    const metaContent = (id) => document.getElementById(id)?.getAttribute("content") || "";
    const linkHref = (id) => document.getElementById(id)?.getAttribute("href") || "";
    const title = document.querySelector("title")?.textContent?.trim() || "";
    const meta = {
      titulo: title,
      descripcion: metaContent("meta-description"),
      themeColor: metaContent("meta-theme-color"),
      imagen: metaContent("og-image"),
      imagenSecureUrl: metaContent("og-image-secure-url"),
      imagenTipo: metaContent("og-image-type"),
      imagenAncho: metaContent("og-image-width"),
      imagenAlto: metaContent("og-image-height"),
      url: metaContent("og-url"),
      canonical: linkHref("canonical-link"),
      twitterTitulo: metaContent("twitter-title"),
      twitterDescripcion: metaContent("twitter-description"),
      twitterImagen: metaContent("twitter-image"),
      twitterCard: metaContent("twitter-card"),
      favicon: linkHref("favicon-link") || linkHref("page-favicon")
    };

    return {
      tipoEvento: dataset.tipoEvento || "",
      tituloEvento: dataset.tituloEvento || "",
      nombre: dataset.nombre || "",
      numeroEvento: dataset.numeroEvento || "",
      respuestaFotos: dataset.respuestaFotos !== "false",
      meta,
      metaDescripcion: meta.descripcion
    };
  }

  function mergePageConfig(data, pageConfig = readPageConfigFromHtml()) {
    return {
      ...(data || {}),
      ...pageConfig,
      meta: pageConfig.meta,
      metaDescripcion: pageConfig.meta.descripcion
    };
  }

})();
