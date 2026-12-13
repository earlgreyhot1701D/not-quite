// Job: Allow requests only from ALLOWED_ORIGIN or this project's own Vercel preview URLs.

const PREVIEW_ORIGIN_RE = /^https:\/\/not-quite-[a-z0-9-]+-earlgreyhot1701ds-projects\.vercel\.app$/;

export function checkOrigin(request) {
  const rawOrigin = request.headers.get('origin');
  if (!rawOrigin) {
    return { ok: false, error: 'Origin not allowed.' };
  }

  const origin = rawOrigin.trim().replace(/\/+$/, '');
  const allowed = (process.env.ALLOWED_ORIGIN || '').trim().replace(/\/+$/, '');

  if ((allowed && origin === allowed) || PREVIEW_ORIGIN_RE.test(origin)) {
    return { ok: true, error: null };
  }

  return { ok: false, error: 'Origin not allowed.' };
}
