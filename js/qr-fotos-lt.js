(() => {
  "use strict";

  const HIDDEN_CLASS = "esconder";
  const DEFAULT_PASS_ICON = "pase.webp";
  let fallbackLoaded = false;

  document.addEventListener("DOMContentLoaded", () => {
    injectStyles();
    loadFallbackConfig().then(applyExtras);
  });

  window.addEventListener("demo:ready", (event) => {
    injectStyles();
    applyExtras(event.detail || {});
  });

  async function loadFallbackConfig() {
    if (fallbackLoaded) return null;
    fallbackLoaded = true;
    const source = document.body?.dataset?.demoJson;
    if (!source) return null;

    try {
      const response = await fetch((source.includes("?") ? source : `${source}?cache=88`), { cache: "no-store" });
      if (!response.ok) return null;
      return response.json();
    } catch (_) {
      return null;
    }
  }

  function applyExtras(config) {
    if (!config || typeof config !== "object") return;
    renderQrFotos(config);
    renderQrPases(config);
    renderPases(config);
    applySectionAliases(config);
  }

  function renderQrFotos(config) {
    renderQrSection(config, {
      sectionId: "qr-fotos",
      sectionKeys: ["qrFotos", "fotosQr", "qr"],
      dataKeys: ["qrFotos", "fotosQr", "qr"],
      defaultEyebrow: "Fotos",
      defaultTitle: "Comparte tus fotos",
      defaultAlt: "QR para compartir fotos"
    });
  }

  function renderQrPases(config) {
    renderQrSection(config, {
      sectionId: "qr-pases",
      sectionKeys: ["qrPases"],
      dataKeys: ["qrPases"],
      defaultEyebrow: "Pases",
      defaultTitle: "Pases digitales",
      defaultAlt: "QR de pases digitales"
    });
  }

  function renderQrSection(config, options) {
    const sectionId = options.sectionId;
    const target = document.getElementById(sectionId);
    if (!target) return;

    const raw = config.__rawConfig || {};
    const sections = raw.secciones || config.secciones || {};
    const cfg = firstObject(
      ...options.dataKeys.flatMap((key) => [raw[key], config[key]])
    );
    const enabled = options.sectionKeys.every((key) => sections[key] !== false) && cfg.activo !== false;
    const hasContent = hasText(cfg.titulo) || hasText(cfg.texto) || hasText(cfg.imagen) || hasText(cfg.url);

    if (!enabled || !hasContent) {
      setVisible(target, false);
      clearQr(target, sectionId);
      return;
    }

    setText(`${sectionId}-eyebrow`, firstText(cfg.eyebrow, cfg.kicker, options.defaultEyebrow));
    setText(`${sectionId}-title`, firstText(cfg.titulo, options.defaultTitle));
    setText(`${sectionId}-text`, cfg.texto);

    const image = document.getElementById(`${sectionId}-image`);
    const media = document.getElementById(`${sectionId}-media`);
    if (image && hasText(cfg.imagen)) {
      image.src = cfg.imagen;
      image.alt = firstText(cfg.alt, cfg.titulo, options.defaultAlt);
      setVisible(media, true);
    } else {
      if (image) {
        image.removeAttribute("src");
        image.removeAttribute("alt");
      }
      setVisible(media, false);
    }

    const link = document.getElementById(`${sectionId}-link`);
    if (link && hasText(cfg.url)) {
      link.href = cfg.url;
      link.textContent = firstText(cfg.boton, "Abrir enlace");
      setVisible(link, true);
    } else if (link) {
      link.removeAttribute("href");
      link.textContent = "";
      setVisible(link, false);
    }

    setVisible(target, true);
  }

  function renderPases(config) {
    const section = document.getElementById("pases");
    if (!section) return;

    const raw = config.__rawConfig || {};
    const sections = raw.secciones || config.secciones || {};
    const cfg = firstObject(raw.pases, config.pases, raw.pase, config.pase);
    const paseCantidad = getDatasetPassQuantity();
    const paseLabel = getDatasetPassLabel(paseCantidad);
    const hasPassQuantity = paseCantidad > 0;
    const enabled = hasPassQuantity || (sections.pases !== false && cfg.activo !== false);
    const hasContent = hasPassQuantity || hasText(cfg.titulo) || hasText(cfg.texto) || hasText(cfg.url);

    if (!enabled || !hasContent) {
      setVisible(section, false);
      clearPases();
      return;
    }

    setText("pases-eyebrow", firstText(cfg.eyebrow, cfg.kicker, "Pases"));
    renderPassIcon(cfg);
    if (hasPassQuantity) {
      renderPassQuantityTitle(paseCantidad, paseLabel);
      setText("pases-text", firstText(cfg.texto, "No olvides presentar este pase en la entrada."));
    } else {
      setText("pases-title", firstText(cfg.titulo, "Pases de entrada"));
      setText("pases-text", cfg.texto);
    }

    const link = document.getElementById("pases-link");
    if (link && hasText(cfg.url)) {
      link.href = cfg.url;
      link.textContent = firstText(cfg.boton, "Ver pase digital");
      setVisible(link, true);
    } else if (link) {
      link.removeAttribute("href");
      link.textContent = "";
      setVisible(link, false);
    }

    setVisible(section, true);
  }

  function renderPassIcon(cfg) {
    const body = document.querySelector("#pases .pases-body") || document.querySelector("#pases .qr-fotos-body");
    const title = document.getElementById("pases-title");
    if (!body || !title) return;

    const src = firstText(document.body?.dataset?.paseIcon, cfg.icono, cfg.icon, cfg.imagenIcono, DEFAULT_PASS_ICON);
    let icon = document.getElementById("pases-icon");
    if (!hasText(src)) {
      if (icon) icon.remove();
      return;
    }

    if (!icon) {
      icon = document.createElement("img");
      icon.id = "pases-icon";
      icon.className = "pases-icon";
      icon.alt = "";
      icon.loading = "eager";
      icon.decoding = "async";
      body.insertBefore(icon, title);
    }

    icon.src = src;
    icon.setAttribute("aria-hidden", "true");
  }

  function getDatasetPassQuantity() {
    const dataset = document.body?.dataset || {};
    const values = [
      dataset.paseCantidad,
      dataset.pasePersonas,
      extractNumber(dataset.paseLabel),
      extractNumber(dataset.paseEntrada)
    ];
    return values
      .map((value) => Number(String(value || "").trim()))
      .find((value) => Number.isFinite(value) && value > 0) || 0;
  }

  function getDatasetPassLabel(quantity) {
    const dataset = document.body?.dataset || {};
    return firstText(
      dataset.paseLabel,
      quantity > 0 ? `Pase para ${quantity} ${quantity === 1 ? "persona" : "personas"}` : ""
    );
  }

  function renderPassQuantityTitle(quantity, label) {
    const title = document.getElementById("pases-title");
    if (!title) return;

    title.classList.add("pases-title--cantidad");
    title.setAttribute("aria-label", label);
    title.replaceChildren(
      makeSpan("pase-title-prefix", "Pase para"),
      makeSpan("pase-number", String(quantity)),
      makeSpan("pase-personas", quantity === 1 ? "persona" : "personas")
    );
  }

  function makeSpan(className, text) {
    const node = document.createElement("span");
    node.className = className;
    node.textContent = text;
    return node;
  }

  function extractNumber(value) {
    const match = String(value || "").match(/(\d+)/);
    return match ? match[1] : "";
  }

  function applySectionAliases(config) {
    const raw = config.__rawConfig || {};
    const sections = raw.secciones || config.secciones || {};

    if (sections.informacion === false || sections.notas === false) {
      hideSelectors(["#informacion", "#notas"]);
    }

    if (sections.buzon === false) {
      hideSelectors(["#buzon", ".detalle-card--buzon"]);
    }

    if (sections.confirmacion === false || raw.confirmacion?.activo === false || config.confirmacion?.activo === false) {
      hideSelectors(["#confirmacion"]);
    }
  }

  function clearQr(section, prefix) {
    [`${prefix}-eyebrow`, `${prefix}-title`, `${prefix}-text`, `${prefix}-link`].forEach((id) => setText(id, ""));
    const image = document.getElementById(`${prefix}-image`);
    if (image) {
      image.removeAttribute("src");
      image.removeAttribute("alt");
    }
    const link = document.getElementById(`${prefix}-link`);
    if (link) link.removeAttribute("href");
    setVisible(document.getElementById(`${prefix}-media`), false);
    setVisible(section, false);
  }

  function clearPases() {
    ["pases-eyebrow", "pases-title", "pases-text", "pases-link"].forEach((id) => setText(id, ""));
    document.getElementById("pases-icon")?.remove();
    const link = document.getElementById("pases-link");
    if (link) {
      link.removeAttribute("href");
      setVisible(link, false);
    }
  }

  function hideSelectors(selectors) {
    selectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((node) => setVisible(node, false));
    });
  }

  function setVisible(node, visible) {
    if (!node) return;
    node.hidden = !visible;
    node.classList.toggle(HIDDEN_CLASS, !visible);
    if (visible) node.removeAttribute("aria-hidden");
    else node.setAttribute("aria-hidden", "true");
  }

  function setText(id, value) {
    const node = document.getElementById(id);
    if (node) node.textContent = hasText(value) ? String(value).trim() : "";
  }

  function firstText(...values) {
    const value = values.find(hasText);
    return hasText(value) ? String(value).trim() : "";
  }

  function firstObject(...values) {
    return values.find((value) => value && typeof value === "object" && !Array.isArray(value)) || {};
  }

  function hasText(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  function injectStyles() {
    if (document.getElementById("qr-fotos-shared-style")) return;
    const style = document.createElement("style");
    style.id = "qr-fotos-shared-style";
    style.textContent = `
      .qr-fotos-section {
        max-width: min(100%, var(--ancho-contenido, var(--wlv-control-ancho-mobile, 430px)));
        margin-inline: auto;
        padding: var(--panel-padding, 2rem 1.2rem);
        border: 1px solid var(--color-linea, rgba(255, 255, 255, .28));
        border-radius: var(--borde-panel, 24px);
        background: var(--color-panel, rgba(255, 255, 255, .08));
        box-shadow: var(--sombra-magica, 0 18px 42px rgba(0, 0, 0, .18));
        backdrop-filter: blur(8px);
        text-align: center;
      }

      .qr-fotos-card {
        display: grid;
        justify-items: center;
        gap: clamp(.85rem, 3vw, 1.35rem);
        max-width: min(100%, 430px);
        margin-inline: auto;
      }

      .qr-fotos-media {
        width: clamp(132px, 42vw, 220px);
        margin: 0;
        padding: .72rem;
        border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
        border-radius: 18px;
        background: color-mix(in srgb, white 88%, transparent);
        box-shadow: 0 16px 42px rgba(0, 0, 0, .22);
      }

      .qr-fotos-media img {
        display: block;
        width: 100%;
        height: auto;
        object-fit: contain;
        border-radius: 10px;
      }

      .qr-fotos-body {
        display: grid;
        justify-items: center;
        gap: .65rem;
      }

      .qr-fotos-body h2,
      #qr-fotos-title {
        margin-bottom: 0;
      }

      #qr-fotos-text {
        max-width: 28rem;
        margin: 0;
        line-height: 1.5;
      }

      .pases-icon {
        display: block;
        width: clamp(148px, 44vw, 224px);
        height: clamp(148px, 44vw, 224px);
        object-fit: contain;
        margin: 0 auto .15rem;
        filter: drop-shadow(0 10px 16px rgba(123, 77, 26, .26));
      }

      .qr-fotos-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: fit-content;
        max-width: 100%;
        min-width: min(100%, 190px);
        min-height: 46px;
        padding: 12px 64px;
        border-radius: 999px;
        text-decoration: none;
        overflow: visible;
        white-space: nowrap;
      }
    `;
    document.head.appendChild(style);
  }
})();
