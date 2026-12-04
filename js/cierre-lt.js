(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  function render(data) {
    const { setText } = ns.helpers;
    setText("farewell-name", data.despedida || data.nombre);
    const note = document.querySelector(".final-note");
    if (note && data.cierre.nota) note.textContent = data.cierre.nota;
  }

  ns.secciones.cierre = { render };
})();
