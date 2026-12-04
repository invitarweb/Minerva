(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};

  function insertSectionOrnaments() {
    const { byId } = ns.helpers;
    const invitation = byId("invitation");
    if (!invitation) return;

    const sections = invitation.querySelectorAll(":scope > .section-reveal:not(.hero):not([hidden])");
    sections.forEach(section => {
      if (section.previousElementSibling?.classList.contains("section-ornament")) return;
      const ornament = document.createElement("div");
      ornament.className = "section-ornament";
      ornament.setAttribute("aria-hidden", "true");
      invitation.insertBefore(ornament, section);
    });
  }

  ns.decoraciones = { insertSectionOrnaments };
})();
