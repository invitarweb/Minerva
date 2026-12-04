// ================================================
// MARK: SCROLL-MAGIA (Leti - "Jardín de rosas de té")
// Efectos al hacer scroll propios de este demo (GSAP + ScrollTrigger):
//  - Rosa del avance: rosa de pétalos que se abre por etapas mientras bajas.
//  - Listón dorado: la foto de portada se descubre de arriba abajo.
//  - Nombre escrito por una rosa que lo recorre al abrir el sobre.
//  - Hilo de oro: bajo cada título se teje una línea dorada con un capullo.
//  - Brotes: tarjetas que brotan desde su base y reciben un destello dorado.
//  - Rosas que giran hacia las esquinas de las fotos (con paralaje interior).
//  - Corona de rosas alrededor del reloj que gira con el scroll.
//  - Tallo del itinerario que crece y flores que se abren al llegar.
//  - Tiara que baja sobre el nombre final y suelta pétalos.
// Estilos en css/scroll-magia.css. Sin GSAP la invitación se ve igual que antes.
// ================================================
(() => {
  "use strict";

  const params = new URLSearchParams(location.search);
  const CACHE = "";
  let invitacion = null;
  let listo = false;

  addEventListener("demo:ready", () => requestAnimationFrame(iniciar), { once: true });

  function sinMovimiento() {
    return matchMedia("(prefers-reduced-motion: reduce)").matches ||
      params.has("capture") || params.has("screenshot") ||
      document.documentElement.classList.contains("vista-celular-pc");
  }

  function iniciar() {
    if (listo || sinMovimiento() || !window.gsap || !window.ScrollTrigger) return;
    invitacion = document.getElementById("invitation");
    if (!invitacion) return;
    listo = true;

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    document.body.classList.add("lm-on");

    prepararPortada();
    rosaDelAvance();
    hilosDeOro();
    brotes();
    rosasEnFotos();
    coronaDelReloj();
    talloDelItinerario();
    tiaraFinal();

    alAbrir(portada);
    vigilarAltura();
  }

  // MARK: AUXILIARES
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function img(src, clase) {
    const el = document.createElement("img");
    el.src = `${src}${CACHE}`;
    el.alt = "";
    el.className = clase;
    el.decoding = "async";
    el.setAttribute("aria-hidden", "true");
    return el;
  }

  function capa(clase, html = "") {
    const el = document.createElement("span");
    el.className = clase;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = html;
    return el;
  }

  // Quita la aparición CSS original para que GSAP controle la pieza.
  function tomar(el) {
    el.classList.remove("card-reveal", "is-visible");
    el.style.transition = "none";
    el.style.filter = "none";
    return el;
  }

  function alAbrir(fn) {
    if (document.body.classList.contains("is-open")) return fn();
    const obs = new MutationObserver(() => {
      if (!document.body.classList.contains("is-open")) return;
      obs.disconnect();
      fn();
    });
    obs.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  // Las fotos cargan tarde (lazy) y cambian la altura: se recalculan posiciones.
  function vigilarAltura() {
    let t = 0;
    let alto = invitacion.scrollHeight;
    // Con "scroll-behavior: smooth" ScrollTrigger mide mal al refrescar: se apaga mientras mide.
    const raiz = document.documentElement;
    let previo = ["", ""];
    ScrollTrigger.addEventListener("refreshInit", () => {
      previo = [raiz.style.getPropertyValue("scroll-behavior"), raiz.style.getPropertyPriority("scroll-behavior")];
      raiz.style.setProperty("scroll-behavior", "auto", "important");
    });
    ScrollTrigger.addEventListener("refresh", () => requestAnimationFrame(() => {
      if (previo[0]) raiz.style.setProperty("scroll-behavior", previo[0], previo[1]);
      else raiz.style.removeProperty("scroll-behavior");
    }));
    const refrescar = () => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 220); };
    if ("ResizeObserver" in window) {
      new ResizeObserver(() => {
        if (Math.abs(invitacion.scrollHeight - alto) < 2) return;
        alto = invitacion.scrollHeight;
        refrescar();
      }).observe(invitacion);
    }
    addEventListener("load", refrescar, { once: true });
    document.fonts?.ready?.then(refrescar);
  }

  // MARK: PORTADA (listón dorado + nombre escrito por una rosa)
  let liston = null;
  let rosaPluma = null;

  function prepararPortada() {
    const foto = $("#hero-image");
    const nombre = $("#event-name");
    if (foto) {
      liston = capa("lm-liston", "<i></i>");
      foto.parentElement.append(liston);
      gsap.set(foto, { clipPath: "inset(0 0 100% 0)" });
    }
    if (nombre) {
      rosaPluma = img("flor_rosa2.webp", "lm-pluma");
      document.body.append(rosaPluma);
      gsap.set(nombre, { clipPath: "inset(-30% 100% -31% -12%)" });
    }
  }

  function portada() {
    ScrollTrigger.refresh();
    const foto = $("#hero-image");
    const nombre = $("#event-name");
    const tl = gsap.timeline({ delay: 0.25 });
    if (nombre) {
      tl.to(nombre, { clipPath: "inset(-30% -11% -31% -12%)", duration: 1.3, ease: "power2.inOut", clearProps: "clipPath" }, 0);
      if (rosaPluma) {
        const caja = nombre.getBoundingClientRect();
        gsap.set(rosaPluma, { left: caja.left - 14, top: caja.top + scrollY + caja.height / 2 - 16 });
        tl.fromTo(rosaPluma, { x: 0, opacity: 1, rotation: -90 },
          { x: caja.width, rotation: 300, duration: 1.3, ease: "power2.inOut" }, 0)
          .to(rosaPluma, { opacity: 0, scale: 0.3, duration: 0.4, onComplete: () => rosaPluma.remove() }, 1.3);
      }
    }
    if (foto) {
      tl.to(foto, { clipPath: "inset(0 0 0% 0)", duration: 1.5, ease: "power2.inOut", clearProps: "clipPath" }, 0.35);
      if (liston) {
        const ini = foto.offsetTop;
        tl.fromTo(liston, { y: ini, opacity: 1 }, { y: ini + foto.offsetHeight, duration: 1.5, ease: "power2.inOut" }, 0.35)
          .to(liston, { opacity: 0, scaleX: 0.2, duration: 0.5, onComplete: () => liston.remove() }, 1.85);
      }
    }
  }

  // MARK: ROSA-DEL-AVANCE (progreso)
  // Seis pétalos que se abren uno a uno conforme avanza la invitación.
  function rosaDelAvance() {
    const PETALOS = 6;
    const rosa = capa("lm-rosa", `<span class="lm-rosa-giro">${
      Array.from({ length: PETALOS }, (_, i) => `<i style="--r:${i * 60}deg"></i>`).join("")
    }<b></b></span>`);
    document.body.append(rosa);
    const petalos = $$("i", rosa);
    let etapa = -1;
    ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: self => {
        rosa.classList.toggle("is-visible", self.scroll() > 140);
        const nueva = Math.min(PETALOS, Math.floor(self.progress * (PETALOS + 0.4)));
        if (nueva === etapa) return;
        etapa = nueva;
        petalos.forEach((p, i) => p.classList.toggle("abierto", i < etapa));
      }
    });
    gsap.to(rosa.firstElementChild, { rotation: 140, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.6 } });
  }

  // MARK: HILO-DE-ORO (títulos)
  function hilosDeOro() {
    $$("section > .eyebrow, footer > .eyebrow", invitacion).forEach(eyebrow => {
      if (eyebrow.closest("#inicio")) return;
      const hilo = capa("lm-hilo", "<i></i>");
      hilo.append(img("flor_rosa_palo3.webp", "lm-capullo"));
      eyebrow.after(hilo);
      gsap.timeline({ scrollTrigger: { trigger: hilo, start: "top 92%", end: "top 62%", scrub: 0.5 } })
        .fromTo(hilo.firstElementChild, { clipPath: "inset(0 50% 0 50%)" }, { clipPath: "inset(0 0% 0 0%)", ease: "none" }, 0)
        .fromTo(hilo.lastElementChild, { rotation: -200, scale: 0.2, opacity: 0 }, { rotation: 0, scale: 1, opacity: 1, ease: "none" }, 0);
    });
  }

  // MARK: BROTES (tarjetas)
  // Brotan desde su base con un leve giro y luego un destello dorado las cruza.
  function brotes() {
    const tarjetas = $$(".family-card, .location-card, .gift-card, .note-card, .swatch-group, .timeline-card", invitacion);
    tarjetas.forEach((t, i) => {
      tomar(t);
      const linea = t.classList.contains("timeline-card");
      const flor = linea ? $(".timeline-flower", t) : null;
      if (!linea && !t.classList.contains("swatch-group")) t.append(capa("lm-brillo"));
      const desde = linea
        ? { opacity: 0, x: t.classList.contains("timeline-card--left") ? -60 : 60 }
        : { opacity: 0, y: 44, scale: 0.84, rotation: i % 2 ? 3.5 : -3.5, transformOrigin: "50% 100%" };
      gsap.set(t, desde);
      if (flor) gsap.set(flor, { scale: 0, rotation: -160 });
      ScrollTrigger.create({
        trigger: t, start: "top 84%", once: true,
        onEnter: () => {
          gsap.to(t, {
            opacity: 1, x: 0, y: 0, scale: 1, rotation: 0, duration: linea ? 0.8 : 1.05,
            ease: linea ? "power3.out" : "back.out(1.5)", clearProps: "opacity,transform",
            onComplete: () => t.classList.add("lm-destello")
          });
          if (flor) gsap.to(flor, { scale: 1, rotation: 0, duration: 0.9, delay: 0.25, ease: "back.out(2)", clearProps: "transform" });
        }
      });
    });
  }

  // MARK: ROSAS-EN-FOTOS
  // Dos rosas giran hacia esquinas opuestas y la foto se acomoda con paralaje.
  function rosasEnFotos() {
    $$(".story-photo, .memory-strip", invitacion).forEach(seccion => {
      const foto = $("img", seccion);
      if (!foto) return;
      seccion.classList.add("lm-foto");
      const a = img("flor_rosa_pastel.webp", "lm-esquina lm-esquina--a");
      const b = img("flor_dorada.webp", "lm-esquina lm-esquina--b");
      seccion.append(a, b);
      gsap.timeline({ scrollTrigger: { trigger: seccion, start: "top 95%", end: "center 50%", scrub: 0.7 } })
        .fromTo(a, { rotation: -150, scale: 0.2, opacity: 0 }, { rotation: 0, scale: 1, opacity: 1, ease: "none" }, 0)
        .fromTo(b, { rotation: 150, scale: 0.2, opacity: 0 }, { rotation: 0, scale: 1, opacity: 1, ease: "none" }, 0)
        .fromTo(foto, { scale: 1.16 }, { scale: 1, ease: "none" }, 0);
    });
  }

  // MARK: CORONA-DEL-RELOJ
  // Ocho rosas alrededor de la carátula: aparecen una a una y giran con el scroll.
  function coronaDelReloj() {
    const escena = $("#fecha .rv-clock-stage");
    const marco = $("#fecha .rv-img--frame") || $("#countdown");
    if (!escena || !marco) return;
    const flores = ["flor_rosa2.webp", "flor_dorada.webp", "flor_rosa_palo3.webp", "flor_rosa_pastel.webp"];
    const corona = capa("lm-corona");
    for (let i = 0; i < 8; i++) {
      const r = img(flores[i % 4], "lm-corona-flor");
      r.dataset.angulo = String(i * 45);
      corona.append(r);
    }
    escena.append(corona);
    const ubicar = () => {
      // El marco se centra con transform: se mide con rectángulos, no con offsetLeft.
      const re = escena.getBoundingClientRect();
      const rm = marco.getBoundingClientRect();
      const tam = rm.width || 257;
      corona.style.width = corona.style.height = `${tam}px`;
      corona.style.left = `${rm.left - re.left}px`;
      corona.style.top = `${rm.top - re.top}px`;
      const radio = tam * 0.6;
      $$("img", corona).forEach(r => {
        const a = Number(r.dataset.angulo) * Math.PI / 180;
        r.style.setProperty("--x", `${(Math.sin(a) * radio).toFixed(1)}px`);
        r.style.setProperty("--y", `${(-Math.cos(a) * radio).toFixed(1)}px`);
      });
    };
    ubicar();
    ScrollTrigger.addEventListener("refreshInit", ubicar);
    gsap.from($$("img", corona), {
      scale: 0, opacity: 0, duration: 0.7, stagger: 0.09, ease: "back.out(2.2)",
      scrollTrigger: { trigger: escena, start: "top 78%", once: true }
    });
    gsap.fromTo(corona, { rotation: -40 }, {
      rotation: 80, ease: "none",
      scrollTrigger: { trigger: escena, start: "top bottom", end: "bottom top", scrub: 0.8 }
    });
  }

  // MARK: TALLO-DEL-ITINERARIO
  function talloDelItinerario() {
    const tallo = $("#itinerario .timeline-flower-line");
    const lista = $("#timeline-list");
    if (!tallo || !lista) return;
    gsap.fromTo(tallo, { clipPath: "inset(0 0 100% 0)" }, {
      clipPath: "inset(0 0 0% 0)", ease: "none",
      scrollTrigger: { trigger: lista, start: "top 80%", end: "bottom 62%", scrub: 0.5 }
    });
  }

  // MARK: TIARA-FINAL (cierre)
  function tiaraFinal() {
    const cierre = $("#cierre");
    const nombre = $("#farewell-name");
    if (!cierre || !nombre) return;
    const tiara = img("tiara_dorada.webp", "lm-tiara");
    nombre.before(tiara);
    gsap.fromTo(tiara, { y: -110, rotation: -16, scale: 0.6, opacity: 0 }, {
      y: 0, rotation: 0, scale: 1, opacity: 1, ease: "power2.out",
      scrollTrigger: { trigger: cierre, start: "top 92%", end: "top 45%", scrub: 0.8 }
    });
    ScrollTrigger.create({ trigger: cierre, start: "top 42%", once: true, onEnter: lluviaDePetalos });
  }

  // Diez pétalos caen una sola vez y luego se retiran del DOM.
  function lluviaDePetalos() {
    const lluvia = capa("lm-lluvia");
    document.body.append(lluvia);
    const ancho = innerWidth;
    const alto = innerHeight;
    let vivos = 10;
    for (let i = 0; i < 10; i++) {
      const p = document.createElement("i");
      p.className = i % 3 === 0 ? "es-oro" : "";
      lluvia.append(p);
      gsap.fromTo(p, {
        x: ancho * (0.2 + Math.random() * 0.6), y: -30, rotation: Math.random() * 180, opacity: 0.95
      }, {
        x: `+=${(Math.random() - 0.5) * 160}`, y: alto + 40, rotation: `+=${260 + Math.random() * 300}`,
        duration: 3.2 + Math.random() * 1.8, delay: i * 0.16, ease: "sine.in",
        onComplete: () => { if (--vivos === 0) lluvia.remove(); }
      });
    }
  }
})();
