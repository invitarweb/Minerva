(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  function render(data) {
    const { setText, setImage } = ns.helpers;
    setText("event-title", data.tituloEvento);
    setText("event-name", data.nombre);
    setText("event-phrase", data.frase);
    setText("event-number", data.numeroEvento);
    paintHeroDate(data);
    setText("time-main", data.hora);
    setText("farewell-name", data.despedida);
    setImage("hero-image", data.imagenes.portada, `Foto principal de ${data.nombre}`);
  }

  function paintHeroDate(data) {
    const node = document.getElementById("date-main");
    if (!node) return;
    const parts = getDateParts(data);
    if (!parts.dia || !parts.mes || !parts.anio) {
      node.textContent = data.fechaTexto || "";
      return;
    }
    node.classList.add("hero-date-art");
    node.innerHTML = `
      <span class="hero-date-day">${escapeHtml(parts.dia)}</span>
      <span class="hero-date-de">de</span>
      <span class="hero-date-month">${escapeHtml(parts.mes)}</span>
      <span class="hero-date-year">${escapeHtml(parts.anio)}</span>
    `;
  }

  function getDateParts(data) {
    const raw = data.fecha || "";
    const date = raw ? new Date(`${raw}T00:00:00`) : null;
    if (date && !Number.isNaN(date.getTime())) {
      const parts = new Intl.DateTimeFormat(document.documentElement.lang || "es-MX", {
        day: "2-digit",
        month: "long",
        year: "numeric"
      }).formatToParts(date);
      return {
        dia: part(parts, "day"),
        mes: capitalize(part(parts, "month")),
        anio: part(parts, "year")
      };
    }
    const text = String(data.fechaTexto || "");
    const match = text.match(/(\d{1,2}).*?([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+).*?(\d{4})/);
    return {
      dia: match?.[1] || "",
      mes: capitalize(match?.[2] || ""),
      anio: match?.[3] || ""
    };
  }

  function part(parts, type) {
    return parts.find(item => item.type === type)?.value || "";
  }

  function capitalize(value) {
    const text = String(value || "");
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  ns.secciones.hero = { render };
})();
