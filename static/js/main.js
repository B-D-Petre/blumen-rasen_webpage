/* ═══════════════════════════════════════════════════════════
   VERDE & FLOR  –  SPA Controller
   Loads content from /api/content and renders pages from JSON
═══════════════════════════════════════════════════════════ */

let SITE = null;  // full JSON data

// ── Utility: create DOM element shorthand ──────────────────
function el(tag, cls, inner) {
  const e = document.createElement(tag);
  if (cls)   e.className = cls;
  if (inner !== undefined) e.innerHTML = inner;
  return e;
}

// ── Image helper: returns an <img> or a styled placeholder div ──
function imgEl(src, alt, cls = '') {
  if (!src) return placeholderDiv(alt, cls);
  const img = document.createElement('img');
  img.src   = `/static/${src}`;
  img.alt   = alt || '';
  img.onerror = function () {
    const ph = placeholderDiv(alt || src.split('/').pop().split('.')[0], cls);
    this.parentNode && this.parentNode.replaceChild(ph, this);
  };
  return img;
}

function placeholderDiv(label, cls = '') {
  const div  = el('div', `card-img placeholder ${cls}`.trim());
  const icon = el('span', '', '✦');
  const lbl  = el('span', 'ph-label', label || 'foto aquí');
  div.appendChild(icon);
  div.appendChild(lbl);
  return div;
}

// ── Hero background helper ─────────────────────────────────
function buildHeroBg(imagePath) {
  const bg = el('div', 'hero-bg');
  if (imagePath) {
    const testImg = new Image();
    testImg.onload  = () => { bg.style.backgroundImage = `url('/static/${imagePath}')`; };
    testImg.onerror = () => { bg.classList.add('no-image'); };
    testImg.src = `/static/${imagePath}`;
  } else {
    bg.classList.add('no-image');
  }
  return bg;
}

// ─────────────────────────────────────────────────────────────
// PAGE RENDERERS
// ─────────────────────────────────────────────────────────────

/* ── INICIO ── */
function renderInicio(data) {
  const frag = document.createDocumentFragment();

  // Hero
  const hero = el('section', 'hero-section');
  hero.appendChild(buildHeroBg(data.hero.image));
  hero.appendChild(el('div', 'hero-overlay'));
  const hc = el('div', 'hero-content container');
  hc.innerHTML = `
    <span class="eyebrow">${SITE.site.name}</span>
    <h1>${data.hero.title}</h1>
    <p>${data.hero.subtitle}</p>
    <button class="btn btn-primary" data-nav="${data.hero.cta_target}">${data.hero.cta_label}</button>
  `;
  hero.appendChild(hc);
  frag.appendChild(hero);

  // About split
  const aboutSec = el('section', 'section section-alt');
  const aboutWrap = el('div', 'container');
  const split = el('div', 'about-split');

  // image side
  const picWrap = el('div', 'about-img-wrap');
  picWrap.appendChild(imgEl(data.about.image, data.about.title || 'Sobre nosotros'));
  split.appendChild(picWrap);

  // text side
  const txt = el('div', 'about-text');
  txt.innerHTML = `
    <span class="section-label">${SITE.site.name}</span>
    <h2>${data.about.title}</h2>
    <p>${data.about.text}</p>
    <button class="btn btn-outline-green" data-nav="contactenos">Contáctenos</button>
  `;
  split.appendChild(txt);
  aboutWrap.appendChild(split);
  aboutSec.appendChild(aboutWrap);
  frag.appendChild(aboutSec);

  // Stats
  const statsSec = el('div', 'stats-bar');
  const statsWrap = el('div', 'container');
  const grid = el('div', 'stats-grid');
  data.stats.forEach(s => {
    grid.innerHTML += `
      <div class="stat-item">
        <div class="stat-value">${s.value}</div>
        <div class="stat-label">${s.label}</div>
      </div>`;
  });
  statsWrap.appendChild(grid);
  statsSec.appendChild(statsWrap);
  frag.appendChild(statsSec);

  // Services preview
  const srvSec = el('section', 'section section-green');
  const srvWrap = el('div', 'container');
  srvWrap.innerHTML = `
    <div class="section-header">
      <span class="section-label">Lo que hacemos</span>
      <h2>Nuestros Servicios</h2>
      <div class="divider"></div>
    </div>`;
  const srvGrid = el('div', 'cards-grid cards-grid-4');
  data.services_preview.forEach(srv => {
    const card = el('div', 'card service-preview-card');
    card.dataset.nav = srv.id;
    const imgWrap = el('div', 'card-img');
    imgWrap.appendChild(imgEl(srv.image, srv.title));
    card.appendChild(imgWrap);
    const body = el('div', 'card-body');
    body.innerHTML = `<h3>${srv.title}</h3><p>${srv.text}</p>`;
    card.appendChild(body);
    srvGrid.appendChild(card);
  });
  srvWrap.appendChild(srvGrid);
  srvSec.appendChild(srvWrap);
  frag.appendChild(srvSec);

  return frag;
}

