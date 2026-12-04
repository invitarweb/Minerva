(() => {
  "use strict";

  function showNames() {
    document.querySelectorAll(".swatch-group > div > i[title]").forEach(swatch => {
      const name = swatch.getAttribute("title")?.trim();
      if (!name) return;

      const item = document.createElement("span");
      item.className = "swatch-item";
      const label = document.createElement("span");
      label.className = "swatch-name";
      label.textContent = name;

      swatch.before(item);
      item.append(swatch, label);
    });
  }

  function explainReservedColors() {
    const eventType = (document.body.dataset.tipoEvento || "").toLowerCase();
    const path = window.location.pathname.toLowerCase();
    const celebrant = eventType === "xvcaballero" || /\/xvcaballero[^/]*\//.test(path)
      ? "el quinceañero"
      : eventType.startsWith("xv") || /\/xv[^/]*\//.test(path)
        ? "la quinceañera"
        : "los festejados";
    const explanation = `Los colores mencionados son exclusivos para ${celebrant}. Por favor, elige otros tonos para tu atuendo.`;
    const breakAfterPeriod = window.DemoInvitacion?.state?.config?.vestimenta?.saltoNotaReservados === true;
    const noteText = breakAfterPeriod ? explanation.replace(". Por favor", ".\nPor favor") : explanation;

    document.querySelectorAll(".swatch-group.is-reserved, .swatches.reserved, .dress-no, #dress-colors-wrap").forEach(group => {
      if (group.hidden) return;
      if (!group.querySelector("i, .swatch, .dress-swatch, :scope > div > span")) return;
      const existingNote = group.querySelector(":scope > .reserved-explanation");
      if (existingNote) {
        if (existingNote.textContent !== noteText) existingNote.textContent = noteText;
        return;
      }
      const note = document.createElement("p");
      note.className = "reserved-explanation";
      note.textContent = noteText;
      group.append(note);
    });

    document.querySelectorAll(".dress-palette > .palette-group").forEach(heading => {
      if (!/reservad/i.test(heading.textContent)) return;
      let lastColor = null;
      for (let item = heading.nextElementSibling; item && !item.classList.contains("palette-group"); item = item.nextElementSibling) {
        if (item.classList.contains("reserved-explanation")) return;
        if (item.classList.contains("palette-color")) lastColor = item;
      }
      if (!lastColor) return;
      const note = document.createElement("p");
      note.className = "reserved-explanation";
      note.textContent = explanation;
      lastColor.after(note);
    });
  }

  function update() {
    showNames();
    explainReservedColors();
  }

  function start() {
    update();
    const section = document.getElementById("vestimenta") || document.body;
    new MutationObserver(update).observe(section, { childList: true, subtree: true });
    window.addEventListener("demo:ready", update);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
