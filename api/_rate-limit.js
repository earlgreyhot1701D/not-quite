// Job: Enforce per-visitor hourly (10) and global daily (150) rate limits without storing raw IPs.

import { createHash } from 'node:crypto';
import { incr as defaultIncr } from './_counter.js';

const VISITOR_HOURLY_LIMIT = 10;
const VISITOR_TTL_SECONDS = 3600;
const DEFAULT_GLOBAL_DAILY_LIMIT = 150;
const GLOBAL_TTL_SECONDS = 86_400;

function getClientIp(request) {
  // Vercel sets x-forwarded-for with the client IP as the first comma-separated value.
  // If absent, fall back to one shared "unknown" bucket that is still rate-limited.
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0].trim();
    if (first) return first;
  }
  return 'unknown';
}

function getGlobalDailyLimit() {
  const raw = process.env.RATE_GLOBAL_DAILY_LIMIT;
  if (raw !== undefined && raw !== '') {
    const n = Number(raw);
    if (Number.isInteger(n) && n >= 1) return n;
  }
  return DEFAULT_GLOBAL_DAILY_LIMIT;
}

export async function checkRateLimit(
  request,
  { incrFn = defaultIncr, now = new Date(), prefix = 'nq' } = {}
) {
  const salt = process.env.RATE_SALT?.trim();
  if (!salt) {
    return { allowed: false, resting: true };
  }

  const utcDate = now.toISOString().slice(0, 10);
  const utcHour = now.toISOString().slice(0, 13);
  const ip = getClientIp(request);
  const visitorHash = createHash('sha256')
    .update(`${ip}|${salt}|${utcDate}`)
    .digest('hex')
    .slice(0, 32);

  // Check visitor limit first; only increment global counter if visitor is allowed
  // so one visitor cannot burn the global daily cap.
  const visitorRes = await incrFn(`${prefix}:v:${visitorHash}:${utcHour}`, VISITOR_TTL_SECONDS);
  if (!visitorRes.ok || visitorRes.count > VISITOR_HOURLY_LIMIT) {
    return { allowed: false, resting: true };
  }

  const globalLimit = getGlobalDailyLimit();
  const globalRes = await incrFn(`${prefix}:g:${utcDate}`, GLOBAL_TTL_SECONDS);
  if (!globalRes.ok || globalRes.count > globalLimit) {
    return { allowed: false, resting: true };
  }

  return { allowed: true, resting: false };
}
