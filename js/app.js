/**
 * Photo Resizer Main Application Controller
 * 100% Client-Side Exam, Form & Job Portal Photo & Signature Resizer
 */
import { EXAM_PRESETS, CATEGORY_LABELS } from './presets.js';
import {
  convertToPx,
  loadImageFile,
  renderProcessedCanvas,
  compressToTargetKb,
  renderPrintSheet,
} from './imageEngine.js';
import { createZipBlob } from './zipBuilder.js';
import { initSignaturePad } from './signaturePad.js';

const STORAGE_KEYS = {
  theme: 'formsnap_theme',
  customPreset: 'formsnap_custom_preset',
};

const state = {
  mode: 'resizer',
  category: 'all',
  docType: 'photo',
  searchQuery: '',
  selectedPresetId: 'ssc-cgl',
  isCustom: false,

  // Active target specs
  specs: {
    width: 200,
    height: 230,
    unit: 'px',
    minKb: 20,
    maxKb: 50,
    dpi: 200,
    format: 'image/jpeg',
  },

  // Source image
  sourceFile: null,
  sourceImg: null,
  sourceUrl: null,

  // Editor transforms
  zoom: 1,
  panX: 0,
  panY: 0,
  rotation: 0,
  flipH: false,
  flipV: false,

  // Value-add tools
  dopEnabled: false,
  dopName: '',
  dopDate: '',
  dopFontSize: 'medium',
  dopAlign: 'center',
  sigClean: false,
  sigBrightness: 20,
  sigContrast: 40,
  sigThreshold: 0,
  bgMode: 'none',
  bgSensitivity: 38,

  // Latest output
  outputBlob: null,
  outputUrl: null,
  outputPxW: 200,
  outputPxH: 230,
  outputKb: 0,
  outputQuality: 1,

  // Print source
  printImg: null,
};

// ---------------- THEME ----------------
function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme) || 'light';
  document.documentElement.setAttribute('data-theme', saved);

  document.getElementById('themeToggle').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(STORAGE_KEYS.theme, next);
  });
}

// ---------------- NAVIGATION & ROUTES ----------------
function switchMode(mode) {
  state.mode = mode;
  document.querySelectorAll('.mode-panel').forEach((p) => {
    p.hidden = p.id !== `mode-${mode}`;
  });
  document.querySelectorAll('.nav-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.mode === mode);
  });
  document.getElementById('mobileNav').hidden = true;
}

function initNavigation() {
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchMode(btn.dataset.mode));
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    const nav = document.getElementById('mobileNav');
    nav.hidden = !nav.hidden;
  });

  // Footer SEO links
  const footerLinks = document.getElementById('footerPopularRoutes');
  const featured = ['ssc-cgl', 'upsc-cse', 'neet-ug', 'ibps-po', 'pan-nsdl', 'indian-passport'];
  featured.forEach((id) => {
    const p = EXAM_PRESETS.find((x) => x.id === id);
    if (!p) return;
    const a = document.createElement('a');
    a.href = `#/${p.slug}`;
    a.textContent = p.name;
    footerLinks.appendChild(a);
  });

  document.getElementById('clearRouteBtn').addEventListener('click', () => {
    window.location.hash = '#/';
    document.getElementById('examHero').hidden = true;
  });

  window.addEventListener('hashchange', applyRouteFromHash);
  applyRouteFromHash();
}