/* ── GENERIC SERVICE PAGE (floristería / sistemas-riego / asistencia) ── */
function renderServicePage(data, pageId) {
  const frag = document.createDocumentFragment();
  const items = data.services || data.categories || [];

  // Hero
  frag.appendChild(buildInnerHero(data.hero));

  // Intro
  if (data.intro) {
    const sec = el('section', 'section section-alt');
    const wrap = el('div', 'container');
    wrap.innerHTML = `
      <div class="intro-section">
        <span class="section-label">${data.hero.title}</span>
        <h2>${data.intro.title}</h2>
        <div class="divider"></div>
        <p style="margin-top:1.25rem">${data.intro.text}</p>
      </div>`;
    sec.appendChild(wrap);
    frag.appendChild(sec);
  }

  // Cards grid
  if (items.length) {
    const sec = el('section', 'section section-green');
    const wrap = el('div', 'container');
    const grid = el('div', 'cards-grid cards-grid-2');
    items.forEach(item => {
      const card = el('div', 'card');
      const imgWrap = el('div', 'card-img');
      imgWrap.appendChild(imgEl(item.image, item.title));
      card.appendChild(imgWrap);
      const body = el('div', 'card-body');
      body.innerHTML = `<h3>${item.title}</h3><p>${item.text}</p>`;
      card.appendChild(body);
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    sec.appendChild(wrap);
    frag.appendChild(sec);
  }

  // Process steps (paisajismo)
  if (data.process) {
    const sec = el('section', 'section section-alt');
    const wrap = el('div', 'container');
    wrap.innerHTML = `
      <div class="section-header">
        <span class="section-label">Cómo trabajamos</span>
        <h2>${data.process.title}</h2>
        <div class="divider"></div>
      </div>`;
    const stepsGrid = el('div', 'steps-grid');
    data.process.steps.forEach(step => {
      stepsGrid.innerHTML += `
        <div class="step-item">
          <div class="step-number">${step.number}</div>
          <h3>${step.title}</h3>
          <p>${step.text}</p>
        </div>`;
    });
    wrap.appendChild(stepsGrid);
    sec.appendChild(wrap);
    frag.appendChild(sec);
  }

  // CTA
  if (data.cta) frag.appendChild(buildCtaBanner(data.cta));

  return frag;
}

/* ── MANTENIMIENTO ── */
function renderMantenimiento(data) {
  const frag = document.createDocumentFragment();

  frag.appendChild(buildInnerHero(data.hero));

  // Intro
  const introSec = el('section', 'section section-alt');
  const introWrap = el('div', 'container');
  introWrap.innerHTML = `
    <div class="intro-section">
      <span class="section-label">${data.hero.title}</span>
      <h2>${data.intro.title}</h2>
      <div class="divider"></div>
      <p style="margin-top:1.25rem">${data.intro.text}</p>
    </div>`;
  introSec.appendChild(introWrap);
  frag.appendChild(introSec);

  // Plans
  const plansSec = el('section', 'section section-green');
  const plansWrap = el('div', 'container');
  plansWrap.innerHTML = `
    <div class="section-header">
      <span class="section-label">Nuestros Planes</span>
      <h2>Elige el plan ideal para ti</h2>
      <div class="divider"></div>
    </div>`;
  const plansGrid = el('div', 'cards-grid cards-grid-3');
  data.plans.forEach(plan => {
    const card = el('div', 'plan-card');
    if (plan.image) {
      const imgWrap = el('div', 'card-img');
      imgWrap.appendChild(imgEl(plan.image, plan.title));
      card.appendChild(imgWrap);
    }
    const header = el('div', 'plan-header');
    header.innerHTML = `<h3>${plan.title}</h3><span class="plan-frequency">${plan.frequency}</span>`;
    const body = el('div', 'plan-body');
    body.innerHTML = `<p>${plan.text}</p>`;
    const featuresList = el('ul', 'plan-features');
    plan.features.forEach(f => { featuresList.innerHTML += `<li>${f}</li>`; });
    body.appendChild(featuresList);
    card.appendChild(header);
    card.appendChild(body);
    plansGrid.appendChild(card);
  });
  plansWrap.appendChild(plansGrid);
  plansSec.appendChild(plansWrap);
  frag.appendChild(plansSec);

  if (data.cta) frag.appendChild(buildCtaBanner(data.cta));
  return frag;
}

/* ── CONTACTENOS ── */
function renderContactenos(data) {
  const frag = document.createDocumentFragment();

  frag.appendChild(buildInnerHero(data.hero));

  const sec = el('section', 'section section-alt');
  const wrap = el('div', 'container');
  const grid = el('div', 'contact-grid');

  // Info column
  const info = el('div', 'contact-info');
  info.innerHTML = `<h2>${data.intro.title}</h2><p>${data.intro.text}</p>`;
  const details = el('div', 'contact-details');
  const icons = { phone: '📞', email: '✉️', address: '📍', hours: '🕐' };
  const labels = { phone: 'Teléfono', email: 'Correo', address: 'Dirección', hours: 'Horario' };
  Object.entries(data.info).forEach(([key, val]) => {
    details.innerHTML += `
      <div class="contact-detail">
        <div class="detail-icon">${icons[key] || '✦'}</div>
        <div class="detail-body">
          <strong>${labels[key] || key}</strong>
          <span>${val}</span>
        </div>
      </div>`;
  });
  info.appendChild(details);
  grid.appendChild(info);

  // Form column
  const formBox = el('div', 'contact-form');
  formBox.innerHTML = `<h3>${data.form.title}</h3>`;
  const form = el('form', '', '');
  form.id = 'contact-form';

  data.form.fields.forEach(field => {
    const group = el('div', 'form-group');
    group.innerHTML = `<label for="cf-${field.id}">${field.label}</label>`;

    let input;
    if (field.type === 'textarea') {
      input = el('textarea');
      input.placeholder = field.placeholder || '';
    } else if (field.type === 'select') {
      input = el('select');
      input.innerHTML = `<option value="">Selecciona una opción</option>`;
      field.options.forEach(opt => {
        input.innerHTML += `<option value="${opt}">${opt}</option>`;
      });
    } else {
      input = el('input');
      input.type = field.type;
      input.placeholder = field.placeholder || '';
    }
    input.id   = `cf-${field.id}`;
    input.name = field.id;
    group.appendChild(input);
    form.appendChild(group);
  });

  const submitBtn = el('button', 'btn btn-primary', data.form.submit_label);
  submitBtn.type = 'submit';
  submitBtn.style.width = '100%';
  form.appendChild(submitBtn);

  const msg = el('div', 'form-message', '');
  msg.id = 'form-message';
  form.appendChild(msg);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando…';
    const payload = {};
    data.form.fields.forEach(f => {
      payload[f.id] = document.getElementById(`cf-${f.id}`)?.value || '';
    });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      msg.className = 'form-message ' + (json.ok ? 'success' : 'error');
      msg.textContent = json.ok ? data.form.success_msg : (json.message || data.form.error_msg);
      msg.style.display = 'block';
      if (json.ok) form.reset();
    } catch {
      msg.className = 'form-message error';
      msg.textContent = data.form.error_msg;
      msg.style.display = 'block';
    }
    submitBtn.disabled = false;
    submitBtn.textContent = data.form.submit_label;
  });

  formBox.appendChild(form);
  grid.appendChild(formBox);
  wrap.appendChild(grid);
  sec.appendChild(wrap);
  frag.appendChild(sec);
  return frag;
}

