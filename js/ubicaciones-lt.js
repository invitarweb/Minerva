(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  function render(data) {
    const { byId, hide, escapeHtml, safeUrl, withOrnaments } = ns.helpers;
    const list = byId("locations-list");
    if (!list || !data.ubicaciones.length) return hide("ubicaciones");

    list.innerHTML = withOrnaments(data.ubicaciones.map((item, index) => `
      <a class="location-card" href="${escapeHtml(safeUrl(item.url || "#"))}" target="_blank" rel="noopener">
        ${item.imagen || item.foto || item.src ? `<img src="${escapeHtml(item.imagen || item.foto || item.src)}" alt="${escapeHtml(item.titulo || item.tipo || item.lugar || "Ubicación")}" loading="lazy">` : ""}
        <div>
          <span>${String(index + 1).padStart(2, "0")}</span>
          <h2>${escapeHtml(item.titulo || "Ubicación")}</h2>
          <strong>${escapeHtml(item.hora || "")}</strong>
          <p>${escapeHtml(item.lugar || "")}</p>
          <small>${escapeHtml(item.direccion || item["direccion"] || "")}</small>
          ${item.url ? `<span class="map-button">Ver ubicación</span>` : ""}
        </div>
      </a>
    `));
  }

  ns.secciones.ubicaciones = { render };
})();