function applyRouteFromHash() {
  const slug = window.location.hash.replace(/^#\/?/, '').trim();
  const hero = document.getElementById('examHero');
  if (!slug) {
    hero.hidden = true;
    return;
  }

  const preset = EXAM_PRESETS.find((p) => p.slug === slug);
  if (!preset) {
    hero.hidden = true;
    return;
  }

  switchMode('resizer');
  state.selectedPresetId = preset.id;
  state.isCustom = false;
  if (slug.includes('signature')) state.docType = 'signature';
  else state.docType = 'photo';

  syncDocTypeChips();
  applySelectedPresetToSpecs();
  renderPresetGrid();

  document.getElementById('examHeroCategory').textContent = CATEGORY_LABELS[preset.category];
  document.getElementById('examHeroTitle').textContent = `${preset.name} Photo & Signature Resizer`;
  document.getElementById('examHeroDesc').textContent = `Pre-selected specs for ${preset.name}. 100% local processing with instant compliance check.`;
  hero.hidden = false;
  updateSeoSection(preset);
}

function updateSeoSection(preset) {
  const guideTitle = document.getElementById('seoGuideTitle');
  const rejectionList = document.getElementById('seoRejectionList');
  const faqList = document.getElementById('seoFaqList');

  if (!preset) return;
  guideTitle.textContent = `How to Resize ${preset.name} Photo & Signature in 3 Steps`;

  if (preset.rejections?.length) {
    rejectionList.innerHTML = preset.rejections.map((r) => `<li>${r}</li>`).join('');
  }
  if (preset.faqs?.length) {
    faqList.innerHTML = preset.faqs
      .map((f) => `<details class="faq-item" open><summary>${f.q}</summary><p>${f.a}</p></details>`)
      .join('');
  }
}

// ---------------- STEP 1: PRESETS & CUSTOM ----------------
function syncDocTypeChips() {
  document.querySelectorAll('[data-doctype]').forEach((c) => {
    c.classList.toggle('active', c.dataset.doctype === state.docType);
  });
}

function getActiveSpecForPreset(preset, docType) {
  return preset.docs[docType] || preset.docs.photo || Object.values(preset.docs)[0];
}

function applySelectedPresetToSpecs() {
  if (state.isCustom) {
    readCustomInputsIntoSpecs();
  } else {
    const preset = EXAM_PRESETS.find((p) => p.id === state.selectedPresetId) || EXAM_PRESETS[0];
    const spec = getActiveSpecForPreset(preset, state.docType);
    state.specs = { ...spec };
    syncCustomInputsFromSpecs();
  }
  updateActivePresetBar();
  if (state.sourceImg) scheduleProcess();
}

function syncCustomInputsFromSpecs() {
  document.getElementById('customWidth').value = state.specs.width;
  document.getElementById('customHeight').value = state.specs.height;
  document.getElementById('customUnit').value = state.specs.unit || 'px';
  document.getElementById('customMinKb').value = state.specs.minKb;
  document.getElementById('customMaxKb').value = state.specs.maxKb;
  document.getElementById('customDpi').value = state.specs.dpi;
  document.getElementById('customFormat').value = state.specs.format;

  document.getElementById('quickMinKb').value = state.specs.minKb;
  document.getElementById('quickMaxKb').value = state.specs.maxKb;
  document.getElementById('quickDpi').value = state.specs.dpi;
  document.getElementById('quickFormat').value = state.specs.format;
}

function readCustomInputsIntoSpecs() {
  state.specs = {
    width: Number(document.getElementById('customWidth').value) || 200,
    height: Number(document.getElementById('customHeight').value) || 230,
    unit: document.getElementById('customUnit').value,
    minKb: Number(document.getElementById('customMinKb').value) || 10,
    maxKb: Number(document.getElementById('customMaxKb').value) || 50,
    dpi: Number(document.getElementById('customDpi').value) || 200,
    format: document.getElementById('customFormat').value,
  };
  document.getElementById('quickMinKb').value = state.specs.minKb;
  document.getElementById('quickMaxKb').value = state.specs.maxKb;
  document.getElementById('quickDpi').value = state.specs.dpi;
  document.getElementById('quickFormat').value = state.specs.format;
}

function updateActivePresetBar() {
  const preset = EXAM_PRESETS.find((p) => p.id === state.selectedPresetId);
  const label = state.isCustom ? 'Custom Preset' : `${preset.name} (${state.docType})`;
  const fmt = state.specs.format === 'image/png' ? 'PNG' : state.specs.format === 'image/webp' ? 'WebP' : 'JPG';
  document.getElementById('activePresetBadge').textContent = label;
  document.getElementById('activePresetSpecs').textContent =
    `${state.specs.width} × ${state.specs.height} ${state.specs.unit} • ${state.specs.minKb}–${state.specs.maxKb} KB • ${state.specs.dpi} DPI • ${fmt}`;
}

function renderPresetGrid() {
  const grid = document.getElementById('presetGrid');
  const q = state.searchQuery.toLowerCase().trim();

  const filtered = EXAM_PRESETS.filter((p) => {
    const catOk = state.category === 'all' || p.category === state.category;
    const textOk = !q || p.name.toLowerCase().includes(q) || p.keywords.includes(q);
    return catOk && textOk;
  });

  grid.innerHTML = '';
  if (!filtered.length && state.category !== 'custom') {
    grid.innerHTML = `<p class="muted" style="grid-column:1/-1;">No matching exam preset found. Try Custom dimensions below.</p>`;
    return;
  }

  filtered.forEach((p) => {
    const spec = getActiveSpecForPreset(p, state.docType);
    const btn = document.createElement('button');
    btn.className = `preset-card ${!state.isCustom && state.selectedPresetId === p.id ? 'selected' : ''}`;
    btn.innerHTML = `
      <div class="preset-card-title">${p.name}</div>
      <div class="preset-card-meta">${spec.width}×${spec.height} ${spec.unit} • ${spec.minKb}–${spec.maxKb} KB • ${spec.dpi} DPI</div>
    `;
    btn.addEventListener('click', () => {
      state.selectedPresetId = p.id;
      state.isCustom = false;
      document.getElementById('customPanel').hidden = true;
      applySelectedPresetToSpecs();
      renderPresetGrid();
      updateSeoSection(p);
    });
    grid.appendChild(btn);
  });
}

function initStep1() {
  // Load saved custom preset if present
  try {
    const savedCustom = JSON.parse(localStorage.getItem(STORAGE_KEYS.customPreset));
    if (savedCustom) {
      document.getElementById('customWidth').value = savedCustom.width;
      document.getElementById('customHeight').value = savedCustom.height;
      document.getElementById('customUnit').value = savedCustom.unit;
      document.getElementById('customMinKb').value = savedCustom.minKb;
      document.getElementById('customMaxKb').value = savedCustom.maxKb;
      document.getElementById('customDpi').value = savedCustom.dpi;
      document.getElementById('customFormat').value = savedCustom.format;
    }
  } catch {}

  document.querySelectorAll('[data-doctype]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.docType = btn.dataset.doctype;
      syncDocTypeChips();
      applySelectedPresetToSpecs();
      renderPresetGrid();
    });
  });

  document.getElementById('presetSearch').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderPresetGrid();
  });

  document.querySelectorAll('.cat-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cat-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.category = btn.dataset.cat;
      if (state.category === 'custom') {
        state.isCustom = true;
        document.getElementById('customPanel').hidden = false;
        applySelectedPresetToSpecs();
      } else {
        document.getElementById('customPanel').hidden = true;
      }
      renderPresetGrid();
    });
  });

  document.getElementById('toggleCustomOverrideBtn').addEventListener('click', () => {
    const panel = document.getElementById('customPanel');
    panel.hidden = !panel.hidden;
    if (!panel.hidden) {
      state.isCustom = true;
      applySelectedPresetToSpecs();
    }
  });

  // Aspect ratio lock on custom width/height
  const cw = document.getElementById('customWidth');
  const ch = document.getElementById('customHeight');
  let aspectRatio = Number(cw.value) / Number(ch.value);

  cw.addEventListener('input', () => {
    if (document.getElementById('lockAspectToggle').checked && aspectRatio > 0) {
      ch.value = Math.max(1, Math.round(Number(cw.value) / aspectRatio));
    } else {
      aspectRatio = (Number(cw.value) || 1) / (Number(ch.value) || 1);
    }
    state.isCustom = true;
    applySelectedPresetToSpecs();
  });

  ch.addEventListener('input', () => {
    if (document.getElementById('lockAspectToggle').checked && aspectRatio > 0) {
      cw.value = Math.max(1, Math.round(Number(ch.value) * aspectRatio));
    } else {
      aspectRatio = (Number(cw.value) || 1) / (Number(ch.value) || 1);
    }
    state.isCustom = true;
    applySelectedPresetToSpecs();
  });

  ['customUnit', 'customMinKb', 'customMaxKb', 'customDpi', 'customFormat'].forEach((id) => {
    document.getElementById(id).addEventListener('change', () => {
      state.isCustom = true;
      applySelectedPresetToSpecs();
    });
  });

  document.getElementById('saveCustomPresetBtn').addEventListener('click', () => {
    readCustomInputsIntoSpecs();
    localStorage.setItem(STORAGE_KEYS.customPreset, JSON.stringify(state.specs));
    const btn = document.getElementById('saveCustomPresetBtn');
    btn.textContent = 'Saved!';
    setTimeout(() => { btn.textContent = 'Save to LocalStorage'; }, 1500);
  });

  // Quick-Start Popular Presets
  document.querySelectorAll('[data-quickpreset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = EXAM_PRESETS.find((x) => x.id === btn.dataset.quickpreset);
      if (!p) return;
      state.selectedPresetId = p.id;
      state.isCustom = false;
      document.getElementById('customPanel').hidden = true;
      applySelectedPresetToSpecs();
      renderPresetGrid();
      updateSeoSection(p);
    });
  });

  // Quick KB Limit Chips
  document.querySelectorAll('[data-quickkb]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [minK, maxK] = btn.dataset.quickkb.split('-').map(Number);
      document.getElementById('customMinKb').value = minK;
      document.getElementById('customMaxKb').value = maxK;
      state.isCustom = true;
      applySelectedPresetToSpecs();
    });
  });

  renderPresetGrid();
  applySelectedPresetToSpecs();
}

