(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  const defaultTimelineFlowers = [
    "flor_rosa2.webp",
    "flor_dorada2.webp",
    "rosa3-2.webp",
    "flor_dorada2.webp"
  ];

  function render(data) {
    const { byId, hide, escapeHtml } = ns.helpers;
    const list = byId("timeline-list");
    const items = Array.isArray(data.itinerario) ? data.itinerario.filter(item => item?.activo !== false) : [];
    if (!list || !items.length) return hide("itinerario");
    const timelineFlowers = getTimelineFlowers(data);

    list.innerHTML = `
      <div class="timeline-flower-line" aria-hidden="true"></div>
      ${items.map((item, index) => {
        const side = index % 2 === 0 ? "right" : "left";
        const icon = item.icono ? `<div class="timeline-icon"><img src="${escapeHtml(item.icono)}" alt="" loading="lazy"></div>` : "";
        return `
      <article class="timeline-card timeline-card--${side}" style="--timeline-flower: url('${new URL(timelineFlowers[index % timelineFlowers.length], window.location.href).href}')">
        <div class="timeline-flower" aria-hidden="true"></div>
        <div class="timeline-side">
          ${side === "left" ? icon : ""}
          <div class="timeline-info">
            <time>${escapeHtml(item.hora || "")}</time>
            <h3>${escapeHtml(item.titulo || "Actividad")}</h3>
          </div>
          ${side === "right" ? icon : ""}
        </div>
      </article>
      `;
      }).join("")}
    `;
  }

  function getTimelineFlowers(data) {
    const configured = Array.isArray(data?.itinerarioFlores)
      ? data.itinerarioFlores.filter(Boolean)
      : [];
    return configured.length ? configured : defaultTimelineFlowers;
  }

  ns.secciones.itinerario = { render };
})();
