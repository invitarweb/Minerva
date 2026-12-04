(() => {
  "use strict";

  const existingControls = [
    "#volver-inicio", "#ver-de-nuevo", "#actualizar-demo",
    "#demo-inicio", "#demo-repetir", "#demo-actualizar",
    "#final-volver", "#final-repetir", "#final-actualizar",
    "[data-final-action]", ".invite-final-controls",
    ".final-actions [data-refresh]", "[data-demo-refresh]"
  ].join(", ");

  function goToStart(behavior) {
    for (let node = document.activeElement; node instanceof Element; node = node.parentElement) {
      if (node.scrollHeight > node.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(node).overflowY)) {
        node.scrollTo({ top: 0, behavior });
      }
    }
    const viewport = document.querySelector(".invite-viewport, .vista-celular-pc-marco");
    if (viewport?.scrollHeight > viewport?.clientHeight + 2) viewport.scrollTo({ top: 0, behavior });
    window.scrollTo({ top: 0, behavior });
  }

  // MARK: RESPALDO-SIN-CREDITO
  // Si a los 3 s el demo sigue sin credito "Diseño creado por", los botones van
  // al final de la invitacion (asi ningun demo se queda sin Actualizar).
  let permitirRespaldo = false;

  function lugarDeRespaldo() {
    const contenedor = document.querySelector("main#invitation, #invitation, main, .invitation, .invitacion, .contenido, .tarjeta, .card");
    const visible = contenedor && contenedor.getBoundingClientRect().height > 0;
    return visible ? { padre: contenedor } : { padre: document.body };
  }

  // MARK: FILA-PROPIA
  // Si el contenedor es una fila (flex horizontal o grid de columnas), los botones
  // ocupan su propio renglon completo debajo del credito, sin aplastarlo de lado.
  function ocuparRenglon(controls) {
    const padre = controls.parentElement;
    if (!padre) return;
    const estilo = getComputedStyle(padre);
    if (/flex/.test(estilo.display) && !estilo.flexDirection.startsWith("column")) {
      padre.style.flexWrap = "wrap";
      controls.style.flexBasis = "100%";
    } else if (/grid/.test(estilo.display)) {
      controls.style.gridColumn = "1 / -1";
    }
  }

  function init() {
    if (document.querySelector(existingControls)) {
      document.querySelector(".demo-global-final-controls")?.remove();
      return false;
    }
    const credit = document.querySelector(".pistache-credit, .design-credit, #pistache-credit");
    if (!credit && !permitirRespaldo) return false;
    const placement = credit ? (credit.closest("footer") || credit) : null;
    const respaldo = placement ? null : lugarDeRespaldo();

    let controls = document.querySelector(".demo-global-final-controls");
    if (controls) {
      if (placement && controls.previousElementSibling !== placement) placement.insertAdjacentElement("afterend", controls);
      ocuparRenglon(controls);
      return true;
    }
    controls = document.createElement("nav");

    /*controls.className = "demo-global-final-controls";
    controls.setAttribute("aria-label", "Acciones de la invitación");
    controls.innerHTML = `
      <button type="button" data-demo-final-action="top">Volver al inicio ↑</button>
      <button type="button" data-demo-final-action="replay">↻ Ver de nuevo</button>
      <button type="button" data-demo-final-action="refresh">⟳ Actualizar</button>`;
    */


    if (placement) placement.insertAdjacentElement("afterend", controls);
    else respaldo.padre.append(controls);
    ocuparRenglon(controls);

    controls.addEventListener("click", (event) => {
      const action = event.target.closest("[data-demo-final-action]")?.dataset.demoFinalAction;
      if (action === "top") goToStart("instant");
      if (action === "replay") {
        goToStart("instant");
        window.location.reload();
      }
      if (action === "refresh") window.location.reload();
    });
    return true;
  }

  function start() {
    let ready = init();
    let queued = false;
    const observer = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        ready = init() || ready;
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const checkAndStop = () => {
      if (ready) {
        init();
        observer.disconnect();
      } else {
        permitirRespaldo = true;
        ready = init();
        window.setTimeout(checkAndStop, 3000);
      }
    };
    window.setTimeout(checkAndStop, 3000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