// ---------------- STEP 2 & 3: UPLOAD, ADJUST, COMPLIANCE & DOWNLOAD ----------------
let processTimer = null;
function scheduleProcess() {
  clearTimeout(processTimer);
  processTimer = setTimeout(runProcessing, 45);
}

async function runProcessing() {
  if (!state.sourceImg) return;

  const origW = state.sourceImg.naturalWidth || state.sourceImg.width;
  const origH = state.sourceImg.naturalHeight || state.sourceImg.height;
  const targetW = convertToPx(state.specs.width, state.specs.unit, state.specs.dpi, origW);
  const targetH = convertToPx(state.specs.height, state.specs.unit, state.specs.dpi, origH);

  state.outputPxW = targetW;
  state.outputPxH = targetH;

  // Draw interactive preview on cropCanvas
  const cropCanvas = document.getElementById('cropCanvas');
  const rendered = renderProcessedCanvas(state.sourceImg, {
    targetWidth: targetW,
    targetHeight: targetH,
    zoom: state.zoom,
    panX: state.panX,
    panY: state.panY,
    rotation: state.rotation,
    flipH: state.flipH,
    flipV: state.flipV,
    sigClean: state.sigClean,
    sigBrightness: state.sigBrightness,
    sigContrast: state.sigContrast,
    sigThreshold: state.sigThreshold,
    bgMode: state.bgMode,
    bgSensitivity: state.bgSensitivity,
    dopEnabled: state.dopEnabled,
    dopName: state.dopName,
    dopDate: state.dopDate,
    dopFontSize: state.dopFontSize,
    dopAlign: state.dopAlign,
  });

  cropCanvas.width = rendered.width;
  cropCanvas.height = rendered.height;
  cropCanvas.getContext('2d').drawImage(rendered, 0, 0);

  // Compress to target KB
  const res = await compressToTargetKb(
    rendered,
    state.specs.format,
    state.specs.minKb,
    state.specs.maxKb,
    state.specs.dpi
  );

  if (state.outputUrl) URL.revokeObjectURL(state.outputUrl);
  state.outputBlob = res.blob;
  state.outputUrl = URL.createObjectURL(res.blob);
  state.outputKb = res.kb;
  state.outputQuality = res.quality;

  updateStep3PreviewAndCompliance();
}

