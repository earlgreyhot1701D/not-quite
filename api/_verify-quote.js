// Job: Verify a policy quote appears on the cited https page with SSRF, redirect, robots.txt, size, and timeout guards.

import { lookup as defaultDnsLookup } from 'node:dns/promises';
import net from 'node:net';

const USER_AGENT = 'NotQuitePolicyCheck/0.1 (+https://not-quite.vercel.app)';
const TOTAL_TIMEOUT_MS = 3000;
const ROBOTS_TIMEOUT_MS = 1000;
const MAX_REDIRECTS = 2;
const MAX_BYTES = 2 * 1024 * 1024;

export function isBlockedIp(ip) {
  if (typeof ip !== 'string') return true;
  const trimmed = ip.trim().toLowerCase();
  if (!trimmed) return true;

  // Handle IPv4-mapped IPv6 addresses like ::ffff:127.0.0.1
  if (trimmed.startsWith('::ffff:')) {
    const mapped = trimmed.slice(7);
    if (net.isIPv4(mapped)) return isBlockedIp(mapped);
  }

  if (net.isIPv4(trimmed)) {
    const [a, b] = trimmed.split('.').map(Number);
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a >= 224) return true; // multicast / reserved
    return false;
  }

  if (net.isIPv6(trimmed)) {
    if (trimmed === '::' || trimmed === '::1') return true;
    const firstHextet = Number.parseInt(trimmed.split(':')[0] || '0', 16);
    if ((firstHextet & 0xfe00) === 0xfc00) return true; // fc00::/7 ULA
    if ((firstHextet & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
    if ((firstHextet & 0xff00) === 0xff00) return true; // ff00::/8 multicast
    return false;
  }

  return true;
}

export async function isSafeHttpsUrl(rawUrl, dnsLookupFn = defaultDnsLookup) {
  let u;
  try {
    u = new URL(rawUrl);
  } catch {
    return false;
  }
  if (u.protocol !== 'https:') return false;
  const host = u.hostname.toLowerCase();
  if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
    return false;
  }
  if (net.isIP(host)) {
    return !isBlockedIp(host);
  }
  try {
    const records = await dnsLookupFn(host, { all: true });
    if (!Array.isArray(records) || records.length === 0) return false;
    return records.every((rec) => rec?.address && !isBlockedIp(rec.address));
  } catch {
    return false;
  }
}

export function normalizeForQuote(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&apos;|['’`]/g, '')
    .replace(/&quot;|["“”]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function stripHtmlTags(html) {
  return String(html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
}

function isDisallowedByRobots(robotsTxt, pathname) {
  const lines = String(robotsTxt || '').split(/\r?\n/);
  let applies = false;
  for (const raw of lines) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const uaMatch = line.match(/^user-agent\s*:\s*(.+)$/i);
    if (uaMatch) {
      const agent = uaMatch[1].trim().toLowerCase();
      applies = agent === '*' || agent.includes('notquitepolicycheck');
      continue;
    }
    if (!applies) continue;
    const disMatch = line.match(/^disallow\s*:\s*(.*)$/i);
    if (disMatch) {
      const rule = disMatch[1].trim();
      if (rule && pathname.startsWith(rule)) return true;
    }
  }
  return false;
}

async function readTextCapped(res, maxBytes) {
  if (!res.body || typeof res.body.getReader !== 'function') {
    const txt = await res.text();
    if (Buffer.byteLength(txt, 'utf8') > maxBytes) return null;
    return txt;
  }
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } catch {
    return null;
  }
  return Buffer.concat(chunks.map((c) => Buffer.from(c))).toString('utf8');
}

async function checkRobotsAllows(urlObj, fetchFn, deadlineMs) {
  const remaining = Math.min(ROBOTS_TIMEOUT_MS, deadlineMs - Date.now());
  if (remaining <= 50) return false;
  try {
    const res = await fetchFn(`${urlObj.origin}/robots.txt`, {
      method: 'GET',
      headers: { 'User-Agent': USER_AGENT },
      redirect: 'manual',
      credentials: 'omit',
      signal: AbortSignal.timeout(remaining),
    });
    if (res.status === 404) return true;
    if (!res.ok) return true;
    const txt = await readTextCapped(res, 128 * 1024);
    if (txt === null) return true;
    return !isDisallowedByRobots(txt, urlObj.pathname || '/');
  } catch {
    return true;
  }
}

export async function verifyQuote(url, quote, { fetchFn = fetch, dnsLookupFn = defaultDnsLookup } = {}) {
  const normQuote = normalizeForQuote(quote);
  if (!url || !normQuote) return false;

  const deadlineMs = Date.now() + TOTAL_TIMEOUT_MS;
  let currentUrl = url;

  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      if (!(await isSafeHttpsUrl(currentUrl, dnsLookupFn))) return false;
      const u = new URL(currentUrl);

      if (hop === 0) {
        const allowed = await checkRobotsAllows(u, fetchFn, deadlineMs);
        if (!allowed) return false;
      }

      const remaining = deadlineMs - Date.now();
      if (remaining <= 50) return false;

      const res = await fetchFn(currentUrl, {
        method: 'GET',
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9',
        },
        redirect: 'manual',
        credentials: 'omit',
        signal: AbortSignal.timeout(remaining),
      });

      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers?.get?.('location');
        if (!loc || hop === MAX_REDIRECTS) return false;
        currentUrl = new URL(loc, currentUrl).toString();
        continue;
      }

      if (!res.ok) return false;
      const html = await readTextCapped(res, MAX_BYTES);
      if (html === null) return false;
      const normPage = normalizeForQuote(stripHtmlTags(html));
      return normPage.includes(normQuote);
    }
    return false;
  } catch {
    return false;
  }
}
