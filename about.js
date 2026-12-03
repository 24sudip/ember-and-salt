/* Ember & Salt — About page interactivity */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // ---- Header ----
  const header = $('.site-header');
  const navToggle = $('#navToggle');
  const navLinks = $('#navLinks');

  const setScrolled = () => header.classList.toggle('scrolled', window.scrollY > 24);
  window.addEventListener('scroll', setScrolled, { passive: true });
  setScrolled();

  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  });

  document.addEventListener('click', (e) => {
    if (!navLinks.classList.contains('open')) return;
    if (header.contains(e.target)) return;
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });

  $$('a', navLinks).forEach((a) => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // ---- Back to top ----
  $$('a[href="#top"], [data-back-to-top]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  // ---- Reveal on scroll ----
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  // ---- Newsletter ----
  const newsletterForm = $('#newsletterForm');
  const newsletterMsg = $('#newsletterMsg');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = ($('#newsletterEmail').value || '').trim();
      newsletterMsg.hidden = false;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        newsletterMsg.style.color = '#F0A8A8';
        newsletterMsg.textContent = 'Please enter a valid email address.';
        return;
      }
      newsletterMsg.style.color = '#A8C08E';
      newsletterMsg.textContent = 'Thanks! You\'re on the list.';
      newsletterForm.reset();
    });
  }

  // ---- Footer year ----
  $('#year').textContent = String(new Date().getFullYear());
})();