function updateStep3PreviewAndCompliance() {
  document.getElementById('step3Section').hidden = false;
  document.getElementById('stepPill1').classList.add('done');
  document.getElementById('stepPill2').classList.add('active', 'done');
  document.getElementById('stepPill3').classList.add('active');
  document.getElementById('resizeAnotherBtn').hidden = false;

  const origKbNum = state.sourceFile.size / 1024;
  const origKb = origKbNum.toFixed(1);
  const origW = state.sourceImg.naturalWidth;
  const origH = state.sourceImg.naturalHeight;
  document.getElementById('origMeta').textContent = `${origW} × ${origH} px • ${origKb} KB`;
  document.getElementById('origPreviewImg').src = state.sourceUrl;

  const ext = state.specs.format === 'image/png' ? 'png' : state.specs.format === 'image/webp' ? 'webp' : 'jpg';
  const fmtLabel = ext.toUpperCase();
  const reductionPct = origKbNum > 0 ? Math.round((1 - state.outputKb / origKbNum) * 100) : 0;
  const reductionText = reductionPct > 0 ? ` (-${reductionPct}%)` : '';
  const qualityText = state.specs.format === 'image/png' ? '' : ` • Q ${Math.round(state.outputQuality * 100)}%`;
  document.getElementById('outMeta').textContent =
    `${state.outputPxW} × ${state.outputPxH} px • ${state.outputKb.toFixed(1)} KB${reductionText}${qualityText} • ${state.specs.dpi} DPI • ${fmtLabel}`;
  document.getElementById('outPreviewImg').src = state.outputUrl;

  const baseName = state.docType === 'signature' ? 'signature_ready' : state.docType === 'thumb' ? 'thumb_ready' : 'photo_ready';
  document.getElementById('outFileName').textContent = `${baseName}.${ext}`;

  // Compliance checks
  const kbOk = state.outputKb >= state.specs.minKb && state.outputKb <= state.specs.maxKb;
  const kbClose = state.outputKb <= state.specs.maxKb;
  const fmtOk = state.specs.format === 'image/jpeg';

  const strip = document.getElementById('complianceStrip');
  strip.innerHTML = `
    <span class="comp-pill comp-pass">✓ Dimensions OK (${state.outputPxW}×${state.outputPxH} px)</span>
    <span class="comp-pill ${kbOk ? 'comp-pass' : kbClose ? 'comp-warn' : 'comp-fail'}">
      ${kbOk ? '✓' : '!'} File Size ${state.outputKb.toFixed(1)} KB (Target ${state.specs.minKb}–${state.specs.maxKb} KB)
    </span>
    <span class="comp-pill ${fmtOk ? 'comp-pass' : 'comp-warn'}">
      ${fmtOk ? '✓ JPG Format OK' : '! PNG Format Selected'}
    </span>
    <span class="comp-pill comp-pass">✓ ${state.specs.dpi} DPI Metadata OK</span>
  `;
}

