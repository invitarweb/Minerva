(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};

  function setup(options = {}) {
    ns.decoraciones?.insertSectionOrnaments?.();
    prepareCardReveals();

    const items = document.querySelectorAll(".section-reveal, .card-reveal, .section-ornament");
    if (!("IntersectionObserver" in window)) {
      items.forEach(item => item.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.13, rootMargin: options.rootMargin || (document.body.dataset.revealAt75 === "true" ? "0px 0px -25% 0px" : "0px") });

    items.forEach(item => observer.observe(item));
  }

  function prepareCardReveals() {
    const layouts = document.querySelectorAll(".family-layout, .locations-layout, .timeline-layout, .gift-layout, .notes-layout, .dress-layout, .gallery-layout");
    const selector = ".family-card, .location-card, .timeline-card, .gift-card, .note-card, .swatch-group, .card-ornament";

    layouts.forEach(layout => {
      Array.from(layout.children).forEach((child, index) => {
        if (!child.matches(selector)) return;
        child.classList.add("card-reveal");
        child.style.setProperty("--reveal-delay", `${Math.min(index * 70, 280)}ms`);
      });
    });
  }

  ns.reveal = { setup, prepareCardReveals };
})();
