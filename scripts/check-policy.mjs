// Job: Verify Blocks 10+11 policy lookup guards (source labels, quote check, SSRF, days, bad JSON, https links).

import assert from 'node:assert/strict';
import { parsePolicyJsonBlock } from '../api/_ai-clients.js';
import { classifySourceLabel, pickCitation, stripUrlParams } from '../api/_source-label.js';
import { validatePolicyInput } from '../api/_validate.js';
import { isBlockedIp, isSafeHttpsUrl, verifyQuote } from '../api/_verify-quote.js';
import { GET, POST, sanitizePolicyResult } from '../api/find-policy.js';

const publicDns = async () => [{ address: '93.184.216.34', family: 4 }];
const privateDns = async () => [{ address: '10.0.0.5', family: 4 }];
const loopbackV6Dns = async () => [{ address: '::1', family: 6 }];

const checks = [
  [
    'source label: exact own domain -> store',
    () => {
      assert.equal(
        classifySourceLabel({ store: 'Target', sourceUrl: 'https://www.target.com/help/returns', quoteChecked: false }),
        'store'
      );
      assert.equal(
        classifySourceLabel({ store: 'Best Buy', sourceUrl: 'https://www.bestbuy.com/returns', quoteChecked: false }),
        'store'
      );
    },
  ],
  [
    'source label: third-party keyword domain -> thirdParty',
    () => {
      assert.equal(
        classifySourceLabel({ store: 'Target', sourceUrl: 'https://returnpolicyguide.com/target', quoteChecked: true }),
        'thirdParty'
      );
      assert.equal(
        classifySourceLabel({ store: 'Target', sourceUrl: 'https://targetcoupons.com/returns', quoteChecked: true }),
        'thirdParty'
      );
    },
  ],
  [
    'source label: lookalike domain (startsWith) -> thirdParty unless quoteChecked is true',
    () => {
      assert.equal(
        classifySourceLabel({ store: 'Parachute', sourceUrl: 'https://www.parachutehomeus.com/faq/', quoteChecked: false }),
        'thirdParty'
      );
      assert.equal(
        classifySourceLabel({ store: 'Parachute', sourceUrl: 'https://www.parachutehome.com/pages/returns', quoteChecked: true }),
        'store'
      );
    },
  ],
  [
    'source label: no citation -> notFound',
    () => {
      assert.equal(classifySourceLabel({ store: 'Target', sourceUrl: null, quoteChecked: false }), 'notFound');
    },
  ],
  [
    'pickCitation: strips query/hash and prefers return/policy/holiday/faq path',
    () => {
      assert.equal(
        stripUrlParams('https://www.zappos.com/c/shipping-and-returns?utm_source=openai#top'),
        'https://www.zappos.com/c/shipping-and-returns'
      );
      assert.equal(
        pickCitation([
          { url: 'https://www.allbirds.com/pages/about?utm=1' },
          { url: 'https://www.allbirds.com/pages/returns?msockid=123#section' },
        ]),
        'https://www.allbirds.com/pages/returns'
      );
      assert.equal(pickCitation([{ url: 'javascript:alert(1)' }]), null);
    },
  ],
  [
    'SSRF guard: 127.0.0.1, 169.254.169.254, private DNS, and http: are refused without fetching',
    async () => {
      let fetched = 0;
      const spyFetch = async () => {
        fetched += 1;
        return new Response('ok', { status: 200 });
      };
      assert.equal(isBlockedIp('127.0.0.1'), true);
      assert.equal(isBlockedIp('169.254.169.254'), true);
      assert.equal(isBlockedIp('::ffff:127.0.0.1'), true);
      assert.equal(await verifyQuote('http://127.0.0.1/admin', '30 days', { fetchFn: spyFetch }), false);
      assert.equal(await verifyQuote('https://127.0.0.1/admin', '30 days', { fetchFn: spyFetch }), false);
      assert.equal(await verifyQuote('https://169.254.169.254/latest/meta-data/', '30 days', { fetchFn: spyFetch }), false);
      assert.equal(await isSafeHttpsUrl('https://internal.example/', privateDns), false);
      assert.equal(await isSafeHttpsUrl('https://v6.example/', loopbackV6Dns), false);
      assert.equal(fetched, 0, 'SSRF-blocked URLs must never invoke fetch');
    },
  ],
  [
    'verifyQuote: real quote matches ignoring case/spacing/punctuation; fake quote -> false',
    async () => {
      const mockFetch = async (url) => {
        if (String(url).endsWith('/robots.txt')) return new Response('', { status: 404 });
        return new Response('<html><body><p>Merchandise must be returned within 60 days, in new condition!</p></body></html>', { status: 200 });
      };
      assert.equal(
        await verifyQuote('https://www.zappos.com/c/returns', 'Merchandise must be returned within 60 days in new condition.', {
          fetchFn: mockFetch,
          dnsLookupFn: publicDns,
        }),
        true
      );
      assert.equal(
        await verifyQuote('https://www.zappos.com/c/returns', 'Returns are accepted for 99 days no questions asked.', {
          fetchFn: mockFetch,
          dnsLookupFn: publicDns,
        }),
        false
      );
    },
  ],
  [
    'verifyQuote: robots.txt Disallow returns false without fetching policy page',
    async () => {
      let pageFetched = false;
      const mockFetch = async (url) => {
        if (String(url).endsWith('/robots.txt')) {
          return new Response('User-agent: *\nDisallow: /returns\n', { status: 200 });
        }
        pageFetched = true;
        return new Response('60 days', { status: 200 });
      };
      assert.equal(
        await verifyQuote('https://example.com/returns/policy', '60 days', {
          fetchFn: mockFetch,
          dnsLookupFn: publicDns,
        }),
        false
      );
      assert.equal(pageFetched, false);
    },
  ],
  [
    'days guard: 0, 900, and number absent from quote are dropped',
    async () => {
      const noFetch = async () => true;
      const d0 = await sanitizePolicyResult(
        { store: 'Target', data: { kind: 'days', days: 0, quote: 'Return within 0 days.' }, citations: [{ url: 'https://www.target.com/returns' }] },
        { verifyQuoteFn: noFetch }
      );
      assert.equal(d0.days, null);
      const d900 = await sanitizePolicyResult(
        { store: 'Target', data: { kind: 'days', days: 900, quote: 'Return within 900 days.' }, citations: [{ url: 'https://www.target.com/returns' }] },
        { verifyQuoteFn: noFetch }
      );
      assert.equal(d900.days, null);
      const mismatch = await sanitizePolicyResult(
        { store: 'Target', data: { kind: 'days', days: 90, quote: 'Items must be in new condition.' }, citations: [{ url: 'https://www.target.com/returns' }] },
        { verifyQuoteFn: noFetch }
      );
      assert.equal(mismatch.days, null);
      const good = await sanitizePolicyResult(
        { store: 'Target', data: { kind: 'days', days: 90, quote: 'Return within 90 days for a refund.' }, citations: [{ url: 'https://www.target.com/returns' }] },
        { verifyQuoteFn: noFetch }
      );
      assert.equal(good.days, 90);
      assert.equal(good.sourceLabel, 'store');
    },
  ],
  [
    'no-time-limit policy (Nordstrom) keeps quote with kind notFound and days null',
    async () => {
      const out = await sanitizePolicyResult(
        {
          store: 'Nordstrom',
          data: { kind: 'notFound', days: null, endDate: null, windowStart: null, windowEnd: null, quote: 'There are no time limits for returns or exchanges.' },
          citations: [{ url: 'https://www.nordstrom.com/browse/services/return-policy' }],
        },
        { verifyQuoteFn: async () => false }
      );
      assert.equal(out.kind, 'notFound');
      assert.equal(out.days, null);
      assert.equal(out.quote, 'There are no time limits for returns or exchanges.');
    },
  ],
  [
    'bad JSON block returns null cleanly',
    () => {
      assert.equal(parsePolicyJsonBlock('No json block here'), null);
      assert.equal(parsePolicyJsonBlock('```json\n{bad json\n```'), null);
      assert.deepEqual(parsePolicyJsonBlock('Summary.\n```json\n{"kind":"days","days":30}\n```'), { kind: 'days', days: 30 });
    },
  ],
  [
    'endpoint guards: 405 non-POST, 403 wrong origin, 400 bad input, validatePolicyInput trims store',
    async () => {
      assert.equal(GET().status, 405);
      process.env.ALLOWED_ORIGIN = 'https://not-quite.vercel.app';
      const r403 = await POST(
        new Request('http://localhost/api/find-policy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', origin: 'https://evil.com' },
          body: JSON.stringify({ store: 'Target' }),
        })
      );
      assert.equal(r403.status, 403);
      const r400 = await POST(
        new Request('http://localhost/api/find-policy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', origin: 'https://not-quite.vercel.app' },
          body: JSON.stringify({ store: 'x'.repeat(81) }),
        })
      );
      assert.equal(r400.status, 400);
      assert.deepEqual(validatePolicyInput({ store: '  Target  ', purchaseDate: '2026-12-13' }), {
        ok: true,
        error: null,
        store: 'Target',
      });
    },
  ],
  [
    'subdomain returns.target.com is labeled store (keyword checked against mainLabel only)',
    () => {
      assert.equal(
        classifySourceLabel({ store: 'Target', sourceUrl: 'https://returns.target.com/holiday', quoteChecked: false }),
        'store'
      );
    },
  ],
  [
    'holiday endDate guards: before purchase, >400 days, or month missing from holidayQuote are dropped; valid kept',
    async () => {
      const noFetch = async () => true;
      const baseCit = [{ url: 'https://www.clarks.com/en-us/customer-service/returns' }];

      const beforePurchase = await sanitizePolicyResult(
        {
          store: 'Clarks',
          purchaseDate: '2026-12-14',
          data: {
            kind: 'endDate',
            days: 45,
            quote: 'Standard return window is 45 days.',
            endDate: '2026-12-01',
            windowStart: '2026-11-01',
            windowEnd: '2026-12-24',
            holidayQuote: 'Holiday returns accepted through December 1, 2026.',
          },
          citations: baseCit,
        },
        { verifyQuoteFn: noFetch }
      );
      assert.equal(beforePurchase.endDate, null);
      assert.equal(beforePurchase.days, 45);

      const over400 = await sanitizePolicyResult(
        {
          store: 'Clarks',
          purchaseDate: '2026-12-14',
          data: {
            kind: 'endDate',
            days: 45,
            quote: 'Standard return window is 45 days.',
            endDate: '2028-02-01',
            windowStart: '2026-11-01',
            windowEnd: '2026-12-24',
            holidayQuote: 'Items can be returned until February 1, 2028.',
          },
          citations: baseCit,
        },
        { verifyQuoteFn: noFetch }
      );
      assert.equal(over400.endDate, null);

      const missingMonth = await sanitizePolicyResult(
        {
          store: 'Clarks',
          purchaseDate: '2026-12-14',
          data: {
            kind: 'endDate',
            days: 45,
            quote: 'Standard return window is 45 days.',
            endDate: '2027-01-31',
            windowStart: '2026-11-01',
            windowEnd: '2026-12-24',
            holidayQuote: 'Holiday purchases get extended returns.',
          },
          citations: baseCit,
        },
        { verifyQuoteFn: noFetch }
      );
      assert.equal(missingMonth.endDate, null);

      const validHoliday = await sanitizePolicyResult(
        {
          store: 'Clarks',
          purchaseDate: '2026-12-14',
          data: {
            kind: 'endDate',
            days: 45,
            quote: 'Standard return window is 45 days.',
            endDate: '2027-01-31',
            windowStart: '2026-11-01',
            windowEnd: '2026-12-24',
            holidayQuote: 'These items can be returned up to January 31st.',
          },
          citations: baseCit,
        },
        { verifyQuoteFn: noFetch }
      );
      assert.equal(validHoliday.endDate, '2027-01-31');
      assert.equal(validHoliday.days, 45);
      assert.equal(validHoliday.quoteChecked, true);
      assert.equal(validHoliday.holidayQuoteChecked, true);
    },
  ],
];

let failed = 0;
for (const [label, fn] of checks) {
  try {
    await fn();
    console.log(`PASS: ${label}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL: ${label}`);
    console.error(err.message);
  }
}

if (failed > 0) {
  console.error(`\n${failed} check(s) failed.`);
  process.exit(1);
}

console.log(`\nAll ${checks.length} policy checks passed.`);
