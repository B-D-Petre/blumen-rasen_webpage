/* ═══════════════════════════════════════════════════════════
   VERDE & FLOR  –  Admin Panel JS
   Dynamic form engine that reads content.json structure
   and renders editable fields per section.
═══════════════════════════════════════════════════════════ */

let CONTENT = null;            // full content.json
let currentSectionPath = null; // e.g. ["pages","inicio"] or ["site"]
let currentSectionData = null; // mutable deep-copy of current section

// ── Spanish labels for every JSON key ─────────────────────
const LABELS = {
  title: 'Título', subtitle: 'Subtítulo', text: 'Texto', description: 'Descripción',
  image: 'Imagen (nombre de archivo)', cta_label: 'Texto del botón',
  cta_target: 'Página destino del botón', label: 'Etiqueta', value: 'Valor',
  name: 'Nombre del sitio', tagline: 'Eslogan', logo: 'Logo (archivo)',
  phone: 'Teléfono', email: 'Correo electrónico', address: 'Dirección',
  hours: 'Horario', copyright: 'Copyright', frequency: 'Frecuencia',
  number: 'Número de paso', id: 'ID (no cambiar)', type: 'Tipo de campo',
  placeholder: 'Texto de ayuda', options: 'Opciones del selector',
  submit_label: 'Texto del botón enviar', success_msg: 'Mensaje de éxito',
  error_msg: 'Mensaje de error', features: 'Características', steps: 'Pasos',
  services: 'Servicios', services_preview: 'Servicios en portada',
  categories: 'Categorías', plans: 'Planes', stats: 'Estadísticas',
  hero: 'Hero (banner principal)', intro: 'Introducción', about: 'Sobre nosotros',
  process: 'Proceso de trabajo', info: 'Datos de contacto', form: 'Formulario',
  fields: 'Campos del formulario', social: 'Redes sociales', footer: 'Pie de página',
  instagram: 'Instagram', facebook: 'Facebook', whatsapp: 'WhatsApp',
  target: 'Página destino', eyebrow: 'Texto superior', cta: 'Botón / CTA',
};

const PAGE_ICONS = {
  inicio: '🏠', floristeria: '🌸', paisajismo: '🌿', mantenimiento: '✂️',
  asistencia: '🔧', 'sistemas-riego': '💧', 'vivero-urbano': '🪴', contactenos: '✉️',
};

// ── Utility helpers ────────────────────────────────────────
function el(tag, cls, inner) {
  const e = document.createElement(tag);
  if (cls)   e.className = cls;
  if (inner !== undefined) e.innerHTML = inner;
  return e;
}
function getLabel(key) {
  return LABELS[key] || key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}
function isTextArea(key) {
  return ['text','description','subtitle','tagline','success_msg','error_msg','message'].includes(key);
}
function isImageField(key) {
  return key === 'image' || key === 'logo';
}
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}
function getAtPath(obj, path) {
  return path.reduce((o, k) => (o != null ? o[k] : undefined), obj);
}
function setAtPath(obj, path, value) {
  const last = path[path.length - 1];
  const parent = path.slice(0, -1).reduce((o, k) => o[k], obj);
  parent[last] = value;
}

// ═══════════════════════════════════════════════════════════
//  FORM FIELD BUILDERS
// ═══════════════════════════════════════════════════════════

/** Primitive input (string / number) */
function buildPrimitiveField(key, value, dataPath) {
  const wrap = el('div', 'af-field');
  const lbl  = el('label', '', getLabel(key));
  wrap.appendChild(lbl);

  let input;
  if (isTextArea(key)) {
    input = el('textarea', '', '');
    input.value = value ?? '';
  } else {
    input = el('input');
    input.type  = 'text';
    input.value = value ?? '';
  }

  if (isImageField(key)) {
    const hint = el('span', 'field-hint', '📁 Solo el nombre del archivo, ej: hero-home.jpg');
    input.addEventListener('input', () => setAtPath(currentSectionData, dataPath, input.value));
    wrap.appendChild(input);
    wrap.appendChild(hint);
    return wrap;
  }

  input.addEventListener('input', () => setAtPath(currentSectionData, dataPath, input.value));
  wrap.appendChild(input);
  return wrap;
}

