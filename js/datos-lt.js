(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  const h = () => ns.helpers;

  async function loadConfig() {
    try {
      const inline = document.getElementById("objeto-xv");
      if (inline) return normalizeConfig(JSON.parse(inline.textContent));
      const response = await fetch(document.body.dataset.demoJson || "objeto-xv.json");
      if (!response.ok) throw new Error("No se pudo cargar objeto-xv.json");
      return normalizeConfig(await response.json());
    } catch (error) {
      console.warn("MARK: DATOS-RESPALDO", error);
      return normalizeConfig({
        nombre: document.body.dataset.fallbackName || "Invitada",
        tituloEvento: "Mis XV",
        numeroEvento: "XV",
        fecha: "2026-08-15",
        fechaTexto: "15 de agosto de 2026",
        hora: "12:00 PM",
        frase: "Acompáñanos a celebrar este día especial.",
        imagenes: { portada: "foto.webp", galeria: ["foto.webp"] },
        musica: { activo: true, src: document.body.dataset.fallbackAudio || "" }
      });
    }
  }

  function normalizeConfig(data) {
    return {
      tipoEvento: data.tipoEvento || "xv",
      nombre: data.nombre || data.quinceanera?.nombre || "Invitada",
      tituloEvento: data.tituloEvento || "Mis XV",
      numeroEvento: data.numeroEvento || "XV",
      frase: data.frase || "",
      introTitulo: data.introTitulo || "Acompáñanos",
      introTexto: data.introTexto || data.frase || "",
      fecha: data.fecha || "2026-08-15",
      fechaTexto: data.fechaTexto || h().formatDateText(data.fecha),
      hora: data.hora || "12:00 PM",
      metaDescripcion: data.metaDescripcion || "",
      imagenes: {
        portada: data.imagenes?.portada || "foto.webp",
        destacada: data.imagenes?.destacada || data.imagenes?.galeria?.[1] || data.imagenes?.portada || "foto.webp",
        destacadaTexto: data.imagenes?.destacadaTexto || "Una noche para recordar",
        recuerdo: data.imagenes?.recuerdo || data.imagenes?.galeria?.[2] || data.imagenes?.destacada || data.imagenes?.portada || "",
        franja: Array.isArray(data.imagenes?.franja) ? data.imagenes.franja : [],
        galeria: Array.isArray(data.imagenes?.galeria) ? data.imagenes.galeria : []
      },
      reloj: data.reloj || {},
      video: data.video || {},
      musica: data.musica || {},
      entrada: data.entrada || {},
      sobre: data.sobre || {},
      familia: Array.isArray(data.familia) ? data.familia : [],
      ubicaciones: Array.isArray(data.ubicaciones) ? data.ubicaciones : [],
      itinerario: Array.isArray(data.itinerario) ? data.itinerario.filter(item => item?.activo !== false) : [],
      regalos: data.regalos || {},
      vestimenta: data.vestimenta || {},
      informacion: Array.isArray(data.informacion) ? data.informacion : [],
      hashtag: data.hashtag || "",
      buzon: data.buzon || {},
      confirmacion: data.confirmacion || {},
      tema: data.tema || {},
      cierre: data.cierre || {},
      contacto: data.contacto || {},
      despedida: data.despedida || data.nombre || "Te esperamos",
      pase: data.pase || {}
    };
  }

  ns.datos = { loadConfig, normalizeConfig };
})();
