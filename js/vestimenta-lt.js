(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  function render(data) {
    const { byId, hide, escapeHtml, safeColor } = ns.helpers;
    const box = byId("dress-content");
    const d = data.vestimenta;
    if (!box || (!d.titulo && !d.texto && !d.subtitulo && !d.nota)) return hide("vestimenta");

    const swatchMarkup = d.mostrarMuestras === false ? "" : `
      ${swatches("Permitidos", d.permitidos, safeColor, escapeHtml)}
      ${swatches("Reservados", d.reservados, safeColor, escapeHtml, true)}
    `;

    box.innerHTML = `
      <h2>${escapeHtml(d.titulo || "Codigo de vestimenta")}</h2>
      ${d.subtitulo ? `<p class="dress-subtitle">${escapeHtml(d.subtitulo)}</p>` : ""}
      ${d.icono ? `<div class="dress-icon"><img src="${escapeHtml(d.icono)}" alt="" loading="lazy"></div>` : ""}
      ${d.texto ? `<p>${escapeHtml(d.texto)}</p>` : ""}
      ${d.nota ? `<p class="dress-note">${escapeHtml(d.nota)}</p>` : ""}
      ${swatchMarkup}
    `;
  }

  function swatches(title, colors, safeColor, escapeHtml, reserved = false) {
    if (!Array.isArray(colors) || !colors.length) return "";
    return `
      <div class="swatch-group ${reserved ? "is-reserved" : ""}">
        <strong>${escapeHtml(title)}</strong>
        <div>
          ${colors.map(item => `<i style="--swatch:${escapeHtml(safeColor(item.color))}" title="${escapeHtml(item.nombre || "")}"></i>`).join("")}
        </div>
      </div>
    `;
  }

  ns.secciones.vestimenta = { render };
})();