/** Array of strings (e.g. features, options) */
function buildStringArrayField(key, arr, dataPath, parentNode) {
  const wrap = el('div', 'af-string-array');
  const lbl  = el('label', '', getLabel(key));
  wrap.appendChild(lbl);

  function renderItems() {
    let itemsDiv = wrap.querySelector('.string-items');
    if (itemsDiv) itemsDiv.remove();
    let addBtn = wrap.querySelector('.btn-add');
    if (addBtn) addBtn.remove();

    itemsDiv = el('div', 'string-items');
    const currentArr = getAtPath(currentSectionData, dataPath);

    currentArr.forEach((val, i) => {
      const row = el('div', 'string-item');
      const input = el('input');
      input.type  = 'text';
      input.value = val;
      input.addEventListener('input', () => {
        getAtPath(currentSectionData, dataPath)[i] = input.value;
      });
      const delBtn = el('button', 'btn-icon danger', '✕');
      delBtn.type = 'button';
      delBtn.title = 'Eliminar';
      delBtn.addEventListener('click', () => {
        getAtPath(currentSectionData, dataPath).splice(i, 1);
        renderItems();
      });
      row.appendChild(input);
      row.appendChild(delBtn);
      itemsDiv.appendChild(row);
    });

    const addBtn2 = el('button', 'btn-add', '+ Agregar elemento');
    addBtn2.type = 'button';
    addBtn2.addEventListener('click', () => {
      getAtPath(currentSectionData, dataPath).push('');
      renderItems();
      const inputs = itemsDiv.querySelectorAll('input');
      inputs[inputs.length - 1]?.focus();
    });

    wrap.appendChild(itemsDiv);
    wrap.appendChild(addBtn2);
  }

  renderItems();
  return wrap;
}

/** Array of objects (e.g. services, plans, steps) */
function buildObjectArrayField(key, arr, dataPath) {
  const wrap = el('div', 'af-obj-array');

  function renderItems() {
    wrap.innerHTML = '';
    const lbl = el('div', 'oa-label', getLabel(key));
    wrap.appendChild(lbl);

    const itemsDiv = el('div', 'oa-items');
    const currentArr = getAtPath(currentSectionData, dataPath);

    currentArr.forEach((item, i) => {
      const card = el('div', 'oa-item');

      // Header
      const cardHeader = el('div', 'oa-item-header');
      const titleText  = item.title || item.label || item.value || `Elemento ${i + 1}`;
      cardHeader.innerHTML = `<span class="oa-item-title">${i + 1}. ${titleText}</span>`;
      const actions = el('div', 'oa-item-actions');

      const delBtn = el('button', 'btn-icon danger', '✕ Eliminar');
      delBtn.type = 'button';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm(`¿Eliminar "${titleText}"?`)) {
          getAtPath(currentSectionData, dataPath).splice(i, 1);
          renderItems();
        }
      });
      actions.appendChild(delBtn);
      cardHeader.appendChild(actions);

      // Toggle body
      const cardBody = el('div', 'oa-item-body');
      cardHeader.addEventListener('click', () => {
        cardBody.classList.toggle('collapsed');
      });
      card.appendChild(cardHeader);

      // Build inner fields
      const innerPath = [...dataPath, i];
      const primitives = [];
      const complexes  = [];
      Object.entries(item).forEach(([k, v]) => {
        if (Array.isArray(v) || (v !== null && typeof v === 'object')) {
          complexes.push([k, v]);
        } else {
          primitives.push([k, v]);
        }
      });

      // Primitive fields in 2-col grid
      if (primitives.length) {
        const grid = el('div', 'fields-grid-2');
        const fullWidth = [];
        primitives.forEach(([k, v]) => {
          if (isTextArea(k)) {
            fullWidth.push([k, v]);
          } else {
            grid.appendChild(buildPrimitiveField(k, v, [...innerPath, k]));
          }
        });
        if (grid.children.length) cardBody.appendChild(grid);
        fullWidth.forEach(([k, v]) => cardBody.appendChild(buildPrimitiveField(k, v, [...innerPath, k])));
      }

      // Complex fields (nested arrays/objects)
      complexes.forEach(([k, v]) => {
        if (Array.isArray(v)) {
          if (v.length === 0 || typeof v[0] === 'string') {
            cardBody.appendChild(buildStringArrayField(k, v, [...innerPath, k]));
          } else {
            cardBody.appendChild(buildObjectArrayField(k, v, [...innerPath, k]));
          }
        } else {
          cardBody.appendChild(buildObjectSection(k, v, [...innerPath, k]));
        }
      });

      card.appendChild(cardBody);
      itemsDiv.appendChild(card);
    });

    wrap.appendChild(itemsDiv);

    // Add new item button
    const addBtn = el('button', 'btn-add', '+ Agregar elemento');
    addBtn.type = 'button';
    addBtn.addEventListener('click', () => {
      const template = currentArr.length > 0
        ? deepClone(currentArr[0])
        : buildEmptyTemplate(arr[0] || {});
      // Clear primitive values in template
      clearTemplateValues(template);
      getAtPath(currentSectionData, dataPath).push(template);
      renderItems();
    });
    wrap.appendChild(addBtn);
  }

  renderItems();
  return wrap;
}

