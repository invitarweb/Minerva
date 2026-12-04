(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  function render(data) {
    const { setText } = ns.helpers;
    setText("intro-title", data.introTitulo);
    setText("intro-text", data.introTexto);
  }

  ns.secciones.intro = { render };
})();
