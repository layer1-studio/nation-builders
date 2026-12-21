/* ══════════════════════════════════════════════════════════════
   Nation Builders — page behaviour
   (content and switches live in js/content.js)
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const CONFIG = window.SITE_CONFIG || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const track = (name, params) => { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); };

  /* ─────────────── Hidden / feature-flagged sections ─────────────── */
  const preview = new URLSearchParams(location.search).has('preview');
  const features = {
    winners: preview || !!CONFIG.showWinners,
    panelists: preview || !!CONFIG.showPanelists,
    partners: preview || !!CONFIG.showPartners,
  };
  $$('[data-feature]').forEach((el) => { el.hidden = !features[el.dataset.feature]; });
  $$('[data-feature-off]').forEach((el) => { el.hidden = !!features[el.dataset.featureOff]; });
  if (preview) {
    const badge = document.createElement('div');
    badge.className = 'preview-badge';
    badge.textContent = 'Preview mode: hidden sections are visible';
    badge.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:60;background:#11131C;color:#fff;font:600 13px/1 Gilroy,sans-serif;padding:10px 14px;border-radius:4px;box-shadow:0 8px 20px rgba(0,0,0,.3)';
    document.body.appendChild(badge);
  }

  /* ─────────────── Header, progress bar, back-to-top ─────────────── */
  const header = $('.site-header');
  const progress = $('.scroll-progress');
  const toTop = $('.to-top');
  const headerH = () => header.offsetHeight;

  /* ─────────────── Mobile menu ─────────────── */
  const navToggle = $('.nav-toggle');
  const nav = $('#site-nav');
  const setMenu = (open) => {
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
  };
  navToggle.addEventListener('click', () => setMenu(navToggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', (e) => { if (nav.classList.contains('is-open') && !e.target.closest('.site-header')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ─────────────── In-page navigation + section focus ─────────────── */
  const sections = () => $$('main > section[data-section]').filter((s) => !s.hidden);
  let focusTimer = 0;
  let settleRaf = 0;

  function clearFocus() {
    clearTimeout(focusTimer);
    document.body.classList.remove('focus-mode');
    $$('main > section.is-focused').forEach((s) => s.classList.remove('is-focused'));
    ['wheel', 'touchstart', 'keydown'].forEach((ev) => window.removeEventListener(ev, onUserScroll));
  }
  function onUserScroll() { clearFocus(); }

  function focusSection(section) {
    clearFocus();
    if (reduceMotion || section.id === 'home') return;
    section.classList.add('is-focused');
    document.body.classList.add('focus-mode');
    // Wait until the smooth scroll has finished, then hold the highlight briefly.
    cancelAnimationFrame(settleRaf);
    let last = -1;
    let still = 0;
    const settle = () => {
      const y = window.scrollY;
      still = Math.abs(y - last) < 1 ? still + 1 : 0;
      last = y;
      if (still > 6) {
        focusTimer = setTimeout(clearFocus, 2600);
        ['wheel', 'touchstart', 'keydown'].forEach((ev) => window.addEventListener(ev, onUserScroll, { once: true, passive: true }));
        return;
      }
      settleRaf = requestAnimationFrame(settle);
    };
    settleRaf = requestAnimationFrame(settle);
  }

  function goTo(id) {
    const target = document.getElementById(id);
    if (!target || target.hidden) return false;
    const top = id === 'home' ? 0 : target.getBoundingClientRect().top + window.scrollY - headerH() + 1;
    window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    history.replaceState(null, '', '#' + id);
    focusSection(target);
    track('nav_click', { section: id });
    return true;
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    if (!id) return;
    if (goTo(id)) {
      e.preventDefault();
      setMenu(false);
    }
  });

  /* ─────────────── Scroll spy (active nav item) ─────────────── */
  const navLinks = $$('#site-nav a[href^="#"]');
  const linkFor = (id) => navLinks.find((a) => a.getAttribute('href') === '#' + id);
  function updateActive() {
    const list = sections();
    const line = headerH() + window.innerHeight * 0.3;
    let currentIdx = 0;
    list.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) currentIdx = i; });
    // Sections without their own menu item belong to the nearest one above.
    let link = null;
    for (let i = currentIdx; i >= 0 && !link; i--) link = linkFor(list[i].id);
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) link = linkFor('faq');
    navLinks.forEach((a) => a.classList.toggle('is-active', a === link));
  }

  /* ─────────────── Scroll-linked effects (rAF throttled) ─────────────── */
  const parallax = $$('.band-bg');
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
      header.classList.toggle('is-scrolled', y > 8);
      toTop.classList.toggle('is-shown', y > window.innerHeight * 0.9);
      if (!reduceMotion) {
        parallax.forEach((bg) => {
          const r = bg.parentElement.getBoundingClientRect();
          if (r.bottom < 0 || r.top > window.innerHeight) return;
          const offset = (r.top + r.height / 2 - window.innerHeight / 2) * -0.08;
          bg.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
        });
      }
      updateActive();
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  toTop.addEventListener('click', () => goTo('home'));

  /* ─────────────── Reveal on scroll ─────────────── */
  const revealEls = $$('.reveal, .stagger, .journey');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ─────────────── Hero video ─────────────── */
  function embedUrl(url) {
    let m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/);
    if (m) return { type: 'iframe', src: 'https://drive.google.com/file/d/' + m[1] + '/preview' };
    m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
    if (m) return { type: 'iframe', src: 'https://www.youtube-nocookie.com/embed/' + m[1] + '?autoplay=1&rel=0' };
    return { type: 'video', src: url };
  }
  const videoFrame = $('#video-frame');
  const videoBtn = $('#video-play');
  if (CONFIG.videoUrl) {
    videoBtn.addEventListener('click', () => {
      const v = embedUrl(CONFIG.videoUrl);
      videoFrame.innerHTML = v.type === 'iframe'
        ? '<iframe src="' + esc(v.src) + '" title="Nation Builders video" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>'
        : '<video src="' + esc(v.src) + '" controls autoplay playsinline></video>';
      track('video_play');
    });
  } else {
    videoBtn.disabled = true;
    videoBtn.style.cursor = 'default';
    videoBtn.insertAdjacentHTML('beforeend', '<span class="video-note">Coming soon</span>');
  }

  /* ─────────────── Winners (hidden until enabled) ─────────────── */
  const winners = window.WINNERS || {};
  const yearSelect = $('#winners-year');
  const winnerGrid = $('#winner-grid');
  function renderWinners(year) {
    winnerGrid.innerHTML = (winners[year] || []).map((w, i) => {
      const logo = w.logo ? '<img src="' + esc(w.logo) + '" alt="">' : 'LOGO';
      const href = w.profileUrl ? esc(w.profileUrl) : w.slug ? 'profile.html?org=' + encodeURIComponent(w.slug) + (preview ? '&preview=1' : '') : '#winners';
      return '<li style="animation-delay:' + (i * 0.06) + 's"><a href="' + href + '"><span class="w-logo">' + logo + '</span><span class="w-name">' + esc(w.name) + '</span></a></li>';
    }).join('');
  }
  if (yearSelect) {
    const years = Object.keys(winners).sort((a, b) => b - a);
    yearSelect.innerHTML = years.map((y) => '<option value="' + y + '">' + y + '</option>').join('');
    yearSelect.addEventListener('change', () => renderWinners(yearSelect.value));
    if (years.length) renderWinners(years[0]);
  }

  /* ─────────────── Panelists carousel (hidden until enabled) ─────────────── */
  const pTrack = $('#panelist-track');
  if (pTrack) {
    pTrack.innerHTML = (window.PANELISTS || []).map((p, i, all) =>
      '<article class="slide" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' of ' + all.length + '">' +
        (p.photo ? '<img class="slide-photo" src="' + esc(p.photo) + '" alt="' + esc(p.name) + '">' : '<div class="slide-photo" aria-hidden="true"></div>') +
        '<blockquote><p>' + esc(p.quote) + '</p><cite><strong>' + esc(p.name) + '</strong><em>' + esc(p.designation) + '</em><em>' + esc(p.company) + '</em></cite></blockquote>' +
      '</article>').join('');
  }
  $$('[data-carousel]').forEach((car) => {
    const trackEl = $('.carousel-track', car);
    const slides = Array.from(trackEl.children);
    const dots = $('[data-dots]', car);
    if (slides.length < 2) { $('.carousel-controls', car).hidden = true; return; }
    let idx = 0;
    let timer = 0;
    dots.innerHTML = slides.map((_, i) => '<button type="button" aria-label="Go to slide ' + (i + 1) + '"></button>').join('');
    const go = (n) => {
      idx = (n + slides.length) % slides.length;
      trackEl.style.transform = 'translateX(' + (-100 * idx) + '%)';
      slides.forEach((s, i) => s.setAttribute('aria-hidden', String(i !== idx)));
      Array.from(dots.children).forEach((d, i) => d.setAttribute('aria-current', String(i === idx)));
    };
    const delay = Number(car.dataset.autoplay) || 0;
    const play = () => { if (delay && !reduceMotion) { clearInterval(timer); timer = setInterval(() => go(idx + 1), delay); } };
    const stop = () => clearInterval(timer);
    $('[data-prev]', car).addEventListener('click', () => { go(idx - 1); play(); });
    $('[data-next]', car).addEventListener('click', () => { go(idx + 1); play(); });
    dots.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { go(Array.from(dots.children).indexOf(b)); play(); } });
    car.addEventListener('mouseenter', stop);
    car.addEventListener('mouseleave', play);
    car.addEventListener('focusin', stop);
    car.addEventListener('focusout', play);
    let startX = null;
    car.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    car.addEventListener('touchend', (e) => {
      if (startX == null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1));
      startX = null; play();
    });
    go(0); play();
  });

  /* ─────────────── Partners marquee (hidden until enabled) ─────────────── */
  const partnerTrack = $('#partner-track');
  if (partnerTrack) {
    const items = (window.PARTNERS || []).map((p) => {
      const inner = p.logo ? '<img src="' + esc(p.logo) + '" alt="' + esc(p.name) + '">' : esc(p.name) + ' logo';
      return p.url ? '<a class="partner" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + inner + '</a>' : '<div class="partner">' + inner + '</div>';
    }).join('');
    // Duplicated once so the loop is seamless; the copy is hidden from screen readers.
    partnerTrack.innerHTML = items + '<div style="display:contents" aria-hidden="true">' + items + '</div>';
  }

  /* ─────────────── FAQ: topic tabs + accordion ─────────────── */
  const tabs = $$('.faq-topics [role="tab"]');
  function selectTab(tab, moveFocus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (moveFocus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (e.key in keys) { e.preventDefault(); selectTab(tabs[(i + keys[e.key] + tabs.length) % tabs.length], true); }
      else if (e.key === 'Home') { e.preventDefault(); selectTab(tabs[0], true); }
      else if (e.key === 'End') { e.preventDefault(); selectTab(tabs[tabs.length - 1], true); }
    });
  });
  $$('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      btn.closest('.faq-item').classList.toggle('is-open', open);
      if (open) track('faq_open', { question: btn.textContent.trim() });
    });
  });
  // FAQPage structured data, built from the questions visible on the page.
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: $$('.faq-item').map((item) => ({
      '@type': 'Question',
      name: $('.faq-q span', item).textContent.trim(),
      acceptedAnswer: { '@type': 'Answer', text: $('.faq-a p', item).textContent.trim() },
    })),
  };
  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify(faqLd);
  document.head.appendChild(ld);

  /* ─────────────── Registration form ─────────────── */
  const form = $('#register-form');
  const thanks = $('#form-thanks');
  const errorBox = $('#form-error');
  const submitBtn = $('#form-submit');
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  function showError(html) { errorBox.innerHTML = html; errorBox.hidden = false; }

  function validate() {
    let firstBad = null;
    const mark = (el, bad) => {
      const target = el.type === 'checkbox' ? el.closest('.check') : el;
      target.classList.toggle('is-invalid', bad);
      el.setAttribute('aria-invalid', String(bad));
      if (bad && !firstBad) firstBad = el;
    };
    mark(form.name, !form.name.value.trim());
    mark(form.organization, !form.organization.value.trim());
    mark(form.email, !emailOk(form.email.value.trim()));
    mark(form.consent_processing, !form.consent_processing.checked);
    if (firstBad) {
      showError('Please complete your full name, organization, a valid email address, and the data-processing consent.');
      firstBad.focus();
      return false;
    }
    errorBox.hidden = true;
    return true;
  }
  $$('input, textarea, select', form).forEach((el) => el.addEventListener('input', () => {
    (el.type === 'checkbox' ? el.closest('.check') : el).classList.remove('is-invalid');
  }));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const v = (n) => form[n].value.trim();
    const payload = {
      _subject: 'Nation Builders registration of interest — ' + v('organization'),
      _template: 'table',
      _honey: form._honey.value,
      'Full name': v('name'),
      Designation: v('designation'),
      Organization: v('organization'),
      'Contact number': v('phone'),
      email: v('email'),
      'How did you hear about us': v('heard_about_us'),
      Message: v('message'),
      'Consent: data processing': form.consent_processing.checked ? 'Yes' : 'No',
      'Consent: Culture Insights & updates': form.consent_updates.checked ? 'Yes' : 'No',
      'Submitted from': location.href.split('#')[0],
    };
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    try {
      const res = await fetch(CONFIG.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) === 'false') throw new Error(data.message || 'HTTP ' + res.status);
      form.hidden = true;
      thanks.hidden = false;
      thanks.focus();
      track('generate_lead', { form: 'nation_builders_register' });
    } catch (err) {
      console.error('Registration submission failed:', err);
      const mail = CONFIG.formFallbackEmail;
      showError('Sorry, we couldn’t send your details just now. Please try again, or email us at <a href="mailto:' + mail + '">' + mail + '</a>.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Register Interest';
    }
  });
  $('#form-reset').addEventListener('click', () => {
    form.reset();
    thanks.hidden = true;
    form.hidden = false;
    form.name.focus();
  });

  onScroll();
})();
