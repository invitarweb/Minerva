(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  function render(data) {
    const { byId, hide, setText, whatsappUrl } = ns.helpers;
    const form = byId("wish-form");
    const cfg = data.buzon;
    if (!form || cfg.activo === false || !cfg.telefono) return hide("buzon");

    setText("wish-title", cfg.titulo || "Buzón de deseos");
    form.addEventListener("submit", event => {
      event.preventDefault();
      const message = byId("wish-message")?.value.trim() || "";
      if (!message) return setText("wish-status", "Escribe tu mensaje.");
      const text = `${cfg.mensajeBase || "Hola, quiero dejar este mensaje:"} ${message}`;
      window.open(whatsappUrl(cfg.telefono, text), "_blank", "noopener");
      setText("wish-status", "Se abrió WhatsApp para enviar tu mensaje.");
    });
  }

  ns.secciones.buzon = { render };
})();