/** Nested object rendered as a sub-card */
function buildObjectSection(key, obj, dataPath) {
  const section = el('div', 'field-section');
  section.style.marginTop = '0';

  const header = el('div', 'fs-header');
  header.innerHTML = `<h3>${getLabel(key)}</h3><span class="fs-toggle open">▾</span>`;
  const body = el('div', 'fs-body');

  header.addEventListener('click', () => {
    body.classList.toggle('collapsed');
    header.querySelector('.fs-toggle').classList.toggle('open');
  });

  populateObjectBody(obj, body, dataPath);
  section.appendChild(header);
  section.appendChild(body);
  return section;
}

/** Fills a container with the fields for an object */
function populateObjectBody(obj, container, dataPath) {
  const entries    = Object.entries(obj);
  const primitives = entries.filter(([k, v]) => !Array.isArray(v) && (typeof v !== 'object' || v === null));
  const complexes  = entries.filter(([k, v]) => Array.isArray(v) || (v !== null && typeof v === 'object'));

  // Group primitives into a 2-col grid unless one needs full width
  if (primitives.length) {
    const grid = el('div', 'fields-grid-2');
    const fullWidth = [];
    primitives.forEach(([k, v]) => {
      isTextArea(k)
        ? fullWidth.push([k, v])
        : grid.appendChild(buildPrimitiveField(k, v, [...dataPath, k]));
    });
    if (grid.children.length) container.appendChild(grid);
    fullWidth.forEach(([k, v]) => container.appendChild(buildPrimitiveField(k, v, [...dataPath, k])));
  }

  // Render complex fields
  complexes.forEach(([k, v]) => {
    if (Array.isArray(v)) {
      if (v.length === 0 || typeof v[0] === 'string') {
        container.appendChild(buildStringArrayField(k, v, [...dataPath, k]));
      } else {
        container.appendChild(buildObjectArrayField(k, v, [...dataPath, k]));
      }
    } else {
      container.appendChild(buildObjectSection(k, v, [...dataPath, k]));
    }
  });
}

// ═══════════════════════════════════════════════════════════
//  TOP-LEVEL SECTION RENDERER
// ═══════════════════════════════════════════════════════════

