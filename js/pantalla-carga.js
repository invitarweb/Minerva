/* =========================================================================
   MARK: PANTALLA DE CARGA (todos los demos)

   Regla de la casa: con red lenta nadie se pierde la entrada. Mientras llega
   lo que se ve en la primera pantalla (fotos, fondos, letras y estilos), una
   pantalla del color de la invitación muestra el avance. Lo demás sigue
   llegando por detrás, así nadie espera la invitación completa.

   Va en el <head>, justo después de entradas-en-pantalla.js y sin defer, para
   aparecer antes que todo. Una sola línea por demo:
     <script src="/Assets/js/logica/pantalla-carga.js?=cache001"></script>

   - Color: toma <meta name="theme-color"> y elige letra clara u oscura.
   - Texto: <html data-carga-texto="…"> lo cambia (por defecto «Preparando
     todo para ti»).
   - No se muestra con ?capture, con <html data-sin-carga>, en páginas con su
     propia carga (#carga o .pel-inicio) ni en el marco de computadora de
     vista-celular-pc (ahí la muestra el celular de adentro).
   - Con red muy mala deja pasar a los 15 s; si algo falla, se quita sola.
   - Al terminar: <html class="pst-carga-lista"> y el evento
     window «pistache:carga-lista».
   ========================================================================= */