/* ── HELPERS ── */
function buildInnerHero(hero) {
  const section = el('section', 'hero-section hero-inner');
  section.appendChild(buildHeroBg(hero.image));
  section.appendChild(el('div', 'hero-overlay'));
  const hc = el('div', 'hero-content container');
  hc.innerHTML = `<h1>${hero.title}</h1><p>${hero.subtitle}</p>`;
  section.appendChild(hc);
  return section;
}

function buildCtaBanner(cta) {
  const sec = el('section', 'cta-banner');
  const wrap = el('div', 'container');
  wrap.innerHTML = `
    <h2>${cta.text}</h2>
    <button class="btn btn-outline-white" data-nav="${cta.target}">${cta.label}</button>`;
  sec.appendChild(wrap);
  return sec;
}

// ─────────────────────────────────────────────────────────────
// ROUTING
// ─────────────────────────────────────────────────────────────
const PAGE_MAP = {
  inicio:          d => renderInicio(d),
  floristeria:     d => renderServicePage(d, 'floristeria'),
  paisajismo:      d => renderServicePage(d, 'paisajismo'),
  mantenimiento:   d => renderMantenimiento(d),
  asistencia:      d => renderServicePage(d, 'asistencia'),
  'sistemas-riego':d => renderServicePage(d, 'sistemas-riego'),
  'vivero-urbano': d => renderServicePage(d, 'vivero-urbano'),
  contactenos:     d => renderContactenos(d),
};

