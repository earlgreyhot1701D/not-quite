// Job: Find a store's return policy via OpenAI web_search with code-owned citation, source label, and quote guards.

import { OpenAIError, openaiPolicySearch } from './_ai-clients.js';
import { checkOrigin } from './_origin.js';
import { checkRateLimit } from './_rate-limit.js';
import { classifySourceLabel, pickCitation } from './_source-label.js';
import { validatePolicyInput } from './_validate.js';
import { verifyQuote } from './_verify-quote.js';

const MAX_BODY_BYTES = 4096;
const MAX_QUOTE_CHARS = 300;
const MAX_END_DATE_DAYS = 400;
const DAY_MS = 86_400_000;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const MONTH_PATTERNS = [
  null,
  /\b(?:jan(?:uary)?|0?1[/-]\d{1,2})\b/i,
  /\b(?:feb(?:ruary)?|0?2[/-]\d{1,2})\b/i,
  /\b(?:mar(?:ch)?|0?3[/-]\d{1,2})\b/i,
  /\b(?:apr(?:il)?|0?4[/-]\d{1,2})\b/i,
  /\b(?:may|0?5[/-]\d{1,2})\b/i,
  /\b(?:jun(?:e)?|0?6[/-]\d{1,2})\b/i,
  /\b(?:jul(?:y)?|0?7[/-]\d{1,2})\b/i,
  /\b(?:aug(?:ust)?|0?8[/-]\d{1,2})\b/i,
  /\b(?:sep(?:t(?:ember)?)?|0?9[/-]\d{1,2})\b/i,
  /\b(?:oct(?:ober)?|10[/-]\d{1,2})\b/i,
  /\b(?:nov(?:ember)?|11[/-]\d{1,2})\b/i,
  /\b(?:dec(?:ember)?|12[/-]\d{1,2})\b/i,
];

function cleanIsoDate(val) {
  if (typeof val !== 'string' || !ISO_DATE_RE.test(val)) return null;
  const [y, m, d] = val.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  return val;
}

function cleanQuote(val) {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, MAX_QUOTE_CHARS);
}

function cleanDays(rawDays, quote) {
  if (typeof rawDays !== 'number' || !Number.isInteger(rawDays) || rawDays < 1 || rawDays > 365) {
    return null;
  }
  if (!quote) return null;
  const re = new RegExp(`\\b${rawDays}\\b`);
  return re.test(quote) ? rawDays : null;
}

function monthInQuote(isoDate, quote) {
  if (!isoDate || !quote) return false;
  const month = Number(isoDate.slice(5, 7));
  const pat = MONTH_PATTERNS[month];
  if (!pat) return false;
  return pat.test(quote) || quote.includes(`-${isoDate.slice(5, 7)}-`);
}

function cleanHolidayFields(data, purchaseDate) {
  // Note: windowStart/windowEnd cannot be verified against the page text by code,
  // only parsed as ISO dates with windowStart <= windowEnd; endDate is checked against holidayQuote.
  const endDate = cleanIsoDate(data?.endDate);
  const windowStart = cleanIsoDate(data?.windowStart);
  const windowEnd = cleanIsoDate(data?.windowEnd);
  const holidayQuote = cleanQuote(data?.holidayQuote);
  const refPurchase = cleanIsoDate(purchaseDate);

  if (!endDate || !refPurchase || !windowStart || !windowEnd || windowStart > windowEnd) {
    return { endDate: null, windowStart: null, windowEnd: null, holidayQuote: null };
  }

  const diffDays = Math.round(
    (Date.parse(`${endDate}T00:00:00Z`) - Date.parse(`${refPurchase}T00:00:00Z`)) / DAY_MS
  );
  if (diffDays <= 0 || diffDays > MAX_END_DATE_DAYS) {
    return { endDate: null, windowStart: null, windowEnd: null, holidayQuote: null };
  }

  if (!monthInQuote(endDate, holidayQuote)) {
    return { endDate: null, windowStart: null, windowEnd: null, holidayQuote: null };
  }

  return { endDate, windowStart, windowEnd, holidayQuote };
}

