// Job: Validate read-receipt request input (exactly one of JPEG image <= 1.5 MB or text 1..4000 chars).

const JPEG_PREFIX = 'data:image/jpeg;base64,';
const MAX_IMAGE_BYTES = Math.floor(1.5 * 1024 * 1024);
const MAX_TEXT_CHARS = 4000;
const BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function decodedBase64Bytes(b64) {
  const padding = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.floor((b64.length * 3) / 4) - padding;
}

export function validateReadInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Send a JSON object with a receipt photo or receipt text.' };
  }

  const hasImage = body.image !== undefined && body.image !== null;
  const hasText = body.text !== undefined && body.text !== null;

  if (hasImage === hasText) {
    return { ok: false, error: 'Send exactly one of a receipt photo or receipt text.' };
  }

  if (body.today !== undefined && body.today !== null && body.today !== '') {
    if (typeof body.today !== 'string' || !ISO_DATE_RE.test(body.today)) {
      return { ok: false, error: 'Date reference must be YYYY-MM-DD.' };
    }
  }

  if (hasImage) {
    if (typeof body.image !== 'string' || !body.image.startsWith(JPEG_PREFIX)) {
      return { ok: false, error: 'Photo must be a JPEG image.' };
    }
    const payload = body.image.slice(JPEG_PREFIX.length);
    if (!payload || payload.length % 4 !== 0 || !BASE64_RE.test(payload)) {
      return { ok: false, error: 'Photo data is not valid JPEG base64.' };
    }
    if (decodedBase64Bytes(payload) > MAX_IMAGE_BYTES) {
      return { ok: false, error: 'Photo is too large. Please keep it under 1.5 MB.' };
    }
    return { ok: true, error: null };
  }

  if (typeof body.text !== 'string') {
    return { ok: false, error: 'Receipt text must be a string.' };
  }
  const trimmed = body.text.trim();
  if (trimmed.length < 1 || trimmed.length > MAX_TEXT_CHARS) {
    return { ok: false, error: 'Receipt text must be between 1 and 4,000 characters.' };
  }

  return { ok: true, error: null };
}

const MAX_STORE_CHARS = 80;

function isRealIsoDate(val) {
  if (typeof val !== 'string' || !ISO_DATE_RE.test(val)) return false;
  const [y, m, d] = val.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function validatePolicyInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Send a JSON object with a store name.' };
  }
  if (typeof body.store !== 'string') {
    return { ok: false, error: 'Store name is required.' };
  }
  const store = body.store.trim();
  if (store.length < 1 || store.length > MAX_STORE_CHARS) {
    return { ok: false, error: 'Store name must be between 1 and 80 characters.' };
  }
  if (body.purchaseDate !== undefined && body.purchaseDate !== null && body.purchaseDate !== '') {
    if (!isRealIsoDate(body.purchaseDate)) {
      return { ok: false, error: 'Purchase date must be a valid YYYY-MM-DD date.' };
    }
  }
  return { ok: true, error: null, store };
}