const PAGE_KEYS = {
  inicio:           'inicio',
  floristeria:      'floristeria',
  paisajismo:       'paisajismo',
  mantenimiento:    'mantenimiento',
  asistencia:       'asistencia',
  'sistemas-riego': 'sistemas-riego',
  'vivero-urbano':  'vivero-urbano',
  contactenos:      'contactenos',
};

function navigate(pageId) {
  if (!SITE) return;
  const pages = SITE.pages;
  const key   = PAGE_KEYS[pageId] || 'inicio';
  const data  = pages[key];

  if (!data) {
    console.warn('Page not found:', pageId);
    return;
  }

  const renderer = PAGE_MAP[key];
  if (!renderer) return;

  window.location.hash = key;

  // Update nav active state
  document.querySelectorAll('#nav-list a').forEach(a => {
    a.classList.toggle('active', a.dataset.pageId === key);
  });

  // Render
  const main = document.getElementById('page-content');
  main.innerHTML = '';
  const content = el('div', 'page-enter');
  content.appendChild(renderer(data));
  main.appendChild(content);

  // Close mobile nav
  const nav = document.getElementById('main-nav');
  nav.classList.remove('open');
  document.getElementById('nav-toggle').classList.remove('open');

  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Bind data-nav buttons
  main.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.nav));
  });
}

// ─────────────────────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────────────────────
async function init() {
  try {
    const res  = await fetch('/api/content');
    SITE       = await res.json();
  } catch (err) {
    console.error('Error loading content:', err);
    document.getElementById('page-content').innerHTML =
      '<div style="padding:4rem;text-align:center;color:#666">Error al cargar el contenido. Por favor recarga la página.</div>';
    return;
  }

  // Update site name & page title dynamically
  document.title = SITE.site.name;
  document.querySelectorAll('.logo-text').forEach(e => e.textContent = SITE.site.name);

  // Build nav
  const navList = document.getElementById('nav-list');
  SITE.nav.forEach(item => {
    const li = el('li');
    const a  = el('a', '', item.label);
    a.href           = `#${item.id}`;
    a.dataset.pageId = item.id;
    a.addEventListener('click', (e) => { e.preventDefault(); navigate(item.id); });
    li.appendChild(a);
    navList.appendChild(li);
  });

  // Update logo link
  document.getElementById('site-logo-link').addEventListener('click', (e) => {
    e.preventDefault(); navigate('inicio');
  });

  // Build footer
  const f = SITE.site.footer;
  document.getElementById('footer-description').textContent = f.description;
  document.getElementById('footer-phone').textContent       = `📞 ${f.phone}`;
  document.getElementById('footer-email').textContent       = `✉️ ${f.email}`;
  document.getElementById('footer-address').textContent     = `📍 ${f.address}`;
  document.getElementById('footer-copyright').textContent   = f.copyright;

  const footerNavList = document.getElementById('footer-nav-list');
  SITE.nav.filter(n => n.id !== 'inicio' && n.id !== 'contactenos').forEach(item => {
    const li = el('li');
    const a  = el('a', '', item.label);
    a.href = `#${item.id}`;
    a.addEventListener('click', (e) => { e.preventDefault(); navigate(item.id); });
    li.appendChild(a);
    footerNavList.appendChild(li);
  });

  // Header scroll shadow
  window.addEventListener('scroll', () => {
    document.getElementById('site-header').classList.toggle('scrolled', window.scrollY > 10);
  });

  // Mobile nav toggle
  document.getElementById('nav-toggle').addEventListener('click', function () {
    this.classList.toggle('open');
    document.getElementById('main-nav').classList.toggle('open');
  });

  // Route to initial page
  const hash = window.location.hash.replace('#', '') || 'inicio';
  navigate(hash in PAGE_MAP ? hash : 'inicio');

  // Handle browser back/forward
  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace('#', '') || 'inicio';
    navigate(h in PAGE_MAP ? h : 'inicio');
  });
}

document.addEventListener('DOMContentLoaded', init);
