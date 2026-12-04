(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  function render(data) {
    const { byId, safeUrl } = ns.helpers;
    const cfg = data.contacto || {};
    const link = byId("pistache-credit-link");
    const text = byId("pistache-credit-text");
    const brand = byId("pistache-credit-brand");
    if (link) link.href = safeUrl(cfg.url || "https://pistachegirasol.com/Enlaces.html");
    if (text) text.textContent = cfg.texto || "Diseno digital por";
    if (brand) brand.textContent = cfg.marca || "Pistache Girasol";
  }

  ns.secciones.credito = { render };
})();
