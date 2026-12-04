(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  const state = ns.state = ns.state || {};

  function byId(id) {
    return document.getElementById(id);
  }

  function setText(id, value = "") {
    const node = byId(id);
    if (node) node.textContent = value || "";
  }

  function setImage(id, src, alt = "") {
    const img = byId(id);
    if (!img || !src) return;
    img.src = src;
    if (alt) img.alt = alt;
  }

  function hide(id) {
    if (state.preview) return;
    const node = byId(id);
    if (node) node.hidden = true;
  }

  function eventDate(date, time = "00:00") {
    return new Date(`${date || "2026-08-15"}T${to24(time)}:00`);
  }

  function to24(value = "00:00") {
    const match = String(value).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!match) return "00:00";
    let hours = Number(match[1]);
    const minutes = match[2];
    const period = (match[3] || "").toUpperCase();
    if (period === "PM" && hours < 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;
    return `${String(hours).padStart(2, "0")}:${minutes}`;
  }

  function formatDateText(raw) {
    if (!raw) return "";
    const date = new Date(`${raw}T00:00:00`);
    if (Number.isNaN(date.getTime())) return String(raw);
    return date.toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" });
  }

  function whatsappUrl(phone, message) {
    const clean = String(phone || "").replace(/\D/g, "");
    const finalPhone = clean.startsWith("52") ? clean : `52${clean}`;
    return `https://wa.me/${finalPhone}?text=${encodeURIComponent(message || "")}`;
  }

  async function copyText(value) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return;
    }
    const temp = document.createElement("textarea");
    temp.value = value;
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    temp.remove();
  }

  function escapeHtml(value = "") {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function safeUrl(value = "#") {
    const url = String(value || "#").trim();
    return /^javascript:/i.test(url) ? "#" : url;
  }

  function safeColor(value = "#d8b56d") {
    const color = String(value || "").trim();
    return /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color) ? color : "#d8b56d";
  }

  function cssUrl(value = "") {
    const normalized = String(value || "").replaceAll("\\", "/");
    const href = new URL(normalized, window.location.href).href;
    return `url("${href.replaceAll('"', '\\"')}")`;
  }

  function setMeta(name, content) {
    document.querySelector(`meta[name="${name}"]`)?.setAttribute("content", content || "");
  }

  function setMetaProperty(property, content) {
    document.querySelector(`meta[property="${property}"]`)?.setAttribute("content", content || "");
  }

  function withOrnaments(items) {
    return items.filter(Boolean).map((item, index) => {
      if (index === 0) return item;
      return `<div class="card-ornament" aria-hidden="true"></div>${item}`;
    }).join("");
  }

  function slug(value) {
    return String(value || "invitacion")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  ns.helpers = {
    byId,
    setText,
    setImage,
    hide,
    eventDate,
    to24,
    formatDateText,
    whatsappUrl,
    copyText,
    escapeHtml,
    safeUrl,
    safeColor,
    cssUrl,
    setMeta,
    setMetaProperty,
    withOrnaments,
    slug
  };
})();