export async function sanitizePolicyResult(
  { store, purchaseDate = null, data, citations },
  { verifyQuoteFn = verifyQuote } = {}
) {
  const sourceUrl = pickCitation(citations);
  const quote = cleanQuote(data?.quote);

  // No citation from API annotations -> always notFound.
  if (!sourceUrl) {
    return {
      kind: 'notFound',
      days: null,
      endDate: null,
      windowStart: null,
      windowEnd: null,
      quote: null,
      quoteChecked: false,
      holidayQuote: null,
      holidayQuoteChecked: false,
      sourceUrl: null,
      sourceLabel: 'notFound',
    };
  }

  const days = cleanDays(data?.days, quote);
  const { endDate, windowStart, windowEnd, holidayQuote } = cleanHolidayFields(data, purchaseDate);

  let kind = 'notFound';
  if (endDate !== null && days === null) {
    kind = 'endDate';
  } else if (days !== null) {
    kind = 'days';
  } else if (endDate !== null) {
    kind = 'endDate';
  }

  const [quoteChecked, holidayQuoteChecked] = await Promise.all([
    quote ? verifyQuoteFn(sourceUrl, quote) : Promise.resolve(false),
    holidayQuote ? verifyQuoteFn(sourceUrl, holidayQuote) : Promise.resolve(false),
  ]);

  const sourceLabel = classifySourceLabel({
    store,
    sourceUrl,
    quoteChecked: Boolean(quoteChecked || holidayQuoteChecked),
  });

  return {
    kind,
    days,
    endDate,
    windowStart,
    windowEnd,
    quote,
    quoteChecked,
    holidayQuote,
    holidayQuoteChecked,
    sourceUrl,
    sourceLabel,
  };
}

function methodNotAllowed() {
  return Response.json(
    { error: 'Method not allowed.' },
    { status: 405, headers: { Allow: 'POST' } }
  );
}

export function GET() { return methodNotAllowed(); }
export function PUT() { return methodNotAllowed(); }
export function DELETE() { return methodNotAllowed(); }
export function PATCH() { return methodNotAllowed(); }

export async function POST(request) {
  const originCheck = checkOrigin(request);
  if (!originCheck.ok) {
    return Response.json({ error: originCheck.error }, { status: 403 });
  }

  let rawBody;
  try {
    rawBody = await request.text();
  } catch {
    return Response.json({ error: 'Could not read request body.' }, { status: 400 });
  }

  if (Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
    return Response.json({ error: 'Request payload is too large.' }, { status: 400 });
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const check = validatePolicyInput(body);
  if (!check.ok) {
    return Response.json({ error: check.error }, { status: 400 });
  }

  const rate = await checkRateLimit(request, { prefix: 'nqp' });
  if (!rate.allowed) {
    return Response.json(
      { error: 'Not Quite is resting. You can still add this one by hand.', resting: true },
      { status: 429 }
    );
  }

  let searchResult;
  try {
    searchResult = await openaiPolicySearch({ store: check.store, signal: request.signal });
  } catch (err) {
    if (err instanceof OpenAIError) {
      return Response.json({ error: err.message }, { status: err.status });
    }
    console.error('find-policy unexpected error');
    return Response.json(
      { error: 'Policy lookup is unavailable right now. Please enter your deadline by hand.' },
      { status: 503 }
    );
  }

  if (!searchResult.data) {
    console.error('find-policy invalid model JSON');
    return Response.json(
      { error: 'Could not read a return policy for that store. Please enter your deadline by hand.' },
      { status: 502 }
    );
  }

  const policy = await sanitizePolicyResult({
    store: check.store,
    purchaseDate: typeof body.purchaseDate === 'string' ? body.purchaseDate : null,
    data: searchResult.data,
    citations: searchResult.citations,
  });

  return Response.json(policy, { status: 200 });
}