function renderSectionEditor(data, container) {
  container.innerHTML = '';
  const entries = Object.entries(data);

  entries.forEach(([key, value]) => {
    if (Array.isArray(value)) {
      // Top-level array → wrap in a card
      const card  = el('div', 'field-section');
      const hdr   = el('div', 'fs-header');
      hdr.innerHTML = `<h3>${getLabel(key)}</h3><span class="fs-toggle open">▾</span>`;
      const body  = el('div', 'fs-body');
      hdr.addEventListener('click', () => {
        body.classList.toggle('collapsed');
        hdr.querySelector('.fs-toggle').classList.toggle('open');
      });
      if (value.length === 0 || typeof value[0] === 'string') {
        body.appendChild(buildStringArrayField(key, value, [key]));
      } else {
        body.appendChild(buildObjectArrayField(key, value, [key]));
      }
      card.appendChild(hdr);
      card.appendChild(body);
      container.appendChild(card);

    } else if (value !== null && typeof value === 'object') {
      // Nested object → collapsible card
      const card = el('div', 'field-section');
      const hdr  = el('div', 'fs-header');
      hdr.innerHTML = `<h3>${getLabel(key)}</h3><span class="fs-toggle open">▾</span>`;
      const body = el('div', 'fs-body');
      hdr.addEventListener('click', () => {
        body.classList.toggle('collapsed');
        hdr.querySelector('.fs-toggle').classList.toggle('open');
      });
      populateObjectBody(value, body, [key]);
      card.appendChild(hdr);
      card.appendChild(body);
      container.appendChild(card);

    } else {
      // Top-level primitive → small standalone card
      const card = el('div', 'field-section');
      const hdr  = el('div', 'fs-header');
      hdr.innerHTML = `<h3>${getLabel(key)}</h3><span class="fs-toggle open">▾</span>`;
      const body = el('div', 'fs-body');
      hdr.addEventListener('click', () => {
        body.classList.toggle('collapsed');
        hdr.querySelector('.fs-toggle').classList.toggle('open');
      });
      body.appendChild(buildPrimitiveField(key, value, [key]));
      card.appendChild(hdr);
      card.appendChild(body);
      container.appendChild(card);
    }
  });
}

// ═══════════════════════════════════════════════════════════
//  TEMPLATE HELPERS
// ═══════════════════════════════════════════════════════════

function buildEmptyTemplate(sample) {
  if (!sample || typeof sample !== 'object') return { title: '', text: '' };
  const t = {};
  Object.entries(sample).forEach(([k, v]) => {
    if (Array.isArray(v))           t[k] = typeof v[0] === 'string' ? [''] : [];
    else if (typeof v === 'object') t[k] = {};
    else                            t[k] = '';
  });
  return t;
}

function clearTemplateValues(obj) {
  Object.entries(obj).forEach(([k, v]) => {
    if (Array.isArray(v))           obj[k] = typeof v[0] === 'string' ? [] : [];
    else if (typeof v === 'object' && v !== null) clearTemplateValues(v);
    else                            obj[k] = '';
  });
}

// ═══════════════════════════════════════════════════════════
//  SECTION NAVIGATION
// ═══════════════════════════════════════════════════════════

function loadSection(path, label, subtitle) {
  currentSectionPath = path;
  currentSectionData = deepClone(getAtPath(CONTENT, path));

  // Sidebar active state
  document.querySelectorAll('.sidebar-item').forEach(item => item.classList.remove('active'));
  const sectionId = path[path.length - 1];
  document.querySelectorAll('.sidebar-item').forEach(item => {
    if (item.dataset.sectionId === sectionId) item.classList.add('active');
  });

  // Show editor panel
  document.getElementById('editor-empty').style.display  = 'none';
  document.getElementById('editor-panel').style.display  = 'block';
  document.getElementById('editor-title').textContent    = label;
  document.getElementById('editor-subtitle').textContent = subtitle || `Editando: ${path.join(' → ')}`;

  // Reset toast
  const toast = document.getElementById('save-toast');
  toast.className    = 'save-toast';
  toast.style.display = 'none';

  // Build form
  const fieldsContainer = document.getElementById('editor-fields');
  renderSectionEditor(currentSectionData, fieldsContainer);

  // Scroll to top of editor
  document.getElementById('admin-editor').scrollTo({ top: 0, behavior: 'smooth' });
}

