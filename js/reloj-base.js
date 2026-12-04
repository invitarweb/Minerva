/* =========================================================
   MARK: RELOJ BASE
   Seccion reutilizable para fecha, cuenta regresiva y calendario.
   Recibe config desde main.js?cache=88; no hace fetch ni depende de demos.
   ========================================================= */

(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  let timerId = null;

  function render(config = {}) {
    const section = document.getElementById("fecha");
    const countdown = document.getElementById("countdown");
    if (!section || !countdown) return;

    const reloj = config.reloj || {};
    const estilo = reloj.estilo || reloj.clase || section.dataset.relojEstilo || "";
    const fechaEstilo = reloj.fechaEstilo || config.fechaEstilo || section.dataset.fechaEstilo || "";
    const eventDate = normalizeEventDate(config);
    const target = eventDate.date;
    const labels = getLabels(config, countdown);

    if (estilo) section.classList.add(estilo);
    applyClockImages(section, reloj.imagenes || {});
    if (fechaEstilo) {
      section.classList.add(fechaEstilo);
      document.querySelector(".hero-date")?.classList.add(fechaEstilo);
    }

    setText("countdown-title", reloj.titulo || "");
    setText("calendar-button", reloj.botonCalendario || "");
    renderCountdown(countdown, labels);
    paintDateText(config, eventDate);
    warnMissingDateFields(config, eventDate);

    if (timerId) window.clearInterval(timerId);
    if (target) {
      drawCountdown(target);
      timerId = window.setInterval(() => drawCountdown(target), 1000);
      bindCalendar(config, target);
    }
  }

  function renderCountdown(container, labels) {
    container.innerHTML = ["dias", "horas", "minutos", "segundos"].map(key => `
      <div class="count-box">
        <strong data-count="${key}">00</strong>
        <span>${escapeHtml(labels[key] || "")}</span>
      </div>
    `).join("");
  }

  function drawCountdown(target) {
    const diff = Math.max(target.getTime() - Date.now(), 0);
    const total = Math.floor(diff / 1000);
    const values = {
      dias: Math.floor(total / 86400),
      horas: Math.floor((total % 86400) / 3600),
      minutos: Math.floor((total % 3600) / 60),
      segundos: total % 60
    };

    Object.entries(values).forEach(([key, value]) => {
      const node = document.querySelector(`[data-count="${key}"]`);
      if (node) node.textContent = key === "dias" ? String(value) : pad(value);
    });
  }

  function paintDateText(config, eventDate) {
    const parts = getDateParts(config, eventDate.date);
    const dateText = eventDate.dateText || [parts.dia, parts.mes, parts.anio].filter(Boolean).join(" ");
    const timeText = eventDate.timeText;

    paintHeroDate(parts, dateText);
    setText("time-main", timeText);
    setText("fecha-texto", dateText);
  }

  function paintHeroDate(parts, fallbackText) {
    const node = document.getElementById("date-main");
    if (!node) return;
    const dia = parts.dia || "";
    const mes = parts.mes || "";
    const anio = parts.anio || "";
    if (!dia || !mes || !anio) {
      node.textContent = fallbackText || "";
      return;
    }
    node.classList.add("hero-date-art");
    node.innerHTML = `
      <span class="hero-date-day">${escapeHtml(dia)}</span>
      <span class="hero-date-de">de</span>
      <span class="hero-date-month">${escapeHtml(mes)}</span>
      <span class="hero-date-year">${escapeHtml(anio)}</span>
    `;
  }

  function getTargetDate(config) {
    return normalizeEventDate(config).date;
  }

  function normalizeEventDate(config = {}) {
    const fecha = config.fecha;
    const legacy = isObject(fecha) ? fecha : {};
    const raw = readDateValue(config);
    const timeText = getTimeText(config);
    const value = raw && String(raw).includes("T") ? String(raw) : raw ? `${raw}T${to24(timeText)}:00` : "";
    const date = value ? new Date(value) : null;
    const validDate = date && !Number.isNaN(date.getTime()) ? date : null;

    // Normaliza fecha plana y conserva compatibilidad temporal con la estructura anterior.
    return {
      date: validDate,
      iso: validDate ? value : "",
      rawDate: raw,
      dateText: firstText(config.fechaTexto, legacy.texto, validDate ? formatDateFromTarget(validDate, config) : ""),
      timeText,
      hasLegacyDate: isObject(fecha) && Boolean(legacy["iso"] || legacy.fecha || legacy.valor || legacy.texto)
    };
  }

  function readDateValue(config) {
    const fecha = config.fecha;
    if (isObject(fecha)) return fecha["iso"] || fecha.fecha || fecha.valor || "";
    return fecha || config.fechaISO || "";
  }

  function formatDateFromTarget(target, config) {
    if (!target) return "";
    const locale = config.locale || document.documentElement.lang || "es-MX";
    const month = target.toLocaleDateString(locale, { month: "long" });
    const monthText = capitalize(month);
    return `${target.getDate()} . ${monthText} . ${target.getFullYear()}`;
  }

  function warnMissingDateFields(config, eventDate) {
    const fecha = config.fecha;
    const legacy = isObject(fecha) ? fecha : {};
    const missing = [];
    const hasDate = hasText(typeof fecha === "string" ? fecha : "") || hasText(legacy["iso"]) || hasText(legacy.fecha) || hasText(legacy.valor);
    const hasDateText = hasText(config.fechaTexto) || hasText(legacy.texto);
    const hasTime = hasText(config.hora) || hasText(config.horaTexto) || hasText(legacy.hora) || hasText(legacy.time) || String(eventDate.rawDate || "").includes("T");

    if (!hasDate) missing.push("fecha");
    if (!hasDateText) missing.push("fechaTexto");
    if (!hasTime) missing.push("hora");
    if (missing.length) {
      console.warn("Fecha del evento incompleta. Revisa:", missing.join(", "), {
        recomendado: { fecha: "2026-08-15", fechaTexto: "15 . Agosto . 2026", hora: "6:30 p.m." }
      });
    }
  }

  function getDateParts(config, target) {
    const fecha = config.fecha;
    if (target) {
      const locale = config.locale || document.documentElement.lang || "es-MX";
      const parts = new Intl.DateTimeFormat(locale, {
        day: "2-digit",
        month: "long",
        year: "numeric"
      }).formatToParts(target);
      return {
        dia: part(parts, "day"),
        mes: capitalize(part(parts, "month")),
        anio: part(parts, "year")
      };
    }

    if (isObject(fecha)) {
      return {
        dia: fecha.dia || fecha.day || "",
        mes: fecha.mes || fecha.month || "",
        anio: fecha.anio || fecha.ano || fecha.year || ""
      };
    }

    return {
      dia: config.dia || "",
      mes: config.mes || "",
      anio: config.anio || config.ano || ""
    };
  }

  function getLabels(config, container) {
    const reloj = config.reloj || {};
    const units = reloj.unidades || reloj.etiquetas || config.contador || {};
    const existing = Array.from(container.querySelectorAll("[data-count]")).reduce((acc, node) => {
      const key = node.dataset.count;
      const label = node.parentElement?.querySelector("span, small")?.textContent?.trim();
      if (key && label) acc[key] = label;
      return acc;
    }, {});

    return {
      dias: units.dias || existing.dias || "",
      horas: units.horas || existing.horas || "",
      minutos: units.minutos || existing.minutos || "",
      segundos: units.segundos || existing.segundos || ""
    };
  }

  function bindCalendar(config, target) {
    const button = document.getElementById("calendar-button");
    if (!button || button.dataset.relojBaseBound === "true") return;
    button.dataset.relojBaseBound = "true";
    button.addEventListener("click", () => downloadCalendar(config, target));
  }

  function downloadCalendar(config, start) {
    const duration = Number(config.reloj?.duracionHoras || config.duracionHoras || 6);
    const end = new Date(start.getTime() + (Number.isFinite(duration) ? duration : 6) * 60 * 60 * 1000);
    const title = [config.tituloEvento, config.nombre || config.hero?.nombre].filter(Boolean).join(" - ");
    const location = Array.isArray(config.ubicaciones)
      ? (config.ubicaciones[0]?.lugar || config.ubicaciones[0]?.nombre || config.ubicaciones[0]?.direccion || "")
      : "";
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "BEGIN:VEVENT",
      `SUMMARY:${escapeIcs(title)}`,
      `DTSTART:${icsDate(start)}`,
      `DTEND:${icsDate(end)}`,
      `LOCATION:${escapeIcs(location)}`,
      `DESCRIPTION:${escapeIcs(config.frase || config.metaDescripcion || "")}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    link.download = `${slug(title || "evento")}.ics`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function getTimeText(config) {
    const fecha = config.fecha;
    return config.horaTexto || config.hora || (isObject(fecha) ? (fecha.horaTexto || fecha.hora || fecha.time || "") : "");
  }

  function to24(value = "00:00") {
    const clean = String(value || "00:00")
      .replace(/\./g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toUpperCase()
      .replace(/\bA M\b/, "AM")
      .replace(/\bP M\b/, "PM");
    const match = clean.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i);
    if (!match) return "00:00";
    let hours = Number(match[1]);
    const minutes = match[2] || "00";
    const period = (match[3] || "").toUpperCase();
    if (period === "PM" && hours < 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;
    return `${pad(hours)}:${minutes}`;
  }

  function setText(id, value) {
    const node = document.getElementById(id);
    if (node) node.textContent = value || "";
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isObject(value) {
    return value && typeof value === "object" && !Array.isArray(value);
  }

  function part(parts, type) {
    return parts.find(item => item.type === type)?.value || "";
  }

  function capitalize(value) {
    const text = String(value || "");
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
  }

  function firstText(...values) {
    const value = values.find(item => hasText(item));
    return hasText(value) ? String(value).trim() : "";
  }

  function hasText(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  function pad(value) {
    return String(Math.max(0, Number(value) || 0)).padStart(2, "0");
  }

  function icsDate(date) {
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  }

  function escapeHtml(value) {
    return String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function escapeIcs(value) {
    return String(value || "").replace(/[\\,;]/g, "\\$&").replace(/\n/g, "\\n");
  }

  function slug(value) {
    return String(value || "evento")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  ns.fecha = {
    normalizeEventDate,
    getEventDate: config => normalizeEventDate(config).date,
    getEventDateText: config => normalizeEventDate(config).dateText,
    getEventTimeText: config => normalizeEventDate(config).timeText,
    getWeekday: config => {
      const date = config instanceof Date ? config : normalizeEventDate(config).date;
      if (!date) return "";
      const text = date.toLocaleDateString(document.documentElement.lang || "es-MX", { weekday: "long" });
      return capitalize(text);
    }
  };

  ns.secciones.reloj = { render };

  function applyClockImages(section, imagenes) {
    if (!isObject(imagenes)) return;

    // MARK: RELOJ BASE - Imagenes editables desde JSON
    const imageVars = {
      // MARK: RELOJ BASE - Bella y Bestia, imagenes editables desde JSON
      topRosa: "--rbb-img-top-rosa",
      topCampana: "--rbb-img-top-campana",
      rosaLeft: "--rbb-img-rosa-left",
      velas: "--rbb-img-velas",
      libros: "--rbb-img-libros",
      campanaBottom: "--rbb-img-campana-bottom",
      vestido: "--rbb-img-vestido",
      ornamentoBottom: "--rbb-img-ornamento-bottom",
      tela: "--rbb-img-tela",
      espejo: "--rbb-img-espejo",
      filigree: "--rbb-img-filigree",
      top: ["--rvl-img-top", "--rrp-img-top", "--rps-img-top"],
      left: ["--rvl-img-left", "--rrp-img-left", "--rps-img-left"],
      right: ["--rvl-img-right", "--rrp-img-right", "--rps-img-right"],
      bottom: ["--rvl-img-bottom", "--rrp-img-bottom", "--rps-img-bottom"],
      ornamento: ["--rvl-img-ornamento", "--rv-img-ornamento", "--rrp-img-ornamento", "--rps-img-ornamento"],
      marco: ["--rvl-img-marco", "--rv-img-marco", "--rrp-img-marco", "--rps-img-marco", "--rbb-img-marco"],
      flor: "--rps-img-flor",
      farol: "--rps-img-farol",
      luciernagas: "--rps-img-luciernagas",
      gema: "--rps-img-gema",
      hojas: "--rps-img-hojas",
      lirios: "--rps-img-lirios",
      luna: "--rvl-img-luna",
      estrellas: "--rvl-img-estrellas",
      cristalLeft: "--rvl-img-cristal-left",
      cristalRight: "--rvl-img-cristal-right",
      floral: "--rrp-img-floral",
      sol: "--rrp-img-sol",
      linterna: "--rrp-img-linterna",
      florTop: "--rv-img-flor-top",
      florLeft: "--rv-img-flor-left",
      florRight: "--rv-img-flor-right",
      florBottom: "--rv-img-flor-bottom",
    };

    Object.entries(imageVars).forEach(([key, cssVar]) => {
      const value = imagenes[key];
      if (!value) return;
      const vars = Array.isArray(cssVar) ? cssVar : [cssVar];
      vars.forEach(name => section.style.setProperty(name, ns.helpers?.cssUrl ? ns.helpers.cssUrl(value) : `url("${escapeCssUrl(value)}")`));
    });
  }

  function escapeCssUrl(value) {
    return String(value || "").replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  }
})();