(() => {
  "use strict";
  if (window.__pistacheCarga) return;
  window.__pistacheCarga = true;

  const raiz = document.documentElement;
  let parametros;
  try { parametros = new URLSearchParams(location.search); } catch (_) { return; }
  if (raiz.hasAttribute("data-sin-carga") || parametros.has("capture")) return;

  const MAXIMO_MS = 15000;          // con red muy mala deja pasar de todos modos
  const TEXTO = raiz.getAttribute("data-carga-texto") || "Preparando todo para ti";
  const reducido = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const inicio = performance.now();
  let pantalla = null;
  let estilo = null;
  let terminado = false;

  function quitar() {
    if (!pantalla) return;
    terminado = true;
    const nodo = pantalla;
    const hoja = estilo;
    pantalla = null;
    nodo.classList.add("pst-carga--saliendo");
    window.setTimeout(() => { nodo.remove(); hoja?.remove(); }, reducido ? 0 : 520);
    raiz.classList.add("pst-carga-lista");
    try { window.dispatchEvent(new Event("pistache:carga-lista")); } catch (_) { /* navegador viejo */ }
  }

  try {
    // MARK: ESTILOS (dentro del script: cada demo solo agrega una línea)
    estilo = document.createElement("style");
    estilo.id = "pst-carga-estilo";
    estilo.textContent = `
#pst-carga{position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;box-sizing:border-box;margin:0;padding:24px;background:radial-gradient(120% 75% at 50% 42%,rgba(255,255,255,.16),rgba(255,255,255,0) 62%),var(--pst-fondo,#f6f1ea);color:#3a3129;font:400 16px/1.4 Georgia,"Times New Roman",serif;text-align:center;opacity:1;transition:opacity .5s ease;touch-action:none;-webkit-user-select:none;user-select:none;cursor:progress}
#pst-carga.pst-carga--oscura{color:#f8f3ea}
#pst-carga.pst-carga--saliendo{opacity:0;pointer-events:none}
#pst-carga .pst-carga__caja{display:flex;flex-direction:column;align-items:center;width:min(76vw,260px);margin:0;padding:0}
#pst-carga .pst-carga__adorno{display:block;margin:0 0 14px;font-size:18px;line-height:1;opacity:.7;animation:pst-carga-brillo 2.2s ease-in-out infinite}
#pst-carga .pst-carga__texto{margin:0 0 18px;padding:0;font-size:13px;line-height:1.4;letter-spacing:.14em;text-transform:uppercase;color:inherit}
#pst-carga .pst-carga__barra{position:relative;width:100%;height:2px;margin:0;padding:0}
#pst-carga .pst-carga__barra::before{content:"";position:absolute;inset:0;border-radius:2px;background:currentColor;opacity:.22}
#pst-carga .pst-carga__relleno{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:2px;background:currentColor;transform-origin:left center;transform:scaleX(var(--pst-avance,0))}
#pst-carga .pst-carga__punto{position:absolute;left:0;top:50%;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:currentColor;box-shadow:0 0 10px currentColor;transform:translateX(calc(var(--pst-avance,0) * min(76vw,260px)))}
#pst-carga .pst-carga__porcentaje{margin:12px 0 0;padding:0;font-size:12px;line-height:1;letter-spacing:.08em;opacity:.75;font-variant-numeric:tabular-nums;color:inherit}
@keyframes pst-carga-brillo{50%{opacity:.25;transform:scale(.85)}}
@media (prefers-reduced-motion:reduce){#pst-carga,#pst-carga *{animation:none!important;transition:none!important}}`;
    (document.head || raiz).appendChild(estilo);

    // MARK: PANTALLA
    pantalla = document.createElement("div");
    pantalla.id = "pst-carga";
    pantalla.setAttribute("role", "progressbar");
    pantalla.setAttribute("aria-label", "Cargando la invitación");
    pantalla.setAttribute("aria-valuemin", "0");
    pantalla.setAttribute("aria-valuemax", "100");
    pantalla.setAttribute("aria-valuenow", "0");
    pantalla.innerHTML = '<div class="pst-carga__caja"><span class="pst-carga__adorno" aria-hidden="true">✦</span><p class="pst-carga__texto"></p><div class="pst-carga__barra" aria-hidden="true"><span class="pst-carga__relleno"></span><span class="pst-carga__punto"></span></div><p class="pst-carga__porcentaje" aria-hidden="true">0 %</p></div>';
    const texto = pantalla.querySelector(".pst-carga__texto");
    const cifra = pantalla.querySelector(".pst-carga__porcentaje");
    texto.textContent = TEXTO;
    // Antes de que exista <body> se cuelga de <html>; queda encima de todo.
    raiz.appendChild(pantalla);
    // Mientras carga, deslizar sobre la pantalla no mueve la invitación de atrás.
    const frenar = evento => evento.preventDefault();
    pantalla.addEventListener("wheel", frenar, {passive: false});
    pantalla.addEventListener("touchmove", frenar, {passive: false});

    // MARK: COLOR DE LA INVITACIÓN
    function aplicarTema() {
      const meta = document.querySelector('meta[name="theme-color"]');
      const color = meta?.getAttribute("content")?.trim();
      if (!color) return false;
      if (window.CSS?.supports && !CSS.supports("color", color)) return true;
      pantalla.style.setProperty("--pst-fondo", color);
      const rgb = (getComputedStyle(pantalla).backgroundColor.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
      if (rgb.length === 3) {
        const [r, g, b] = rgb.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
        pantalla.classList.toggle("pst-carga--oscura", .2126 * r + .7152 * g + .0722 * b < .4);
      }
      return true;
    }
    if (!aplicarTema()) {
      const vigia = new MutationObserver(() => { if (!pantalla || aplicarTema()) vigia.disconnect(); });
      vigia.observe(raiz, {childList: true, subtree: true});
      document.addEventListener("DOMContentLoaded", () => vigia.disconnect(), {once: true});
    }

    // MARK: QUÉ SE ESPERA (solo lo que se ve al abrir)
    const piezas = [];
    const esperadas = new Set();
    let revisado = false;
    let revisiones = 0;
    let ultimaRevision = 0;
    function esperar(promesa, nombre) {
      if (nombre && esperadas.has(nombre)) return;
      if (nombre) esperadas.add(nombre);
      const pieza = {lista: false, nombre};
      piezas.push(pieza);
      Promise.resolve(promesa).then(() => { pieza.lista = true; }, () => { pieza.lista = true; });
    }
    // Para revisar en la consola qué falta: __pistacheCargaPendientes()
    window.__pistacheCargaPendientes = () => ({
      revisado, revisiones, total: piezas.length,
      pendientes: piezas.filter(p => !p.lista).map(p => p.nombre)
    });
    function cargaElemento(nodo, eventos) {
      return new Promise(listo => eventos.forEach(nombre => nodo.addEventListener(nombre, listo, {once: true})));
    }
    function cargaImagen(src) {
      return new Promise(listo => {
        const imagen = new Image();
        imagen.onload = imagen.onerror = listo;
        imagen.src = src;
        if (imagen.complete) listo();
      });
    }
    const urlsDeFondo = valor => [...String(valor || "").matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)]
      .map(m => m[1]).filter(u => u && !u.startsWith("data:"));

    function revisarPrimeraPantalla() {
      const alto = window.innerHeight || 800;
      const ancho = window.innerWidth || 400;
      const aLaVista = nodo => {
        const r = nodo.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < alto * 1.1 && r.right > 0 && r.left < ancho;
      };
      document.querySelectorAll("img").forEach(img => {
        if (!img.complete && aLaVista(img)) esperar(cargaElemento(img, ["load", "error"]), img.currentSrc || img.src);
      });
      // Videos a la vista que sí se bajan solos (sin archivo o con preload="none" no se esperan).
      document.querySelectorAll("video").forEach(video => {
        const archivo = video.currentSrc || video.getAttribute("src") || video.querySelector("source[src]")?.getAttribute("src");
        if (!archivo || video.preload === "none" || video.readyState >= 2 || !aLaVista(video)) return;
        esperar(Promise.race([
          cargaElemento(video, ["loadeddata", "error"]),
          new Promise(listo => window.setTimeout(listo, 6000))
        ]), archivo);
      });
      // Fondos de todo lo que hay debajo de una cuadrícula de puntos (incluye body::before).
      const vistos = new Set();
      const fondos = new Set();
      for (let x = .1; x < 1; x += .2) {
        for (let y = .05; y < 1; y += .15) {
          (document.elementsFromPoint?.(ancho * x, alto * y) || []).forEach(nodo => {
            if (vistos.has(nodo) || nodo.closest?.("#pst-carga")) return;
            vistos.add(nodo);
            [null, "::before", "::after"].forEach(pseudo =>
              urlsDeFondo(getComputedStyle(nodo, pseudo).backgroundImage).forEach(u => fondos.add(u)));
          });
        }
      }
      fondos.forEach(u => esperar(cargaImagen(u), u));
      // Las letras se piden al dibujar. Se esperan unos segundos como máximo: mientras
      // tanto el texto ya se ve con una letra provisional, y algunas son pesadas.
      if (revisiones === 0 && document.fonts?.ready && document.fonts.status === "loading") {
        esperar(Promise.race([document.fonts.ready, new Promise(listo => window.setTimeout(listo, 3000))]), "letras");
      }
      revisiones += 1;
      ultimaRevision = performance.now();
      revisado = true;
    }

    function alTerminarElDocumento() {
      // Marco de computadora: la carga la muestra el celular de adentro.
      if (raiz.classList.contains("vista-celular-pc")) return quitar();
      // Páginas que ya traen su propia pantalla de carga.
      if (document.getElementById("carga") || document.querySelector(".pel-inicio")) return quitar();
      const hojas = [...document.querySelectorAll('link[rel~="stylesheet"]')]
        .filter(link => !link.sheet && !link.disabled && link.media !== "print");
      Promise.all(hojas.map(link => Promise.race([
        cargaElemento(link, ["load", "error"]),
        new Promise(listo => window.setTimeout(listo, 8000))
      ]))).then(() => requestAnimationFrame(() => {
        try { revisarPrimeraPantalla(); } catch (_) { revisado = true; }
      }));
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", alTerminarElDocumento, {once: true});
    else alTerminarElDocumento();

    // MARK: AVANCE
    // Avanza con lo que ya llegó y, mientras espera, rueda despacio sin llegar a la meta.
    let mostrado = 0;
    let cortesia = 0;
    let ultimo = inicio;
    let numero = -1;
    function paso(ahora) {
      if (terminado || !pantalla) return;
      const dt = Math.min(.1, (ahora - ultimo) / 1000);
      ultimo = ahora;
      let hechas = piezas.filter(p => p.lista).length;
      // Muchos demos arman su portada después (con los datos de la invitación):
      // cuando todo lo esperado llegó, se revisa otra vez por si apareció algo nuevo.
      if (revisado && hechas === piezas.length && revisiones < 3 && ahora - ultimaRevision > 350) {
        const antes = piezas.length;
        try { revisarPrimeraPantalla(); } catch (_) { revisiones = 3; }
        if (piezas.length > antes) hechas = piezas.filter(p => p.lista).length;
        else revisiones = 3;
      }
      const real = revisado ? (piezas.length ? hechas / piezas.length : 1) : 0;
      const listo = (revisado && revisiones >= 3 && hechas === piezas.length) || ahora - inicio > MAXIMO_MS;
      if (!listo) {
        const techo = revisado ? real + (1 - real) * .85 : .6;
        cortesia = Math.max(cortesia, real * .98);
        cortesia += (techo - cortesia) * dt * .2;
      }
      const objetivo = listo ? 1 : cortesia;
      const rapidez = listo ? (ahora - inicio < 1200 ? 12 : 7) : 3;
      mostrado += (objetivo - mostrado) * Math.min(1, dt * rapidez);
      if (listo && 1 - mostrado < .005) mostrado = 1;
      pantalla.style.setProperty("--pst-avance", mostrado.toFixed(4));
      const valor = listo ? Math.round(mostrado * 100) : Math.min(99, Math.round(mostrado * 100));
      if (valor !== numero) {
        numero = valor;
        cifra.textContent = `${valor} %`;
        pantalla.setAttribute("aria-valuenow", String(valor));
      }
      if (mostrado < 1) { requestAnimationFrame(paso); return; }
      terminado = true;
      texto.textContent = "¡Listo!";
      window.setTimeout(quitar, reducido ? 0 : 260);
    }
    requestAnimationFrame(paso);
    // Por si el ciclo se detiene (pestaña en segundo plano): nunca se queda puesta.
    window.setTimeout(quitar, MAXIMO_MS + 4000);
  } catch (_) {
    if (pantalla) pantalla.remove();
    estilo?.remove();
  }
})();
