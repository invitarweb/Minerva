(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  function render(data) {
    const { byId, hide, escapeHtml } = ns.helpers;
    const list = byId("notes-list");

    const notes = (Array.isArray(data.informacion) ? data.informacion : [])
      .map(note => {
        if (!note || note?.activo === false) return "";
        if (typeof note === "string") return note;
        return note.texto || note.descripcion || note.titulo || "";
      })
      .filter(Boolean);

    if (data.hashtag) notes.push(`Hashtag: ${data.hashtag}`);
    if (!list || !notes.length) return hide("informacion");

    list.innerHTML = `
      <div class="important-top-ornament" aria-hidden="true"></div>
      ${notes.map((note, index) => `
        <article class="note-card">
          <p>${escapeHtml(note)}</p>
        </article>
        ${index < notes.length - 1 ? `<div class="important-flower-separator" aria-hidden="true"></div>` : ""}
      `).join("")}
    `;
  }

  ns.secciones.informacion = { render };
})();
