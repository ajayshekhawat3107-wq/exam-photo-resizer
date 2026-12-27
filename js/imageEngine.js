/**
 * 100% Client-Side Image Processing Engine
 * Handles HEIC/image loading, unit conversion, cropping, transforms,
 * signature cleanup, background replacement, DOP slate, binary-search KB compression,
 * JPEG JFIF DPI metadata injection, and 300 DPI printable sheet generation.
 */

export function convertToPx(value, unit, dpi = 200, origPx = 200) {
  const v = Number(value) || 1;
  const d = Number(dpi) || 200;
  switch (unit) {
    case 'in': return Math.max(1, Math.round(v * d));
    case 'cm': return Math.max(1, Math.round((v / 2.54) * d));
    case 'mm': return Math.max(1, Math.round((v / 25.4) * d));
    case '%':  return Math.max(1, Math.round((v / 100) * origPx));
    case 'px':
    default:   return Math.max(1, Math.round(v));
  }
}

export async function loadImageFile(file) {
  const isHeic = /\.(heic|heif)$/i.test(file.name) || /heic|heif/i.test(file.type);
  let targetBlob = file;

  try {
    return await decodeBlobToImage(targetBlob);
  } catch (err) {
    if (!isHeic) throw err;
    // Fallback for browsers without native HEIC decoding (lazy load heic2any)
    const heic2any = await loadHeic2Any();
    const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.95 });
    targetBlob = Array.isArray(converted) ? converted[0] : converted;
    return await decodeBlobToImage(targetBlob);
  }
}

function decodeBlobToImage(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image file.'));
    };
    img.src = url;
  });
}

async function loadHeic2Any() {
  if (window.heic2any) return window.heic2any;
  await new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';
    s.onload = resolve;
    s.onerror = () => reject(new Error('HEIC decoder could not be loaded offline.'));
    document.head.appendChild(s);
  });
  return window.heic2any;
}

/**
 * Writes exact DPI into a JPEG's JFIF APP0 header (units = 1 for DPI).
 */
export async function injectJpegDpi(blob, dpi) {
  const buf = new Uint8Array(await blob.arrayBuffer());
  const d = Math.max(72, Math.min(1200, Math.round(dpi || 200)));
  // Check SOI (FF D8) and APP0 JFIF (FF E0)
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff && buf[3] === 0xe0) {
    // JFIF identifier check: "JFIF\0" at offset 6..10
    if (buf[6] === 0x4a && buf[7] === 0x46 && buf[8] === 0x49 && buf[9] === 0x46) {
      buf[13] = 1; // 1 = dots per inch
      buf[14] = (d >> 8) & 0xff;
      buf[15] = d & 0xff;
      buf[16] = (d >> 8) & 0xff;
      buf[17] = d & 0xff;
      return new Blob([buf], { type: 'image/jpeg' });
    }
  }
  return blob;
}

function canvasToBlob(canvas, format, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), format, quality);
  });
}

/**
 * Binary search on JPEG or WebP quality to hit [minKb, maxKb] cleanly without unnecessary blur.
 */
export async function compressToTargetKb(canvas, format, minKb, maxKb, dpi = 200) {
  if (format === 'image/png') {
    const blob = await canvasToBlob(canvas, 'image/png');
    return { blob, quality: 1, kb: blob.size / 1024 };
  }

  const isJpeg = format === 'image/jpeg';
  let low = 0.08;
  let high = 0.98;
  let bestBlob = null;
  let bestQuality = 0.85;

  // First check max quality
  const rawMax = await canvasToBlob(canvas, format, high);
  const maxQBlob = isJpeg ? await injectJpegDpi(rawMax, dpi) : rawMax;
  if (maxQBlob.size / 1024 <= maxKb) {
    return { blob: maxQBlob, quality: high, kb: maxQBlob.size / 1024 };
  }

  for (let i = 0; i < 10; i++) {
    const mid = (low + high) / 2;
    const raw = await canvasToBlob(canvas, format, mid);
    const blob = isJpeg ? await injectJpegDpi(raw, dpi) : raw;
    const kb = blob.size / 1024;

    if (kb <= maxKb) {
      bestBlob = blob;
      bestQuality = mid;
      low = mid; // try higher quality while staying <= maxKb
    } else {
      high = mid;
    }
  }

  if (!bestBlob) {
    const rawMin = await canvasToBlob(canvas, format, 0.08);
    bestBlob = isJpeg ? await injectJpegDpi(rawMin, dpi) : rawMin;
    bestQuality = 0.08;
  }

  return {
    blob: bestBlob,
    quality: bestQuality,
    kb: bestBlob.size / 1024,
  };
}

/**
 * Renders the final cropped, transformed, cleaned, and slated output canvas.
 */
