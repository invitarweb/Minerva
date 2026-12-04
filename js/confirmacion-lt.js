(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  function render(data) {
    const { byId, hide, setText, whatsappUrl } = ns.helpers;
    const form = byId("rsvp-form");
    const cfg = data.confirmacion;
    if (!form || !cfg.telefono) return hide("confirmacion");

    setText("rsvp-title", cfg.titulo || "Confirma tu asistencia");
    const contactField = byId("rsvp-contact-field");
    const contactSelect = byId("rsvp-contact");
    const contacts = Array.isArray(cfg.contactos)
      ? cfg.contactos.filter(item => item?.nombre && item?.telefono)
      : [];
    if (contactField && contactSelect && contacts.length > 1) {
      contactSelect.replaceChildren();
      contacts.forEach(item => {
        const option = document.createElement("option");
        option.value = item.telefono;
        option.textContent = item.nombre;
        contactSelect.append(option);
      });
      contactField.hidden = false;
      contactSelect.disabled = false;
    } else if (contactField && contactSelect) {
      contactField.hidden = true;
      contactSelect.disabled = true;
    }
    const guestsInput = byId("rsvp-guests");
    const omitGuests = shouldOmitGuests(cfg, form);
    toggleGuestsInput(guestsInput, omitGuests);

    form.addEventListener("submit", event => {
      event.preventDefault();
      const name = byId("rsvp-name")?.value.trim() || "";
      const guests = omitGuests ? "" : (guestsInput?.value || "1");
      const note = byId("rsvp-note")?.value.trim() || "";
      const attendance = document.querySelector("input[name='attendance']:checked")?.value || "asistire";
      if (!name) return setText("rsvp-status", "Escribe tu nombre.");

      const answer = attendance === "asistire" ? "confirmo mi asistencia" : "no podré asistir";
      const guestsText = guests ? ` Personas: ${guests}.` : "";
      const noteText = note ? ` ${note}` : "";
      const text = `${cfg.mensaje || "Hola."} Soy ${name}, ${answer}.${guestsText}${noteText}`;
      const phone = contacts.length > 1 && contactSelect ? contactSelect.value : cfg.telefono;
      window.open(whatsappUrl(phone, text), "_blank", "noopener");
      setText("rsvp-status", "Se abrió WhatsApp para enviar tu respuesta.");
    });
  }

  function shouldOmitGuests(cfg = {}, form) {
    return !(cfg.pedirInvitados === true || cfg.invitadosActivo === true || cfg.omitirInvitados === false || cfg.omitGuests === false || form?.dataset.allowGuests === "true");
  }

  function toggleGuestsInput(input, omitGuests) {
    if (!input) return;
    input.hidden = omitGuests;
    input.disabled = omitGuests;
    if (omitGuests) {
      input.removeAttribute("required");
      input.setAttribute("aria-hidden", "true");
      input.removeAttribute("name");
    } else {
      input.removeAttribute("aria-hidden");
    }
  }

  ns.secciones.confirmacion = { render };
})();
