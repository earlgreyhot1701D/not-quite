// Job: Find a store's return policy via OpenAI web_search with code-owned citation, source label, and quote guards.

import { OpenAIError, openaiPolicySearch } from './_ai-clients.js';
import { checkOrigin } from './_origin.js';
import { checkRateLimit } from './_rate-limit.js';
import { classifySourceLabel, pickCitation } from './_source-label.js';
import { validatePolicyInput } from './_validate.js';
import { verifyQuote } from './_verify-quote.js';

const MAX_BODY_BYTES = 4096;
const MAX_QUOTE_CHARS = 300;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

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

export async function sanitizePolicyResult(
  { store, data, citations },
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
      sourceUrl: null,
      sourceLabel: 'notFound',
    };
  }

  const days = cleanDays(data?.days, quote);
  const endDate = cleanIsoDate(data?.endDate);
  const windowStart = cleanIsoDate(data?.windowStart);
  const windowEnd = cleanIsoDate(data?.windowEnd);

  const rawKind = data?.kind;
  let kind = 'notFound';
  if (rawKind === 'days' && days !== null) {
    kind = 'days';
  } else if (rawKind === 'endDate' && endDate !== null) {
    kind = 'endDate';
  } else if (days !== null) {
    kind = 'days';
  }

  const quoteChecked = quote ? await verifyQuoteFn(sourceUrl, quote) : false;
  const sourceLabel = classifySourceLabel({ store, sourceUrl, quoteChecked });

  return {
    kind,
    days,
    endDate,
    windowStart,
    windowEnd,
    quote,
    quoteChecked,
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
    data: searchResult.data,
    citations: searchResult.citations,
  });

  return Response.json(policy, { status: 200 });
}
