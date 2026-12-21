/* ══════════════════════════════════════════════════════════════
   Winner profile page — renders profile.html?org=<slug>
   Data comes from WINNERS in js/content.js.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const CONFIG = window.SITE_CONFIG || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => (/^(https?:|mailto:|tel:|assets\/|\.\/)/i.test(String(u || '')) ? esc(u) : '');

  /* ── Mobile menu ── */
  const navToggle = $('.nav-toggle');
  const nav = $('#site-nav');
  navToggle.addEventListener('click', () => {
    const open = navToggle.getAttribute('aria-expanded') !== 'true';
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
  });
  window.addEventListener('scroll', () => $('.site-header').classList.toggle('is-scrolled', window.scrollY > 8), { passive: true });

  /* ── Find the winner ── */
  const params = new URLSearchParams(location.search);
  const preview = params.has('preview');
  const slug = params.get('org');
  let winner = null;
  let year = null;
  Object.keys(window.WINNERS || {}).forEach((y) => {
    (window.WINNERS[y] || []).forEach((w) => { if (!winner && w.slug === slug) { winner = w; year = y; } });
  });

  const main = $('#profile');
  const published = preview || !!CONFIG.showWinners;
  if (!winner || !published) {
    main.innerHTML =
      '<section class="profile-empty container">' +
        '<img src="assets/Nation Builders.png" alt="Nation Builders: Powered by People">' +
        '<h1>' + (published ? 'Profile not found' : 'Winners will be announced in February 2027') + '</h1>' +
        '<p>' + (published ? 'We couldn’t find this organization’s profile.' : 'Winner profiles will be published here once the Nation Builders: Powered by People award winners are announced.') + '</p>' +
        '<a class="btn btn-red" href="index.html#winners">Back to Nation Builders</a>' +
      '</section>';
    return;
  }

  const p = winner.profile || {};
  const name = winner.name || 'Organization';
  document.title = name + ' | Nation Builders: Powered by People ' + year;
  const desc = $('meta[name="description"]');
  if (desc && p.about) desc.setAttribute('content', p.about.slice(0, 155));

  /* ── Pieces ── */
  const social = [
    ['website', p.website, 's-web', 'Website'],
    ['linkedin', p.social && p.social.linkedin, 's-linkedin', 'LinkedIn'],
    ['facebook', p.social && p.social.facebook, 's-facebook', 'Facebook'],
    ['instagram', p.social && p.social.instagram, 's-instagram', 'Instagram'],
    ['x', p.social && p.social.x, 's-x', 'X'],
  ].filter((s) => safeUrl(s[1]))
    .map((s) => '<a href="' + safeUrl(s[1]) + '" target="_blank" rel="noopener" aria-label="' + name + ' on ' + s[3] + '"><svg><use href="#' + s[2] + '"/></svg></a>')
    .join('');

  const logo = winner.logo
    ? '<img src="' + safeUrl(winner.logo) + '" alt="' + esc(name) + ' logo">'
    : '<span class="logo-placeholder">LOGO</span>';

  const nbBadge = (y) =>
    '<div class="nb-badge" role="img" aria-label="Nation Builders: Powered by People ' + esc(y) + ' winner">' +
      '<img src="assets/2026/nb-mark.png" alt="">' +
      '<span class="nb-badge-title">Nation<br>Builders</span>' +
      '<span class="nb-badge-sub">powered by people</span>' +
      '<span class="nb-badge-year">Winner ' + esc(y) + '</span>' +
    '</div>';

  const facts = [
    ['Industry', p.industry],
    ['Organization size', p.size],
    ['Location', p.location, p.mapUrl],
  ].filter((f) => f[1]).map((f) =>
    '<div class="fact"><dt>' + f[0] + '</dt><dd>' + esc(f[1]) +
      (safeUrl(f[2]) ? ' <a href="' + safeUrl(f[2]) + '" target="_blank" rel="noopener" class="map-link">View map <svg><use href="#i-arrow"/></svg></a>' : '') +
    '</dd></div>').join('');

  const highlights = (p.highlights || []).map((h) =>
    '<li><span class="hl-label">' + esc(h.label) + '</span><span class="hl-value">' + esc(h.value) + '</span></li>').join('');

  const badges = (p.recognitions || []).map((r, i) =>
    '<figure class="badge-card">' +
      (r.image ? '<img src="' + safeUrl(r.image) + '" alt="" loading="lazy">' : (i === 0 ? nbBadge(year) : '<span class="badge-ph" aria-hidden="true">BADGE</span>')) +
      '<figcaption>' + esc(r.label) + '</figcaption>' +
    '</figure>').join('');

  const gallery = (p.gallery || []).map((g) =>
    g ? '<img src="' + safeUrl(g) + '" alt="Life at ' + esc(name) + '" loading="lazy">'
      : '<div class="photo-ph"><svg class="ic"><use href="#i-photo"/></svg><span>Team photo</span></div>').join('');

  /* ── Page ── */
  main.innerHTML =
    '<section class="profile-hero">' +
      '<div class="container">' +
        '<a class="back-link" href="index.html' + (preview ? '?preview=1' : '') + '#winners"><svg><use href="#i-arrow"/></svg>All ' + esc(year) + ' winners</a>' +
        '<div class="hero-grid">' +
          '<div class="org-id reveal">' +
            '<div class="org-logo">' + logo + '</div>' +
            '<div><p class="eyebrow">Nation Builders: Powered by People ' + esc(year) + '</p><h1>' + esc(name) + '</h1>' +
            (social ? '<div class="social">' + social + '</div>' : '') + '</div>' +
          '</div>' +
          '<div class="hero-badge reveal reveal-right">' + nbBadge(year) + '</div>' +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section class="profile-body container">' +
      '<div class="about reveal">' +
        '<h2>About Organization</h2>' +
        '<p>' + esc(p.about || '') + '</p>' +
        (p.note ? '<p class="note">' + esc(p.note) + '</p>' : '') +
      '</div>' +
      (facts ? '<dl class="facts reveal">' + facts + '</dl>' : '') +
    '</section>' +

    (highlights ? '<section class="highlights"><div class="container"><h2 class="section-tag tag-maroon reveal">Nation Building Highlights</h2><ul class="hl-grid stagger">' + highlights + '</ul></div></section>' : '') +

    (p.quote && p.quote.text ?
      '<section class="org-quote container reveal"><h2>Organizational Quotes</h2>' +
        '<blockquote><p>“' + esc(p.quote.text) + '”</p><cite><strong>' + esc(p.quote.name) + '</strong>' + (p.quote.title ? ' – ' + esc(p.quote.title) : '') + '</cite></blockquote>' +
      '</section>' : '') +

    (badges ?
      '<section class="recognitions container"><h2 class="reveal">Recognitions Awarded by Great Place To Work®</h2>' +
        '<div class="badge-row stagger">' + badges + '</div>' +
      '</section>' : '') +

    (gallery ?
      '<section class="life container"><h2 class="reveal">Life at ' + esc(name) + '</h2><div class="gallery stagger">' + gallery + '</div></section>' : '') +

    '<section class="nominate">' +
      '<div class="container nominate-grid">' +
        '<div class="reveal">' +
          '<h2>Don’t See Your Organization Listed?</h2>' +
          '<p>Does your organization contribute to Sri Lanka’s progress through its people, planet and profit?</p>' +
          '<a class="btn btn-outline" href="index.html#register">Register interest for the next study</a>' +
        '</div>' +
        '<img src="assets/Nation Builders.png" alt="" class="reveal reveal-right" loading="lazy">' +
      '</div>' +
    '</section>';

  /* ── Reveal on scroll ── */
  const els = $$('.reveal, .stagger');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
    }), { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
  } else {
    els.forEach((el) => el.classList.add('is-visible'));
  }
  if (typeof window.gtag === 'function') window.gtag('event', 'winner_profile_view', { organization: name, year });
})();