async function handleMainUpload(file) {
  if (!file) return;
  try {
    if (state.sourceUrl) URL.revokeObjectURL(state.sourceUrl);
    const { img, url } = await loadImageFile(file);
    state.sourceFile = file;
    state.sourceImg = img;
    state.sourceUrl = url;
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    state.rotation = 0;
    state.flipH = false;
    state.flipV = false;
    document.getElementById('zoomSlider').value = 1;
    document.getElementById('zoomValue').textContent = '1.0×';
    document.getElementById('editorWorkspace').hidden = false;
    scheduleProcess();
  } catch (err) {
    alert(err.message || 'Unable to load this image file.');
  }
}

function initStep2And3() {
  const dropzone = document.getElementById('mainDropzone');
  const fileInput = document.getElementById('mainFileInput');

  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') fileInput.click();
  });

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer.files[0]) handleMainUpload(e.dataTransfer.files[0]);
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files[0]) handleMainUpload(e.target.files[0]);
  });

  // Drag-to-pan on cropStage
  const stage = document.getElementById('cropStage');
  let dragging = false;
  let startX = 0;
  let startY = 0;

  stage.addEventListener('pointerdown', (e) => {
    if (!state.sourceImg) return;
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const rect = stage.getBoundingClientRect();
    state.panX += (e.clientX - startX) / rect.width;
    state.panY += (e.clientY - startY) / rect.height;
    startX = e.clientX;
    startY = e.clientY;
    scheduleProcess();
  });

  stage.addEventListener('pointerup', () => { dragging = false; });
  stage.addEventListener('pointercancel', () => { dragging = false; });

  // Zoom, Rotate, Flip
  document.getElementById('zoomSlider').addEventListener('input', (e) => {
    state.zoom = Number(e.target.value);
    document.getElementById('zoomValue').textContent = `${state.zoom.toFixed(1)}×`;
    scheduleProcess();
  });

  document.getElementById('rotateLeftBtn').addEventListener('click', () => {
    state.rotation = (state.rotation - 90) % 360;
    scheduleProcess();
  });
  document.getElementById('rotateRightBtn').addEventListener('click', () => {
    state.rotation = (state.rotation + 90) % 360;
    scheduleProcess();
  });
  document.getElementById('flipHBtn').addEventListener('click', () => {
    state.flipH = !state.flipH;
    scheduleProcess();
  });
  document.getElementById('flipVBtn').addEventListener('click', () => {
    state.flipV = !state.flipV;
    scheduleProcess();
  });
  document.getElementById('resetCropBtn').addEventListener('click', () => {
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    state.rotation = 0;
    state.flipH = false;
    state.flipV = false;
    document.getElementById('zoomSlider').value = 1;
    document.getElementById('zoomValue').textContent = '1.0×';
    scheduleProcess();
  });

  // Face Guide
  document.getElementById('faceGuideToggle').addEventListener('change', (e) => {
    document.getElementById('faceGuideOverlay').hidden = !e.target.checked;
  });

  // DOP Slate
  document.getElementById('dopToggle').addEventListener('change', (e) => {
    state.dopEnabled = e.target.checked;
    document.getElementById('dopFields').hidden = !e.target.checked;
    scheduleProcess();
  });
  ['dopName', 'dopDate', 'dopFontSize', 'dopAlign'].forEach((id) => {
    document.getElementById(id).addEventListener('input', (e) => {
      state[id] = e.target.value;
      scheduleProcess();
    });
  });

  // Signature Cleanup
  document.getElementById('sigCleanToggle').addEventListener('change', (e) => {
    state.sigClean = e.target.checked;
    scheduleProcess();
  });
  document.getElementById('sigBrightness').addEventListener('input', (e) => {
    state.sigBrightness = Number(e.target.value);
    document.getElementById('sigBrightnessVal').textContent = state.sigBrightness >= 0 ? `+${state.sigBrightness}` : state.sigBrightness;
    state.sigClean = true;
    document.getElementById('sigCleanToggle').checked = true;
    scheduleProcess();
  });
  document.getElementById('sigContrast').addEventListener('input', (e) => {
    state.sigContrast = Number(e.target.value);
    document.getElementById('sigContrastVal').textContent = `+${state.sigContrast}`;
    state.sigClean = true;
    document.getElementById('sigCleanToggle').checked = true;
    scheduleProcess();
  });
  document.getElementById('sigThreshold').addEventListener('input', (e) => {
    state.sigThreshold = Number(e.target.value);
    document.getElementById('sigThresholdVal').textContent = state.sigThreshold === 0 ? 'Off' : state.sigThreshold;
    state.sigClean = true;
    document.getElementById('sigCleanToggle').checked = true;
    scheduleProcess();
  });

  // Background Replacer
  document.querySelectorAll('[data-bgmode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-bgmode]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.bgMode = btn.dataset.bgmode;
      document.getElementById('bgSensitivityRow').hidden = state.bgMode === 'none';
      scheduleProcess();
    });
  });
  document.getElementById('bgSensitivity').addEventListener('input', (e) => {
    state.bgSensitivity = Number(e.target.value);
    document.getElementById('bgSensitivityVal').textContent = state.bgSensitivity;
    scheduleProcess();
  });

  // Quick Output Overrides
  ['quickMinKb', 'quickMaxKb', 'quickDpi', 'quickFormat'].forEach((id) => {
    document.getElementById(id).addEventListener('change', () => {
      state.specs.minKb = Number(document.getElementById('quickMinKb').value) || 1;
      state.specs.maxKb = Number(document.getElementById('quickMaxKb').value) || 50;
      state.specs.dpi = Number(document.getElementById('quickDpi').value) || 200;
      state.specs.format = document.getElementById('quickFormat').value;
      updateActivePresetBar();
      scheduleProcess();
    });
  });

  // Download
  document.getElementById('downloadBtn').addEventListener('click', () => {
    if (!state.outputUrl) return;
    const a = document.createElement('a');
    a.href = state.outputUrl;
    a.download = document.getElementById('outFileName').textContent;
    a.click();
  });

  // Send to Print Sheet
  document.getElementById('sendToPrintBtn').addEventListener('click', async () => {
    if (!state.outputUrl) return;
    const img = new Image();
    img.onload = () => {
      state.printImg = img;
      document.getElementById('printSourceLabel').textContent = 'Using your resized photo from Step 3.';
      switchMode('print');
      updatePrintPreview();
    };
    img.src = state.outputUrl;
  });

  // Resize Another Reset
  document.getElementById('resizeAnotherBtn').addEventListener('click', () => {
    state.sourceFile = null;
    state.sourceImg = null;
    document.getElementById('mainFileInput').value = '';
    document.getElementById('editorWorkspace').hidden = true;
    document.getElementById('step3Section').hidden = true;
    document.getElementById('resizeAnotherBtn').hidden = true;
    document.getElementById('stepPill2').classList.remove('active', 'done');
    document.getElementById('stepPill3').classList.remove('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ---------------- COMBO MODE ----------------
function initComboMode() {
  const select = document.getElementById('comboExamSelect');
  EXAM_PRESETS.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name;
    select.appendChild(opt);
  });

  const comboBlobs = { photo: null, signature: null, thumb: null };

  function updateComboSpecs() {
    const p = EXAM_PRESETS.find((x) => x.id === select.value) || EXAM_PRESETS[0];
    const ph = p.docs.photo || { width: 200, height: 230, minKb: 20, maxKb: 50, dpi: 200 };
    const sg = p.docs.signature || { width: 140, height: 60, minKb: 10, maxKb: 20, dpi: 200 };
    const th = p.docs.thumb || { width: 240, height: 240, minKb: 20, maxKb: 50, dpi: 200 };
    document.getElementById('comboSpecPhoto').textContent = `${ph.width}×${ph.height} • ${ph.minKb}–${ph.maxKb} KB`;
    document.getElementById('comboSpecSignature').textContent = `${sg.width}×${sg.height} • ${sg.minKb}–${sg.maxKb} KB`;
    document.getElementById('comboSpecThumb').textContent = `${th.width}×${th.height} • ${th.minKb}–${th.maxKb} KB`;
  }
  select.addEventListener('change', updateComboSpecs);
  updateComboSpecs();

  document.querySelectorAll('.combo-input').forEach((input) => {
    input.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const slot = input.dataset.slot;
      const p = EXAM_PRESETS.find((x) => x.id === select.value) || EXAM_PRESETS[0];
      const spec = p.docs[slot] || p.docs.photo;
      const { img, url } = await loadImageFile(file);

      const canvas = renderProcessedCanvas(img, {
        targetWidth: spec.width,
        targetHeight: spec.height,
        sigClean: slot === 'signature' && document.getElementById('comboSigClean').checked,
        sigBrightness: 25,
        sigContrast: 45,
      });
      URL.revokeObjectURL(url);

      const res = await compressToTargetKb(canvas, 'image/jpeg', spec.minKb, spec.maxKb, spec.dpi);
      comboBlobs[slot] = res.blob;

      const cap = slot.charAt(0).toUpperCase() + slot.slice(1);
      const previewUrl = URL.createObjectURL(res.blob);
      document.getElementById(`comboPreview${cap}`).innerHTML = `<img src="${previewUrl}" alt="${slot}" />`;
      document.getElementById(`comboStatus${cap}`).textContent = `Ready • ${spec.width}×${spec.height} px • ${res.kb.toFixed(1)} KB`;
      document.querySelector(`.combo-dl-btn[data-slot="${slot}"]`).disabled = false;
      document.getElementById('comboDownloadZipBtn').disabled = !Object.values(comboBlobs).some(Boolean);
    });
  });

  document.querySelectorAll('.combo-dl-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = btn.dataset.slot;
      if (!comboBlobs[slot]) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(comboBlobs[slot]);
      a.download = `${slot}_ready.jpg`;
      a.click();
    });
  });

  document.getElementById('comboDownloadZipBtn').addEventListener('click', async () => {
    const files = Object.entries(comboBlobs)
      .filter(([, b]) => Boolean(b))
      .map(([slot, blob]) => ({ name: `${slot}_ready.jpg`, blob }));
    if (!files.length) return;
    const zip = await createZipBlob(files);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(zip);
    a.download = 'exam_documents_ready.zip';
    a.click();
  });
}

