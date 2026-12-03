/* Ember & Salt — interactivity */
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

  $$('a[href^="#"]', navLinks).forEach((a) => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // ---- Back to top ----
  $$('a[href="#top"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  // ---- Active nav on scroll ----
  const sections = $$('main section[id]');
  const navAnchors = $$('a[href^="#"]', navLinks);
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
    });
  }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });
  sections.forEach((s) => sectionObserver.observe(s));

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

  // ---- Menu filter ----
  const tabs = $$('.menu-tab');
  const menuItems = $$('.menu-item');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const cat = tab.dataset.category;
      tabs.forEach((t) => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      menuItems.forEach((item) => {
        const show = cat === 'all' || item.dataset.category === cat;
        item.classList.toggle('is-hidden', !show);
      });
    });
  });

  // ---- Opening hours status ----
  const schedule = [
    null,                                      // Sun handled as 0
    null,                                      // Mon closed
    { open: 17 * 60, close: 22 * 60 },         // Tue
    { open: 17 * 60, close: 22 * 60 },         // Wed
    { open: 17 * 60, close: 22 * 60 },         // Thu
    { open: 17 * 60, close: 24 * 60 },         // Fri (midnight)
    { open: 12 * 60, close: 24 * 60 },         // Sat
  ];
  schedule[0] = { open: 12 * 60, close: 21 * 60 }; // Sun

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const hoursListItems = $$('#hoursList li');
  const now = new Date();
  const todayIdx = now.getDay();
  hoursListItems.forEach((li, i) => {
    // List starts Monday (index 0 in list = Monday day 1)
    const dayIdx = (i + 1) % 7;
    if (dayIdx === todayIdx) li.classList.add('today');
  });

  const statusPill = $('#statusPill');
  const statusText = $('#statusText');
  const todaySchedule = schedule[todayIdx];
  const minsNow = now.getHours() * 60 + now.getMinutes();
  let isOpen = false;
  if (todaySchedule) isOpen = minsNow >= todaySchedule.open && minsNow < todaySchedule.close;

  if (isOpen) {
    statusPill.classList.remove('closed');
    statusText.textContent = "We're open now — come on in!";
  } else {
    statusPill.classList.add('closed');
    const nextDay = dayNames[todayIdx];
    if (todaySchedule && minsNow < todaySchedule.open) {
      const h = Math.floor(todaySchedule.open / 60);
      const m = todaySchedule.open % 60;
      const ampm = h >= 12 ? 'pm' : 'am';
      const h12 = h % 12 || 12;
      statusText.textContent = `Closed now — opens today at ${h12}:${String(m).padStart(2,'0')} ${ampm}`;
    } else {
      // find next open day
      let next = (todayIdx + 1) % 7;
      for (let c = 0; c < 7; c++) { if (schedule[next]) break; next = (next + 1) % 7; }
      const nh = Math.floor(schedule[next].open / 60);
      const nm = schedule[next].open % 60;
      const nampm = nh >= 12 ? 'pm' : 'am';
      const nh12 = nh % 12 || 12;
      statusText.textContent = `Closed now — opens ${dayNames[next]} at ${nh12}:${String(nm).padStart(2,'0')} ${nampm}`;
    }
  }

  // ---- Reservation form setup ----
  const resDate = $('#resDate');
  const resTime = $('#resTime');
  const todayStr = now.toISOString().split('T')[0];
  resDate.min = todayStr;
  resDate.value = todayStr;

  const timeSlots = [];
  for (let h = 17; h <= 21; h++) {
    for (let m = 0; m < 60; m += 30) {
      if (h === 21 && m > 0) continue;
      const ampm = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 || 12;
      const label = `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
      const val = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
      timeSlots.push({ val, label });
    }
  }
  // Weekend lunch slots
  const lunchSlots = [];
  for (let h = 12; h <= 16; h++) {
    for (let m = 0; m < 60; m += 30) {
      const ampm = 'PM';
      const h12 = h % 12 || 12;
      const label = `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
      const val = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
      lunchSlots.push({ val, label });
    }
  }

  function populateTimes() {
    const d = new Date(resDate.value + 'T00:00:00');
    const day = d.getDay();
    const isWeekendLunch = day === 0 || day === 6;
    const isFridaySat = day === 5 || day === 6;
    const slots = [];
    if (isWeekendLunch) slots.push(...lunchSlots);
    slots.push(...timeSlots);
    if (isFridaySat) {
      slots.push({ val: '21:30', label: '9:30 PM' }, { val: '22:00', label: '10:00 PM' }, { val: '22:30', label: '10:30 PM' });
    }

    const prev = resTime.value;
    resTime.innerHTML = '<option value="" disabled selected>Select a time</option>';
    if (day === 1) {
      const opt = document.createElement('option');
      opt.disabled = true;
      opt.textContent = 'Closed on Mondays — please choose another day';
      resTime.appendChild(opt);
      return;
    }
    slots.forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s.val;
      opt.textContent = s.label;
      resTime.appendChild(opt);
    });
    if (slots.some(s => s.val === prev)) resTime.value = prev;
  }
  populateTimes();
  resDate.addEventListener('change', populateTimes);

  // ---- Modal ----
  const modal = $('#confirmModal');
  const modalTitle = $('#modalTitle');
  const modalText = $('#modalText');
  let lastFocus = null;

  function openModal(title, text) {
    lastFocus = document.activeElement;
    modalTitle.textContent = title;
    modalText.textContent = text;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const close = modal.querySelector('.modal-close');
    close && close.focus();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  // ---- Reservation submit ----
  const resForm = $('#reservationForm');
  const resError = $('#resError');
  resForm.addEventListener('submit', (e) => {
    e.preventDefault();
    resError.hidden = true;
    const data = new FormData(resForm);
    const name = (data.get('name') || '').trim();
    const email = (data.get('email') || '').trim();
    const date = data.get('date');
    const time = data.get('time');
    const party = data.get('party');

    if (!name || !email || !date || !time) {
      resError.textContent = 'Please fill in all required fields so we can hold your table.';
      resError.hidden = false;
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      resError.textContent = 'Please enter a valid email address.';
      resError.hidden = false;
      return;
    }
    const d = new Date(date + 'T00:00:00');
    if (d.getDay() === 1) {
      resError.textContent = "We're closed on Mondays. Please pick another day.";
      resError.hidden = false;
      return;
    }

    const niceDate = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const [hh, mm] = time.split(':').map(Number);
    const ampm = hh >= 12 ? 'PM' : 'AM';
    const h12 = hh % 12 || 12;
    const niceTime = `${h12}:${String(mm).padStart(2,'0')} ${ampm}`;
    const guests = party === '1' ? '1 guest' : `${party} guests`;

    openModal('You\'re all set!', `Thanks, ${name.split(/\s+/)[0]}! Your table for ${guests} is reserved for ${niceDate} at ${niceTime}. A confirmation is on its way to ${email}.`);
    resForm.reset();
    resDate.value = todayStr;
    populateTimes();
  });

  // ---- Contact submit ----
  const contactForm = $('#contactForm');
  const contactError = $('#contactError');
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    contactError.hidden = true;
    const data = new FormData(contactForm);
    const name = (data.get('name') || '').trim();
    const email = (data.get('email') || '').trim();
    const subject = (data.get('subject') || '').trim();
    const message = (data.get('message') || '').trim();
    if (!name || !email || !subject || !message) {
      contactError.textContent = 'Please fill in all fields before sending your message.';
      contactError.hidden = false;
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      contactError.textContent = 'Please enter a valid email address.';
      contactError.hidden = false;
      return;
    }
    openModal('Message sent!', `Thanks for reaching out, ${name.split(/\s+/)[0]}. We'll get back to you at ${email} as soon as we can.`);
    contactForm.reset();
  });

  // ---- Newsletter ----
  const newsletterForm = $('#newsletterForm');
  const newsletterMsg = $('#newsletterMsg');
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

  // ---- Footer year ----
  $('#year').textContent = String(new Date().getFullYear());
})();
