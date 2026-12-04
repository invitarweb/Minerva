(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  function render(data) {
    const { byId, hide, escapeHtml, withOrnaments } = ns.helpers;
    const list = byId("family-list");
    const grupos = (data.familia || []).filter(group => group?.activo !== false);
    if (!list || !grupos.length) return hide("familia");

    list.innerHTML = withOrnaments(grupos.map(group => `
      <article class="family-card${group.formato === "lista" ? " family-card--list" : ""}">
        <h2>${escapeHtml(group.titulo || "Familia")}</h2>
        <p>${(group.nombres || []).map((name, index, arr) => `<span class="family-name">${escapeHtml(name)}</span>${group.formato !== "lista" && index < arr.length - 1 ? `<span class="family-amp">&</span>` : ""}`).join("")}</p>
      </article>
    `));
  }

  ns.secciones.familia = { render };
})();