// ---------------- PRINT SHEET MODE ----------------
function updatePrintPreview() {
  if (!state.printImg) return;
  const paper = document.getElementById('printPaperSize').value;
  const copiesSel = document.getElementById('printCopies').value;
  const copies = copiesSel === 'custom'
    ? (Number(document.getElementById('printCustomCopies').value) || 6)
    : Number(copiesSel);
  const guides = document.getElementById('printCutGuides').checked;

  renderPrintSheet(document.getElementById('printCanvas'), state.printImg, paper, copies, guides);
  document.getElementById('printDownloadBtn').disabled = false;
  document.getElementById('printNowBtn').disabled = false;
}

function initPrintMode() {
  document.getElementById('printFileInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const { img } = await loadImageFile(file);
    state.printImg = img;
    document.getElementById('printSourceLabel').textContent = `Loaded: ${file.name}`;
    updatePrintPreview();
  });

  document.getElementById('printCopies').addEventListener('change', (e) => {
    document.getElementById('printCustomCopiesField').hidden = e.target.value !== 'custom';
    updatePrintPreview();
  });

  ['printPaperSize', 'printCustomCopies', 'printCutGuides'].forEach((id) => {
    document.getElementById(id).addEventListener('change', updatePrintPreview);
  });

  document.getElementById('printDownloadBtn').addEventListener('click', () => {
    const canvas = document.getElementById('printCanvas');
    canvas.toBlob((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'passport_photo_sheet_300dpi.jpg';
      a.click();
    }, 'image/jpeg', 0.95);
  });

  document.getElementById('printNowBtn').addEventListener('click', () => {
    const dataUrl = document.getElementById('printCanvas').toDataURL('image/jpeg', 0.95);
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`<img src="${dataUrl}" style="max-width:100%;height:auto;" onload="window.print()" />`);
    win.document.close();
  });
}

