(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};

  function applyMeta(data) {
    const { setMeta, setMetaProperty } = ns.helpers;
    const title = `${data.tituloEvento} - ${data.nombre}`;
    document.title = title;
    setMeta("description", data.metaDescripcion || data.frase || title);
    setMetaProperty("og:title", title);
    setMetaProperty("og:description", data.metaDescripcion || data.frase || "");
    setMetaProperty("og:image", data.imagenes.portada);
  }

  function applyTheme(data) {
    const root = document.documentElement;
    Object.entries(data.tema || {}).forEach(([key, value]) => {
      if (typeof value === "string" && key.startsWith("--")) {
        root.style.setProperty(key, normalizeCssValue(value));
      }
    });
  }

  function normalizeCssValue(value) {
    const match = String(value).trim().match(/^url\((['"]?)(.*?)\1\)$/i);
    if (!match) return value;
    const rawUrl = match[2];
    if (/^(https?:|data:|blob:|\/)/i.test(rawUrl)) return value;
    return ns.helpers.cssUrl(rawUrl);
  }

  ns.meta = { apply: applyMeta };
  ns.theme = { apply: applyTheme };
})();
