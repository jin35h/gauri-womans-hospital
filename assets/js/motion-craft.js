/**
 * Gauri Women's Hospital — Crafted Motion Engine
 * Combines patterns from Animmaster Lib (GSAP/ScrollTrigger/Lenis/Magnetic),
 * Skiper UI (Notch header, tactile accordions, depth cards),
 * and Vengeance UI (Pointer-tracking Glow Cards, rAF spotlight).
 */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

  // 1. Skiper UI: Sticky Header Scroll Transition
  function initStickyHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const onScroll = () => {
      if (window.scrollY > 24) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 2. Vengeance UI: Pointer-Tracking Glow Border Cards (--mx / --my)
  function initGlowCards() {
    if (prefersReducedMotion || isCoarsePointer) return;
    const cards = document.querySelectorAll('.vui-glow-card');
    if (!cards.length) return;

    cards.forEach((card) => {
      let rafId = null;
      card.addEventListener('pointermove', (e) => {
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          card.style.setProperty('--mx', `${x}px`);
          card.style.setProperty('--my', `${y}px`);
          rafId = null;
        });
      });
    });
  }

  // 3. Animmaster Lib: Subtle Magnetic CTA Pull (<= 6px)
  function initMagneticButtons() {
    if (prefersReducedMotion || isCoarsePointer) return;
    const targets = document.querySelectorAll('.aml-magnetic');
    if (!targets.length) return;

    targets.forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        btn.style.transform = `translate3d(${(relX * 8).toFixed(2)}px, ${(relY * 6).toFixed(2)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // 4. Skiper UI: Accessible FAQ Accordion
  function initAccordions() {
    const triggers = document.querySelectorAll('.sui-accordion__trigger');
    if (!triggers.length) return;

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('.sui-accordion__item');
        const isOpen = item.classList.contains('is-open');
        const group = item.closest('.sui-accordion');

        // Close siblings in same accordion group for clean reading
        if (group) {
          group.querySelectorAll('.sui-accordion__item.is-open').forEach((openItem) => {
            if (openItem !== item) {
              openItem.classList.remove('is-open');
              const btn = openItem.querySelector('.sui-accordion__trigger');
              if (btn) btn.setAttribute('aria-expanded', 'false');
            }
          });
        }

        item.classList.toggle('is-open', !isOpen);
        trigger.setAttribute('aria-expanded', String(!isOpen));
      });
    });
  }

  // 5. Animmaster Lib: GSAP + ScrollTrigger (Natural Native Scroll)
  function initGSAPAnimations() {
    if (prefersReducedMotion) return;
    if (typeof window.gsap === 'undefined') return;
    const gsap = window.gsap;

    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // Hero Entrance Choreography (keeps LCP immediately visible, animates subtle Y/scale)
    const hero = document.querySelector('.hero');
    if (hero) {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.85 } });
      tl.from('.hero .eyebrow, .hero .hero__tagline', { y: 14, opacity: 0.15, stagger: 0.08 })
        .from('.hero h1', { y: 18, duration: 0.8 }, '-=0.65')
        .from('.hero .hero__subtitle, .hero .hero__doctor-strip', { y: 14, opacity: 0.2, stagger: 0.1 }, '-=0.55')
        .from('.hero .hero__actions .btn', { y: 12, opacity: 0.25, stagger: 0.08 }, '-=0.5')
        .from('.hero__portrait-frame', { scale: 0.97, y: 16, duration: 0.95 }, '-=0.75');
    }

    // ScrollTrigger Section Reveals (one-shot, no scroll-jacking or continuous scrub)
    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.72,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true
          }
        });
      });

      // Staggered Grids (Services, Trust, Articles, Experience)
      gsap.utils.toArray('[data-stagger-grid]').forEach((grid) => {
        const items = grid.children;
        if (!items.length) return;
        gsap.from(items, {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: grid,
            start: 'top 86%',
            once: true
          }
        });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initStickyHeader();
    initGlowCards();
    initMagneticButtons();
    initAccordions();
    initGSAPAnimations();
  });
})();
