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
    <div class="hero-cta-group">
      <button class="btn btn-primary" data-nav="asistencia">Asistencia puntual</button>
      <button class="btn btn-outline-white" data-nav="mantenimiento">Mantenimiento de zonas ajardinadas</button>
    </div>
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

  // Contact info bar
  const contactBar = el('section', 'section inicio-contact');
  const contactWrap = el('div', 'container');
  const f = SITE.site.footer;
  contactWrap.innerHTML = `
    <div class="inicio-contact-grid">
      <div class="inicio-contact-item">
        <div class="detail-icon">📞</div>
        <div class="detail-body">
          <strong>Teléfono</strong>
          <span>${f.phone}</span>
        </div>
      </div>
      <div class="inicio-contact-item">
        <div class="detail-icon">✉️</div>
        <div class="detail-body">
          <strong>Correo</strong>
          <span>${f.email}</span>
        </div>
      </div>
      <div class="inicio-contact-item">
        <div class="detail-icon">📍</div>
        <div class="detail-body">
          <strong>Dirección</strong>
          <span>${f.address}</span>
        </div>
      </div>
    </div>
  `;
  contactBar.appendChild(contactWrap);
  frag.appendChild(contactBar);

  // Services preview
  const srvSec = el('section', 'section section-green');
  const srvWrap = el('div', 'container');
  srvWrap.innerHTML = `
    <div class="section-header">
      <span class="section-label">Lo que hacemos</span>
      <h2>Nuestros Servicios</h2>
      <div class="divider"></div>
    </div>`;
  const srvGrid = el('div', 'cards-grid cards-grid-2');

  // Show only the active nav services (skip inicio / contactenos)
  const activeServices = SITE.nav.filter(n => n.id !== 'inicio' && n.id !== 'contactenos');
  activeServices.forEach(srv => {
    const pageData = SITE.pages[srv.id];
    const card = el('div', 'card service-preview-card');
    card.dataset.nav = srv.id;
    const imgWrap = el('div', 'card-img');
    const heroImg = pageData && pageData.hero ? pageData.hero.image : '';
    imgWrap.appendChild(imgEl(heroImg, srv.label));
    card.appendChild(imgWrap);
    const body = el('div', 'card-body');
    body.innerHTML = `<h3>${srv.label}</h3><p>${pageData && pageData.hero ? pageData.hero.subtitle : ''}</p>`;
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
  frag.appendChild(buildInnerHero(data.hero, pageId === 'asistencia' ? items : null));

  // For asistencia: render a 3x2 image-dominant grid with hover overlay
  if (pageId === 'asistencia' && items.length) {
    const sec = el('section', 'section section-alt');
    const wrap = el('div', 'container');
    const grid = el('div', 'asist-grid');
    items.forEach(item => {
      const cell = el('div', 'asist-cell');
      cell.style.cursor = 'pointer';

      // Full-bleed background image or placeholder
      if (item.image) {
        const img = document.createElement('img');
        img.src = `/static/${item.image}`;
        img.alt = item.title;
        img.className = 'asist-cell-bg';
        cell.appendChild(img);
      } else {
        const ph = el('div', 'asist-cell-placeholder');
        ph.innerHTML = '<span>✦</span>';
        cell.appendChild(ph);
      }

      // Title strip (top 20%)
      const titleStrip = el('div', 'asist-cell-title');
      titleStrip.innerHTML = `<h3>${item.title}</h3>`;
      cell.appendChild(titleStrip);

      // Hover overlay with description
      const overlay = el('div', 'asist-cell-overlay');
      overlay.innerHTML = `<p>${item.text}</p><span class="asist-cell-cta">Ver más →</span>`;
      cell.appendChild(overlay);

      // Click navigates to subpage
      if (item.id) {
        cell.addEventListener('click', () => navigate(item.id));
      }

      grid.appendChild(cell);
    });
    wrap.appendChild(grid);
    sec.appendChild(wrap);
    frag.appendChild(sec);
  } else if (items.length) {
    // Fallback for non-asistencia service pages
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

  // CTA
  if (data.cta) frag.appendChild(buildCtaBanner(data.cta));

  return frag;
}

/* ── SERVICE SUBPAGE (artistic image gallery + description) ── */
function renderServiceSubpage(data) {
  const frag = document.createDocumentFragment();

  // Hero-like header
  const hero = el('section', 'hero-section hero-inner');
  if (data.images && data.images[0]) {
    hero.appendChild(buildHeroBg(data.images[0]));
  } else {
    const bg = el('div', 'hero-bg no-image');
    hero.appendChild(bg);
  }
  hero.appendChild(el('div', 'hero-overlay'));
  const hc = el('div', 'hero-content container');
  hc.innerHTML = `<h1>${data.title}</h1>`;
  hero.appendChild(hc);
  frag.appendChild(hero);

  // Content: description + artistic image gallery
  const sec = el('section', 'section section-alt');
  const wrap = el('div', 'container');
  const layout = el('div', 'subpage-layout');

  // Description column
  const descCol = el('div', 'subpage-desc');
  const parentLabel = data.parentLabel || 'Asistencia puntual';
  const parentId = data.parent || 'asistencia';
  descCol.innerHTML = `
    <span class="section-label">${parentLabel}</span>
    <h2>${data.title}</h2>
    <div class="divider" style="margin:1rem 0 1.5rem 0"></div>
    <p>${data.description}</p>
    <button class="btn btn-outline-green" data-nav="contactenos" style="margin-top:2rem">Solicitar servicio</button>
    <button class="btn btn-outline-green" data-nav="${parentId}" style="margin-top:1rem;margin-left:0">← Volver</button>
  `;

  // Image gallery column (artistic masonry-like)
  const galleryCol = el('div', 'subpage-gallery');
  if (data.images && data.images.length) {
    data.images.forEach((src, i) => {
      const imgWrap = el('div', `subpage-gallery-item gi-${i}`);
      const img = document.createElement('img');
      img.src = `/static/${src}`;
      img.alt = `${data.title} ${i + 1}`;
      img.loading = 'lazy';
      imgWrap.appendChild(img);
      galleryCol.appendChild(imgWrap);
    });
  }

  layout.appendChild(galleryCol);
  layout.appendChild(descCol);
  wrap.appendChild(layout);
  sec.appendChild(wrap);
  frag.appendChild(sec);

  return frag;
}

/* ── MANTENIMIENTO ── */
function renderMantenimiento(data) {
  const frag = document.createDocumentFragment();
  const items = data.services || [];

  if (data.hero) frag.appendChild(buildInnerHero(data.hero, items));

  // Intro
  if (data.intro) {
    const introSec = el('section', 'section section-alt');
    const introWrap = el('div', 'container');
    introWrap.innerHTML = `
      <div class="intro-section">
        <span class="section-label">${data.hero ? data.hero.title : ''}</span>
        <h2>${data.intro.title}</h2>
        <div class="divider"></div>
        <p style="margin-top:1.25rem">${data.intro.text}</p>
      </div>`;
    introSec.appendChild(introWrap);
    frag.appendChild(introSec);
  }

  // Services as asist-grid style (same as asistencia)
  if (items.length) {
    const sec = el('section', 'section section-alt');
    const wrap = el('div', 'container');
    const grid = el('div', 'asist-grid');
    items.forEach(item => {
      const cell = el('div', 'asist-cell');
      cell.style.cursor = 'pointer';

      // Rotating images container
      if (item.images && item.images.length > 1) {
        item.images.forEach((src, i) => {
          const img = document.createElement('img');
          img.src = `/static/${src}`;
          img.alt = item.title;
          img.className = 'asist-cell-bg asist-rotating';
          if (i === 0) img.classList.add('active');
          img.style.opacity = i === 0 ? '1' : '0';
          cell.appendChild(img);
        });
        // Start rotation
        let currentIdx = 0;
        setInterval(() => {
          const imgs = cell.querySelectorAll('.asist-rotating');
          imgs[currentIdx].style.opacity = '0';
          imgs[currentIdx].classList.remove('active');
          currentIdx = (currentIdx + 1) % imgs.length;
          imgs[currentIdx].style.opacity = '1';
          imgs[currentIdx].classList.add('active');
        }, 3000);
      } else if (item.image) {
        const img = document.createElement('img');
        img.src = `/static/${item.image}`;
        img.alt = item.title;
        img.className = 'asist-cell-bg';
        cell.appendChild(img);
      } else {
        const ph = el('div', 'asist-cell-placeholder');
        ph.innerHTML = '<span>✦</span>';
        cell.appendChild(ph);
      }

      // Title strip
      const titleStrip = el('div', 'asist-cell-title');
      titleStrip.innerHTML = `<h3>${item.title}</h3>`;
      cell.appendChild(titleStrip);

      // Hover overlay
      const overlay = el('div', 'asist-cell-overlay');
      overlay.innerHTML = `<p>${item.text}</p><span class="asist-cell-cta">Ver más →</span>`;
      cell.appendChild(overlay);

      // Click navigates to subpage
      if (item.id) {
        cell.addEventListener('click', () => navigate(item.id));
      }

      grid.appendChild(cell);
    });
    wrap.appendChild(grid);
    sec.appendChild(wrap);
    frag.appendChild(sec);
  }

  if (data.cta) frag.appendChild(buildCtaBanner(data.cta));
  return frag;
}

/* ── CONTACTENOS ── */
function renderContactenos(data) {
  const frag = document.createDocumentFragment();

  const sec = el('section', 'section section-alt contact-page');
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
function buildInnerHero(hero, submenuItems) {
  const section = el('section', 'hero-section hero-inner');
  section.appendChild(buildHeroBg(hero.image));
  section.appendChild(el('div', 'hero-overlay'));
  const hc = el('div', 'hero-content container');
  hc.innerHTML = `<h1>${hero.title}</h1><p>${hero.subtitle}</p>`;
  if (submenuItems && submenuItems.length) {
    const menuBar = el('nav', 'hero-submenu');
    submenuItems.forEach(item => {
      const a = el('a', 'hero-submenu-link', item.title || item.label);
      a.href = `#${item.id}`;
      a.dataset.nav = item.id;
      a.addEventListener('click', (e) => { e.preventDefault(); navigate(item.id); });
      menuBar.appendChild(a);
    });
    hc.appendChild(menuBar);
  }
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
  // Asistencia subpages
  'puesta-a-punto':    d => renderServiceSubpage(d),
  'poda-setos':        d => renderServiceSubpage(d),
  'fumigacion':        d => renderServiceSubpage(d),
  'poda-arboles':      d => renderServiceSubpage(d),
  'abonado':           d => renderServiceSubpage(d),
  'abonos-utilizados': d => renderServiceSubpage(d),
  // Mantenimiento subpages
  'mant-comunidades':     d => renderServiceSubpage(d),
  'mant-oficinas':        d => renderServiceSubpage(d),
  'mant-gubernamentales': d => renderServiceSubpage(d),
  'mant-chalets':         d => renderServiceSubpage(d),
  'mant-aticos':          d => renderServiceSubpage(d),
  'mant-bajos':           d => renderServiceSubpage(d),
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
  'puesta-a-punto':    'puesta-a-punto',
  'poda-setos':        'poda-setos',
  'fumigacion':        'fumigacion',
  'poda-arboles':      'poda-arboles',
  'abonado':           'abonado',
  'abonos-utilizados': 'abonos-utilizados',
  // Mantenimiento subpages
  'mant-comunidades':     'mant-comunidades',
  'mant-oficinas':        'mant-oficinas',
  'mant-gubernamentales': 'mant-gubernamentales',
  'mant-chalets':         'mant-chalets',
  'mant-aticos':          'mant-aticos',
  'mant-bajos':           'mant-bajos',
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

  // Close mobile nav & dropdowns
  const nav = document.getElementById('main-nav');
  nav.classList.remove('open');
  document.getElementById('nav-toggle').classList.remove('open');
  document.querySelectorAll('.nav-dropdown.open').forEach(d => d.classList.remove('open'));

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

    if (item.dropdown && item.dropdown.length) {
      // Dropdown nav item
      li.className = 'nav-dropdown';
      const a = el('a', '', item.label + ' <span class="dropdown-arrow">▾</span>');
      a.href = `#${item.id}`;
      a.dataset.pageId = item.id;

      a.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const isOpen = li.classList.contains('open');
        // Close all dropdowns
        document.querySelectorAll('.nav-dropdown.open').forEach(d => d.classList.remove('open'));
        if (!isOpen) {
          li.classList.add('open');
        }
        // If already open, just close (handled above)
      });
      li.appendChild(a);

      const dropMenu = el('ul', 'dropdown-menu');
      item.dropdown.forEach(sub => {
        const subLi = el('li');
        const subA = el('a', '', sub.label);
        subA.href = `#${sub.id}`;
        subA.dataset.pageId = sub.id;
        subA.addEventListener('click', (e) => { e.preventDefault(); navigate(sub.id); });
        subLi.appendChild(subA);
        dropMenu.appendChild(subLi);
      });
      li.appendChild(dropMenu);
    } else {
      const a = el('a', '', item.label);
      a.href = `#${item.id}`;
      a.dataset.pageId = item.id;
      a.addEventListener('click', (e) => { e.preventDefault(); navigate(item.id); });
      li.appendChild(a);
    }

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

  // Close dropdowns on outside click
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-dropdown')) {
      document.querySelectorAll('.nav-dropdown.open').forEach(d => d.classList.remove('open'));
    }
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