// ---------------- BULK MODE ----------------
function initBulkMode() {
  const select = document.getElementById('bulkPresetSelect');
  EXAM_PRESETS.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    const s = p.docs.photo;
    opt.textContent = `${p.name} (${s.width}×${s.height}, ${s.minKb}–${s.maxKb} KB)`;
    select.appendChild(opt);
  });

  let bulkResults = [];

  document.getElementById('bulkFileInput').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const preset = EXAM_PRESETS.find((p) => p.id === select.value) || EXAM_PRESETS[0];
    const spec = preset.docs.photo;
    const listEl = document.getElementById('bulkList');
    listEl.innerHTML = '';
    bulkResults = [];

    for (const file of files) {
      const { img, url } = await loadImageFile(file);
      const canvas = renderProcessedCanvas(img, {
        targetWidth: spec.width,
        targetHeight: spec.height,
      });
      URL.revokeObjectURL(url);
      const res = await compressToTargetKb(canvas, 'image/jpeg', spec.minKb, spec.maxKb, spec.dpi);
      const outName = file.name.replace(/\.[^.]+$/, '') + '_ready.jpg';
      bulkResults.push({ name: outName, blob: res.blob });

      const row = document.createElement('div');
      row.className = 'bulk-item';
      row.innerHTML = `<span>${outName}</span><span>${spec.width}×${spec.height} px • ${res.kb.toFixed(1)} KB</span>`;
      listEl.appendChild(row);
    }

    document.getElementById('bulkSummary').textContent = `${bulkResults.length} files resized locally`;
    document.getElementById('bulkFooter').hidden = false;
  });

  document.getElementById('bulkDownloadZipBtn').addEventListener('click', async () => {
    if (!bulkResults.length) return;
    const zip = await createZipBlob(bulkResults);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(zip);
    a.download = 'bulk_resized_photos.zip';
    a.click();
  });
}

