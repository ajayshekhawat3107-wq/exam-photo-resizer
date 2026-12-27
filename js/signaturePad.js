/**
 * HTML5 Draw & Type Signature Creator
 */
import { EXAM_PRESETS } from './presets.js';
import { compressToTargetKb } from './imageEngine.js';

export function initSignaturePad() {
  const drawCanvas = document.getElementById('sigDrawCanvas');
  const drawCtx = drawCanvas.getContext('2d');
  const typeCanvas = document.getElementById('sigTypePreviewCanvas');
  const typeCtx = typeCanvas.getContext('2d');

  const drawPanel = document.getElementById('sigDrawPanel');
  const typePanel = document.getElementById('sigTypePanel');
  const typeInput = document.getElementById('sigTypeInput');
  const strokeSlider = document.getElementById('sigStrokeWidth');
  const presetSelect = document.getElementById('sigExportPreset');
  const minKbEl = document.getElementById('sigTargetMinKb');
  const maxKbEl = document.getElementById('sigTargetMaxKb');
  const clearBtn = document.getElementById('sigClearBtn');
  const exportBtn = document.getElementById('sigExportBtn');
  const statusEl = document.getElementById('sigExportStatus');

  let mode = 'draw';
  let inkColor = '#0f172a';
  let strokeWidth = 3;
  let activeFont = 'Great Vibes';
  let drawing = false;

  function clearDrawCanvas() {
    drawCtx.fillStyle = '#FFFFFF';
    drawCtx.fillRect(0, 0, drawCanvas.width, drawCanvas.height);
  }
  clearDrawCanvas();

  function renderTypedSignature() {
    typeCtx.fillStyle = '#FFFFFF';
    typeCtx.fillRect(0, 0, typeCanvas.width, typeCanvas.height);
    typeCtx.fillStyle = inkColor;
    typeCtx.font = `64px "${activeFont}", cursive`;
    typeCtx.textAlign = 'center';
    typeCtx.textBaseline = 'middle';
    typeCtx.fillText(typeInput.value || 'Your Signature', typeCanvas.width / 2, typeCanvas.height / 2, typeCanvas.width - 30);
  }

  // Populate signature presets
  EXAM_PRESETS.filter((p) => p.docs.signature).forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    const s = p.docs.signature;
    opt.textContent = `${p.name} (${s.width}×${s.height} px, ${s.minKb}–${s.maxKb} KB)`;
    presetSelect.appendChild(opt);
  });

  presetSelect.addEventListener('change', () => {
    const p = EXAM_PRESETS.find((x) => x.id === presetSelect.value);
    if (p?.docs.signature) {
      minKbEl.value = p.docs.signature.minKb;
      maxKbEl.value = p.docs.signature.maxKb;
    }
  });

  // Tab switch Draw / Type
  document.querySelectorAll('[data-sigtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-sigtab]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.sigtab;
      drawPanel.hidden = mode !== 'draw';
      typePanel.hidden = mode !== 'type';
      if (mode === 'type') renderTypedSignature();
    });
  });

  // Font choice
  document.querySelectorAll('[data-sigfont]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-sigfont]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeFont = btn.dataset.sigfont;
      renderTypedSignature();
    });
  });

  // Ink color
  document.querySelectorAll('[data-ink]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-ink]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      inkColor = btn.dataset.ink;
      if (mode === 'type') renderTypedSignature();
    });
  });

  typeInput.addEventListener('input', renderTypedSignature);
  strokeSlider.addEventListener('input', () => {
    strokeWidth = Number(strokeSlider.value);
  });

  // Pointer drawing
  function getPos(e) {
    const rect = drawCanvas.getBoundingClientRect();
    const scaleX = drawCanvas.width / rect.width;
    const scaleY = drawCanvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  drawCanvas.addEventListener('pointerdown', (e) => {
    drawing = true;
    drawCanvas.setPointerCapture(e.pointerId);
    const pos = getPos(e);
    drawCtx.beginPath();
    drawCtx.moveTo(pos.x, pos.y);
  });

  drawCanvas.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const pos = getPos(e);
    drawCtx.lineTo(pos.x, pos.y);
    drawCtx.strokeStyle = inkColor;
    drawCtx.lineWidth = strokeWidth;
    drawCtx.lineCap = 'round';
    drawCtx.lineJoin = 'round';
    drawCtx.stroke();
  });

  drawCanvas.addEventListener('pointerup', () => { drawing = false; });
  drawCanvas.addEventListener('pointercancel', () => { drawing = false; });

  clearBtn.addEventListener('click', () => {
    if (mode === 'draw') clearDrawCanvas();
    else {
      typeInput.value = '';
      renderTypedSignature();
    }
    statusEl.textContent = '';
  });

  exportBtn.addEventListener('click', async () => {
    const p = EXAM_PRESETS.find((x) => x.id === presetSelect.value) || EXAM_PRESETS[0];
    const spec = p.docs.signature || { width: 140, height: 60, dpi: 200 };
    const minKb = Number(minKbEl.value) || 10;
    const maxKb = Number(maxKbEl.value) || 20;

    const sourceCanvas = mode === 'draw' ? drawCanvas : typeCanvas;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = spec.width;
    outCanvas.height = spec.height;
    const ctx = outCanvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
    ctx.drawImage(sourceCanvas, 0, 0, outCanvas.width, outCanvas.height);

    const res = await compressToTargetKb(outCanvas, 'image/jpeg', minKb, maxKb, spec.dpi);
    const url = URL.createObjectURL(res.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'signature_ready.jpg';
    a.click();
    URL.revokeObjectURL(url);

    statusEl.textContent = `Exported ${spec.width}×${spec.height} px • ${res.kb.toFixed(1)} KB • ${spec.dpi} DPI`;
  });
}
