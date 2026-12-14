// Job: Decide the policy source label from API citation URLs using deterministic domain rules.

// Short list of common two-part public suffixes (no external PSL dependency).
// Limitation: uncommon multi-part ccTLDs outside this list fall back to the penultimate label.
const TWO_PART_SUFFIXES = new Set([
  'co.uk',
  'org.uk',
  'ac.uk',
  'com.au',
  'net.au',
  'org.au',
  'co.nz',
  'co.jp',
  'ne.jp',
  'com.br',
  'com.mx',
  'co.in',
  'com.ca',
  'co.za',
  'com.sg',
  'com.hk',
]);

const THIRD_PARTY_KEYWORDS = ['return', 'policy', 'coupon', 'deal', 'guide'];
const PREFERRED_PATH_RE = /(?:return|refund|holiday|policy|faq)/i;

export function stripUrlParams(rawUrl) {
  if (typeof rawUrl !== 'string') return null;
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== 'https:') return null;
    u.search = '';
    u.hash = '';
    return u.toString();
  } catch {
    return null;
  }
}

export function extractMainDomainLabel(hostname) {
  const host = String(hostname || '').toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
  const parts = host.split('.').filter(Boolean);
  if (parts.length < 2) return host;
  const lastTwo = `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
  if (parts.length >= 3 && TWO_PART_SUFFIXES.has(lastTwo)) {
    return parts[parts.length - 3];
  }
  return parts[parts.length - 2];
}

export function pickCitation(citations) {
  if (!Array.isArray(citations) || citations.length === 0) return null;
  const cleaned = [];
  const seen = new Set();
  for (const item of citations) {
    const raw = typeof item === 'string' ? item : item?.url;
    const cleanUrl = stripUrlParams(raw);
    if (!cleanUrl || seen.has(cleanUrl)) continue;
    seen.add(cleanUrl);
    cleaned.push(cleanUrl);
  }
  if (cleaned.length === 0) return null;

  for (const url of cleaned) {
    try {
      if (PREFERRED_PATH_RE.test(new URL(url).pathname)) return url;
    } catch {
      // skip
    }
  }
  return cleaned[0];
}

export function classifySourceLabel({ store, sourceUrl, quoteChecked = false }) {
  const cleanUrl = stripUrlParams(sourceUrl);
  if (!cleanUrl) return 'notFound';

  let host;
  try {
    host = new URL(cleanUrl).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return 'notFound';
  }

  const mainLabel = extractMainDomainLabel(host);
  if (THIRD_PARTY_KEYWORDS.some((kw) => mainLabel.includes(kw))) {
    return 'thirdParty';
  }

  const strippedStore = String(store || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!strippedStore) return 'thirdParty';

  if (mainLabel === strippedStore) {
    return 'store';
  }
  if (mainLabel.startsWith(strippedStore)) {
    return quoteChecked ? 'store' : 'thirdParty';
  }
  return 'thirdParty';
}