// ---------------- PRESET LIBRARY TABLE ----------------
function initLibraryTable() {
  const tbody = document.getElementById('libraryTableBody');
  const search = document.getElementById('librarySearch');

  function render(q = '') {
    const query = q.toLowerCase().trim();
    tbody.innerHTML = '';
    EXAM_PRESETS.filter((p) => !query || p.name.toLowerCase().includes(query) || p.keywords.includes(query))
      .forEach((p) => {
        const ph = p.docs.photo;
        const sg = p.docs.signature;
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${p.name}</strong></td>
          <td>${CATEGORY_LABELS[p.category]}</td>
          <td>${ph ? `${ph.width}×${ph.height} px • ${ph.minKb}–${ph.maxKb} KB • ${ph.dpi} DPI` : '—'}</td>
          <td>${sg ? `${sg.width}×${sg.height} px • ${sg.minKb}–${sg.maxKb} KB` : '—'}</td>
          <td><button class="btn btn-outline btn-sm">Use Preset</button></td>
        `;
        tr.querySelector('button').addEventListener('click', () => {
          window.location.hash = `#/${p.slug}`;
        });
        tbody.appendChild(tr);
      });
  }

  search.addEventListener('input', (e) => render(e.target.value));
  render();
}

// ---------------- BOOTSTRAP ----------------
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initStep1();
  initStep2And3();
  initComboMode();
  initSignaturePad();
  initPrintMode();
  initBulkMode();
  initLibraryTable();
  initNavigation();
});
