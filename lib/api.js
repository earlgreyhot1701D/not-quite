// Job: Call /api/read-receipt with client-side size check, timeout, try/catch, and friendly errors.

const TIMEOUT_MS = 20_000;
const JPEG_PREFIX = 'data:image/jpeg;base64,';
const MAX_IMAGE_BYTES = Math.floor(1.5 * 1024 * 1024);
const MAX_TEXT_CHARS = 4000;

const RESTING_DEFAULT = 'Not Quite is resting. You can still add this one by hand.';
const OFFLINE_MSG = 'You appear to be offline. You can still type it in.';
const TIMEOUT_MSG = 'Reading took too long. Please try again or type it in.';
const UNAVAILABLE_MSG = 'Receipt reader is unavailable right now. Please type it in.';
const UNREADABLE_MSG = 'Could not read that receipt clearly. Please type it in.';

function decodedBase64Bytes(dataUrl) {
  const b64 = dataUrl.slice(JPEG_PREFIX.length);
  const pad = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.floor((b64.length * 3) / 4) - pad;
}

export async function readReceipt({ image, text, today, signal } = {}) {
  const hasImage = typeof image === 'string' && image.length > 0;
  const hasText = typeof text === 'string' && text.length > 0;

  if (hasImage === hasText) {
    return { ok: false, resting: false, message: 'Send a receipt photo or receipt text.' };
  }

  if (hasImage) {
    if (!image.startsWith(JPEG_PREFIX) || decodedBase64Bytes(image) > MAX_IMAGE_BYTES) {
      return { ok: false, resting: false, message: 'Photo must be a JPEG under 1.5 MB. Please type it in.' };
    }
  } else if (text.trim().length < 1 || text.trim().length > MAX_TEXT_CHARS) {
    return { ok: false, resting: false, message: 'Receipt text must be between 1 and 4,000 characters.' };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { ok: false, resting: false, message: OFFLINE_MSG };
  }

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, TIMEOUT_MS);
  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const payload = hasImage ? { image } : { text };
  if (typeof today === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(today)) {
    payload.today = today;
  }

  try {
    const res = await fetch('/api/read-receipt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }

    if (res.status === 429 || data?.resting) {
      return {
        ok: false,
        resting: true,
        message: typeof data?.error === 'string' && data.error ? data.error : RESTING_DEFAULT,
      };
    }

    if (!res.ok) {
      const serverMsg = typeof data?.error === 'string' && data.error ? data.error : null;
      if (res.status === 400) {
        return { ok: false, resting: false, message: serverMsg || 'Could not use that photo. Please type it in.' };
      }
      if (res.status === 403) {
        return { ok: false, resting: false, message: 'This preview cannot reach the reader. Please type it in.' };
      }
      if (res.status === 502) {
        return { ok: false, resting: false, message: serverMsg || UNREADABLE_MSG };
      }
      return { ok: false, resting: false, message: serverMsg || UNAVAILABLE_MSG };
    }

    if (!data || typeof data !== 'object') {
      return { ok: false, resting: false, message: UNREADABLE_MSG };
    }

    return {
      ok: true,
      fields: {
        store: typeof data.store === 'string' ? data.store : null,
        item: typeof data.item === 'string' ? data.item : null,
        purchaseDate: typeof data.purchaseDate === 'string' ? data.purchaseDate : null,
        purchaseDateRaw: typeof data.purchaseDateRaw === 'string' ? data.purchaseDateRaw : null,
        total: typeof data.total === 'number' && Number.isFinite(data.total) ? data.total : null,
      },
      telemetry: data.telemetry && typeof data.telemetry === 'object' ? data.telemetry : null,
    };
  } catch (err) {
    if (signal?.aborted) {
      return { ok: false, resting: false, aborted: true, message: '' };
    }
    if (timedOut || err?.name === 'AbortError') {
      return { ok: false, resting: false, message: TIMEOUT_MSG };
    }
    return { ok: false, resting: false, message: OFFLINE_MSG };
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
  }
}

const POLICY_TIMEOUT_MS = 25_000;
const POLICY_UNAVAILABLE = 'Policy lookup is unavailable right now. Enter the deadline by hand.';

export async function findPolicy({ store, purchaseDate, signal } = {}) {
  const cleanStore = typeof store === 'string' ? store.trim() : '';
  if (!cleanStore || cleanStore.length > 80) {
    return { ok: false, resting: false, message: 'Add a store name first to look up its policy.' };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { ok: false, resting: false, message: OFFLINE_MSG };
  }

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, POLICY_TIMEOUT_MS);
  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const payload = { store: cleanStore };
  if (typeof purchaseDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(purchaseDate)) {
    payload.purchaseDate = purchaseDate;
  }

  try {
    const res = await fetch('/api/find-policy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }

    if (res.status === 429 || data?.resting) {
      return {
        ok: false,
        resting: true,
        message: typeof data?.error === 'string' && data.error ? data.error : RESTING_DEFAULT,
      };
    }

    if (!res.ok || !data || typeof data !== 'object') {
      const serverMsg = typeof data?.error === 'string' && data.error ? data.error : null;
      return { ok: false, resting: false, message: serverMsg || POLICY_UNAVAILABLE };
    }

    return { ok: true, policy: data };
  } catch (err) {
    if (signal?.aborted) {
      return { ok: false, resting: false, aborted: true, message: '' };
    }
    if (timedOut || err?.name === 'AbortError') {
      return { ok: false, resting: false, message: 'Policy lookup took too long. Enter the deadline by hand.' };
    }
    return { ok: false, resting: false, message: OFFLINE_MSG };
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
  }
}
