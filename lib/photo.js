// Job: Shrink a receipt photo in the browser to max 1280px JPEG under 1.5 MB without storing it.

const MAX_EDGE = 1280;
const MAX_BYTES = Math.floor(1.5 * 1024 * 1024);
const QUALITIES = [0.8, 0.7, 0.6, 0.5, 0.4];
const JPEG_PREFIX = 'data:image/jpeg;base64,';

function decodedBytes(dataUrl) {
  if (!dataUrl || !dataUrl.startsWith(JPEG_PREFIX)) return Infinity;
  const b64 = dataUrl.slice(JPEG_PREFIX.length);
  const pad = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.floor((b64.length * 3) / 4) - pad;
}

async function decodeImage(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bmp = await createImageBitmap(file);
      return {
        source: bmp,
        width: bmp.width,
        height: bmp.height,
        close: () => bmp.close(),
      };
    } catch {
      // Fall through to HTMLImageElement decode.
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image decode failed'));
      el.src = url;
    });
    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      close: () => URL.revokeObjectURL(url),
    };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

function encodeAt(source, width, height, maxEdge) {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(source, 0, 0, w, h);

  for (const q of QUALITIES) {
    const dataUrl = canvas.toDataURL('image/jpeg', q);
    if (decodedBytes(dataUrl) <= MAX_BYTES) {
      return dataUrl;
    }
  }
  return null;
}

export async function shrinkPhoto(file) {
  if (!file) {
    return { ok: false, error: 'No photo selected. Please try again or type it in.' };
  }

  let decoded;
  try {
    decoded = await decodeImage(file);
  } catch {
    return {
      ok: false,
      error: 'Could not open that photo format. Try a JPEG or PNG, or type it in.',
    };
  }

  try {
    const { source, width, height } = decoded;
    if (!width || !height) {
      return { ok: false, error: 'Could not read that photo. Please try again or type it in.' };
    }

    const dataUrl =
      encodeAt(source, width, height, MAX_EDGE) ||
      encodeAt(source, width, height, Math.round(MAX_EDGE * 0.6));

    if (!dataUrl) {
      return {
        ok: false,
        error: 'Photo is too large to upload. Try a closer crop, or type it in.',
      };
    }

    return { ok: true, dataUrl };
  } catch {
    return { ok: false, error: 'Could not prepare that photo. Please type it in.' };
  } finally {
    decoded.close();
  }
}