// ═══════════════════════════════════════════════════════════
//  SAVE
// ═══════════════════════════════════════════════════════════

async function saveSection() {
  const saveBtn   = document.getElementById('btn-save');
  const saveLabel = document.getElementById('btn-save-label');
  const toast     = document.getElementById('save-toast');

  saveBtn.disabled  = true;
  saveLabel.textContent = 'Guardando…';

  try {
    const res  = await fetch('/admin/api/save', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ path: currentSectionPath, data: currentSectionData }),
    });
    const json = await res.json();

    toast.className   = `save-toast ${json.ok ? 'success' : 'error'}`;
    toast.textContent = json.message;
    toast.style.display = 'block';

    // Update in-memory CONTENT to reflect saved state
    if (json.ok) {
      setAtPath(CONTENT, currentSectionPath, deepClone(currentSectionData));
      setTimeout(() => { toast.style.display = 'none'; }, 4000);
    }
  } catch (err) {
    toast.className   = 'save-toast error';
    toast.textContent = 'Error de red. Por favor intenta de nuevo.';
    toast.style.display = 'block';
  }

  saveBtn.disabled = false;
  saveLabel.textContent = 'Guardar cambios';
}

// ═══════════════════════════════════════════════════════════
//  SIDEBAR BUILDER
// ═══════════════════════════════════════════════════════════

function buildSidebar() {
  // Pages section
  const pagesList = document.getElementById('sidebar-nav-pages');
  const pageLabels = {
    inicio:           'Inicio',
    floristeria:      'Floristería',
    paisajismo:       'Paisajismo',
    mantenimiento:    'Mantenimiento',
    asistencia:       'Asistencia Técnica',
    'sistemas-riego': 'Sistemas de Riego',
    'vivero-urbano':  'Vivero Urbano',
    contactenos:      'Contáctenos',
  };

  Object.entries(CONTENT.pages).forEach(([pageId, pageData]) => {
    const label = pageLabels[pageId] || pageId;
    const icon  = PAGE_ICONS[pageId] || '📄';
    const li    = el('li');
    const btn   = el('button', 'sidebar-item', `<span class="si-icon">${icon}</span> ${label}`);
    btn.dataset.sectionId = pageId;
    btn.addEventListener('click', () => {
      loadSection(['pages', pageId], label, `Página: ${label}`);
      closeMobileSidebar();
    });
    li.appendChild(btn);
    pagesList.appendChild(li);
  });

  // Site config button
  document.querySelector('[data-section-id="site"]').addEventListener('click', () => {
    loadSection(['site'], 'Configuración del Sitio', 'Nombre, eslogan, footer, redes sociales');
    closeMobileSidebar();
  });
}

// ═══════════════════════════════════════════════════════════
//  MOBILE SIDEBAR
// ═══════════════════════════════════════════════════════════

function closeMobileSidebar() {
  const sidebar = document.getElementById('admin-sidebar');
  const toggle  = document.getElementById('sidebar-toggle');
  sidebar.classList.remove('open');
  toggle.classList.remove('open');
}

// ═══════════════════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════════════════

async function init() {
  try {
    const res = await fetch('/admin/api/content');
    if (!res.ok) throw new Error('No autorizado');
    CONTENT = await res.json();
  } catch (err) {
    document.getElementById('admin-editor').innerHTML =
      `<div style="padding:3rem;color:#c62828;text-align:center">
        Error al cargar el contenido: ${err.message}
       </div>`;
    return;
  }

  buildSidebar();

  // Save button
  document.getElementById('btn-save').addEventListener('click', saveSection);

  // Mobile sidebar toggle
  document.getElementById('sidebar-toggle').addEventListener('click', function () {
    this.classList.toggle('open');
    document.getElementById('admin-sidebar').classList.toggle('open');
  });
}

document.addEventListener('DOMContentLoaded', init);
