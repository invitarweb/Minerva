(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  function render(data) {
    const { byId, hide, withOrnaments, copyText } = ns.helpers;
    const list = byId("gift-list");
    const r = data.regalos;
    const gifts = renderGiftOrder(r);
    if (!list || !gifts.length) return hide("regalos");

    list.innerHTML = withOrnaments(gifts);
    list.querySelectorAll("[data-copy]").forEach(button => {
      button.addEventListener("click", async () => {
        await copyText(button.dataset.copy || "");
        button.textContent = "Copiado";
        window.setTimeout(() => button.textContent = "Copiar", 1600);
      });
    });
  }

  function renderGiftOrder(regalos = {}) {
    const renderers = {
      mesa: (item) => item?.activo !== false && item ? giftCard(item) : "",
      lluviaSobres: (item) => item?.activo ? giftCard(item) : "",
      otraOpcion: (item) => item?.activo ? giftCard(item) : "",
      banco: (item) => item?.activo ? bankCard(item) : ""
    };
    const defaultOrder = ["mesa", "lluviaSobres", "otraOpcion", "banco"];
    const configuredOrder = Array.isArray(regalos.orden) ? regalos.orden : defaultOrder;
    const keys = [...configuredOrder, ...defaultOrder]
      .filter((key, index, all) => key in renderers && all.indexOf(key) === index);

    return keys.map((key) => renderers[key](regalos[key])).filter(Boolean);
  }

  function giftCard(item) {
    const { escapeHtml, safeUrl } = ns.helpers;
    const iconoAbajo = item.iconoPosicion === "abajo";
    const icono = item.icono ? `<div class="gift-icon${iconoAbajo ? " gift-icon--below" : ""}"><img src="${escapeHtml(item.icono)}" alt="${escapeHtml(item.iconoAlt || "")}" loading="lazy"></div>` : "";
    return `
      <article class="gift-card">
        ${iconoAbajo ? "" : icono}
        <h2>${escapeHtml(item.titulo || "Detalle")}</h2>
        ${item.texto ? `<p>${escapeHtml(item.texto)}</p>` : ""}
        ${iconoAbajo ? icono : ""}
        ${item.leyendaIcono ? `<p class="gift-icon-caption">${escapeHtml(item.leyendaIcono)}</p>` : ""}
        ${item.url ? `<a class="secondary-button" href="${escapeHtml(safeUrl(item.url))}" target="_blank" rel="noopener">${escapeHtml(item.boton || "Abrir")}</a>` : ""}
      </article>
    `;
  }

  function bankCard(item) {
    const { escapeHtml } = ns.helpers;
    return `
      <article class="gift-card bank-card">
        ${item.icono ? `<div class="gift-icon"><img src="${escapeHtml(item.icono)}" alt="" loading="lazy"></div>` : ""}
        <h2>${escapeHtml(item.titulo || "Datos bancarios")}</h2>
        <p>${escapeHtml(item.banco || "")}</p>
        <strong>${escapeHtml(item.cuenta || "")}</strong>
        <small>${escapeHtml(item.beneficiario || "")}</small>
        ${item.cuenta ? `<button class="secondary-button" type="button" data-copy="${escapeHtml(item.cuenta)}">Copiar</button>` : ""}
      </article>
    `;
  }

  ns.secciones.regalos = { render };
})();
