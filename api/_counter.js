// Job: Read and increment shared rate-limit counters via Upstash Redis REST API, failing closed.

const TIMEOUT_MS = 4000;

export async function incr(key, ttlSeconds) {
  const rawUrl = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();

  if (!rawUrl || !token) {
    return { ok: false, count: null };
  }

  const baseUrl = rawUrl.replace(/\/+$/, '');
  try {
    const res = await fetch(`${baseUrl}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', key],
        ['EXPIRE', key, ttlSeconds, 'NX'],
      ]),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!res.ok) {
      console.error(`counter store HTTP ${res.status}`);
      return { ok: false, count: null };
    }

    const data = await res.json();
    const count = Number(data?.[0]?.result);
    if (!Number.isFinite(count)) {
      console.error('counter store invalid result');
      return { ok: false, count: null };
    }

    return { ok: true, count };
  } catch (err) {
    const code = err?.name === 'TimeoutError' || err?.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR';
    console.error(`counter store failed: ${code}`);
    return { ok: false, count: null };
  }
}