export function renderProcessedCanvas(img, opts) {
  const {
    targetWidth,
    targetHeight,
    zoom = 1,
    panX = 0,
    panY = 0,
    rotation = 0,
    flipH = false,
    flipV = false,
    sigClean = false,
    sigBrightness = 20,
    sigContrast = 40,
    sigThreshold = 0,
    bgMode = 'none',
    bgSensitivity = 38,
    dopEnabled = false,
    dopName = '',
    dopDate = '',
    dopFontSize = 'medium',
    dopAlign = 'center',
  } = opts;

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  // Fill white base (important for JPEG)
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetWidth, targetHeight);

  const slateHeight = dopEnabled ? Math.max(26, Math.round(targetHeight * 0.16)) : 0;
  const drawH = targetHeight - slateHeight;
  const drawW = targetWidth;

  // Compute cover scale for rotated image
  const rad = (rotation * Math.PI) / 180;
  const rotated90 = Math.abs(rotation % 180) === 90;
  const srcW = rotated90 ? img.height : img.width;
  const srcH = rotated90 ? img.width : img.height;

  const coverScale = Math.max(drawW / srcW, drawH / srcH) * zoom;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, drawW, drawH);
  ctx.clip();

  ctx.translate(drawW / 2 + panX * drawW, drawH / 2 + panY * drawH);
  ctx.rotate(rad);
  ctx.scale(flipH ? -coverScale : coverScale, flipV ? -coverScale : coverScale);
  ctx.drawImage(img, -img.width / 2, -img.height / 2);
  ctx.restore();

  // Pixel-level filters (Background Replacer & Signature Cleanup)
  if (bgMode !== 'none' || sigClean) {
    const imgData = ctx.getImageData(0, 0, drawW, drawH);
    const data = imgData.data;

    // Sample corner color for background replacement
    const cornerR = data[0];
    const cornerG = data[1];
    const cornerB = data[2];
    const bgTarget = bgMode === 'lightblue' ? [224, 242, 254] : [255, 255, 255];
    const tol = bgSensitivity * 2.2;

    const contrastFactor = sigClean
      ? (259 * (sigContrast + 255)) / (255 * (259 - sigContrast))
      : 1;

    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];

      if (bgMode !== 'none') {
        const dist = Math.sqrt((r - cornerR) ** 2 + (g - cornerG) ** 2 + (b - cornerB) ** 2);
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (dist < tol && lum > 135) {
          r = bgTarget[0];
          g = bgTarget[1];
          b = bgTarget[2];
        }
      }

      if (sigClean) {
        r = clamp(contrastFactor * (r - 128) + 128 + sigBrightness);
        g = clamp(contrastFactor * (g - 128) + 128 + sigBrightness);
        b = clamp(contrastFactor * (b - 128) + 128 + sigBrightness);
        if (sigThreshold > 0) {
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          const v = gray >= sigThreshold ? 255 : 15;
          r = g = b = v;
        }
      }

      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
    }

    ctx.putImageData(imgData, 0, 0);
  }

  // Name & Date of Photo (DOP) Slate
  if (dopEnabled) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, drawH, targetWidth, slateHeight);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, drawH);
    ctx.lineTo(targetWidth, drawH);
    ctx.stroke();

    const sizeMult = dopFontSize === 'small' ? 0.27 : dopFontSize === 'large' ? 0.37 : 0.32;
    const fontSize = Math.max(8, Math.round(slateHeight * sizeMult));
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 ${fontSize}px Inter, Arial, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = dopAlign;

    const x = dopAlign === 'left' ? 8 : dopAlign === 'right' ? targetWidth - 8 : targetWidth / 2;
    const nameStr = (dopName || 'NAME').trim().toUpperCase();
    const dateStr = (dopDate || 'DD-MM-YYYY').trim();

    if (nameStr && dateStr) {
      ctx.fillText(nameStr, x, drawH + slateHeight * 0.34, targetWidth - 12);
      ctx.font = `600 ${Math.max(7, Math.round(fontSize * 0.88))}px Inter, Arial, sans-serif`;
      ctx.fillText(`DOP: ${dateStr}`, x, drawH + slateHeight * 0.72, targetWidth - 12);
    } else {
      ctx.fillText(nameStr || dateStr, x, drawH + slateHeight * 0.5, targetWidth - 12);
    }
  }

  return canvas;
}

function clamp(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

/**
 * Generates a 300 DPI printable 4x6 or A4 sheet of passport photos.
 */
export function renderPrintSheet(canvas, img, paperSize = '4x6', copies = 6, showGuides = true) {
  const isA4 = paperSize === 'a4';
  const sheetW = isA4 ? 2480 : 1200;
  const sheetH = isA4 ? 3508 : 1800;

  canvas.width = sheetW;
  canvas.height = sheetH;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, sheetW, sheetH);

  // Standard Indian/International passport photo ~ 3.5cm x 4.5cm at 300 DPI => 413 x 531 px
  const tileW = isA4 ? 413 : 350;
  const tileH = isA4 ? 531 : 450;
  const gap = 34;

  const cols = Math.max(1, Math.floor((sheetW - gap) / (tileW + gap)));
  const marginX = Math.floor((sheetW - (cols * tileW + (cols - 1) * gap)) / 2);
  const marginY = 60;

  for (let i = 0; i < copies; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = marginX + col * (tileW + gap);
    const y = marginY + row * (tileH + gap);

    if (y + tileH > sheetH - 30) break;

    ctx.drawImage(img, x, y, tileW, tileH);

    if (showGuides) {
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(x - 1, y - 1, tileW + 2, tileH + 2);
      ctx.setLineDash([]);
    }
  }
}
