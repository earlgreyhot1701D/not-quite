// Job: End-to-end UI smoke test and WCAG 2.2 AA accessibility check against a local static server with mocked APIs.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from '@playwright/test';

const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core/axe.min.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(full);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(full).pipe(res);
});

let failed = 0;
let passed = 0;

function check(name, ok, detail = '') {
  if (ok) {
    passed++;
    console.log(`PASS: ${name}${detail ? ' (' + detail + ')' : ''}`);
  } else {
    failed++;
    console.log(`FAIL: ${name}${detail ? ' (' + detail + ')' : ''}`);
  }
}

async function runAxe(page, screenName) {
  const hasAxe = await page.evaluate(() => Boolean(window.axe));
  if (!hasAxe) await page.addScriptTag({ path: axePath });
  const results = await page.evaluate(async () => {
    return window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'] },
    });
  });
  const detail = results.violations
    .map(v => `${v.id}: ${v.help} [${v.nodes.map(n => n.target.join(' ')).join(', ')}]`)
    .join('; ');
  check(`axe-core (${screenName}) has zero WCAG 2.2 AA violations`, results.violations.length === 0, detail);
}

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/`;

let browser;
try {
  browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push('console: ' + msg.text()); });
  page.on('pageerror', err => consoleErrors.push('pageerror: ' + err.message));

  await page.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith(baseUrl)) {
      if (url.includes('/api/read-receipt')) {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            store: 'Zappos',
            item: 'Nike shoes',
            purchaseDate: '2026-12-10',
            purchaseDateRaw: '12/10/2026',
            total: 44.96,
            telemetry: { model: 'mock-model', ms: 420, tokensPerSec: 80 },
          }),
        });
      }
      if (url.includes('/api/find-policy')) {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            kind: 'days',
            days: 60,
            endDate: null,
            windowStart: null,
            windowEnd: null,
            quote: 'You have 60 days from purchase to return eligible items.',
            quoteChecked: true,
            holidayQuote: null,
            holidayQuoteChecked: false,
            sourceUrl: 'https://www.zappos.com/returns',
            sourceLabel: 'store',
          }),
        });
      }
      return route.continue();
    }
    if (url.startsWith('https://app.merryshipmas.com/')) {
      return route.fulfill({ status: 200, contentType: 'text/javascript', body: '' });
    }
    return route.abort('blockedbyclient');
  });

  // 1. First visit: "Add your own receipt" is primary, exactly 1 h1 after load, axe-core on home
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  const primaryBtnText = await page.locator('.hero button.primary').textContent();
  check('First visit shows "Add your own receipt" as primary button', primaryBtnText === 'Add your own receipt', primaryBtnText || '');
  const h1Count = await page.locator('h1').count();
  check('Exactly one h1 after load', h1Count === 1, `h1Count=${h1Count}`);
  const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href');
  const manifestRes = manifestHref ? await fetch(new URL(manifestHref, baseUrl)) : null;
  const manifestJson = manifestRes && manifestRes.ok ? await manifestRes.json() : null;
  const manifestCT = manifestRes ? manifestRes.headers.get('content-type') || '' : '';
  check(
    'Manifest link exists and manifest parses',
    manifestHref === '/manifest.webmanifest' &&
      manifestCT.includes('manifest+json') &&
      manifestJson?.name === 'Not Quite.' &&
      manifestJson?.display === 'standalone',
    `href=${manifestHref}, ct=${manifestCT}`
  );
  await runAxe(page, 'home');

  // 2. Add screen: axe-core + "⌂ Home" returns home
  await page.click('.hero button.primary');
  await page.waitForSelector('button[data-action="paste"]');
  await runAxe(page, 'add');
  const addHomeCue = await page.locator('header button[data-go="home"] .home-cue').textContent();
  await page.click('header button[data-go="home"]');
  check('"⌂ Home" goes home from add', addHomeCue === '⌂ Home' && await page.locator('header a.about').isVisible());

  // 3. Paste screen: axe-core + empty paste error + "⌂ Home" returns home
  await page.click('.hero button.primary');
  await page.click('button[data-action="paste"]');
  await page.waitForSelector('#receipt');
  await runAxe(page, 'paste');
  await page.click('button[data-action="readtext"]');
  const emptyPasteMsg = await page.locator('#paste-err').textContent();
  check('Empty paste shows "Paste your receipt text first."', emptyPasteMsg === 'Paste your receipt text first.', emptyPasteMsg || '');
  const pasteHomeCue = await page.locator('header button[data-go="home"] .home-cue').textContent();
  await page.click('header button[data-go="home"]');
  check('"⌂ Home" goes home from paste', pasteHomeCue === '⌂ Home' && await page.locator('header a.about').isVisible());

  // 4. Paste "Zappos, Nike shoes, 12/10/2026, $44.96" -> Check -> mocked policy fills -> deadline = purchase + 60 -> axe-core
  await page.click('.hero button.primary');
  await page.click('button[data-action="paste"]');
  await page.fill('#receipt', 'Zappos, Nike shoes, 12/10/2026, $44.96');
  await page.click('button[data-action="readtext"]');
  await page.waitForSelector('.tag.policy.green');
  const deadlineVal = await page.locator('input[name="deadline"]').inputValue();
  check('Mocked 60-day policy sets deadline = purchase + 60 (2027-02-08)', deadlineVal === '2027-02-08', `deadline=${deadlineVal}`);
  await runAxe(page, 'check');

  // 5. Future purchase date is refused
  await page.fill('input[name="purchase"]', '2099-01-01');
  await page.click('#check button[type="submit"]');
  const stillOnCheck = await page.locator('#check').isVisible();
  const savedAfterFuture = await page.evaluate(() => JSON.parse(localStorage.getItem('not-quite-v2') || '[]').length);
  check('Future purchase date is refused', stillOnCheck && savedAfterFuture === 0, `stillOnCheck=${stillOnCheck}, saved=${savedAfterFuture}`);

  // Restore valid purchase date & deadline, then Save
  await page.fill('input[name="purchase"]', '2026-12-10');
  await page.fill('input[name="deadline"]', '2027-02-08');
  await page.click('#check button[type="submit"]');
  await page.waitForSelector('.savedhero');
  await runAxe(page, 'saved');

  // 6. Home shows card with "Add to calendar" and clicking downloads .ics with BEGIN:VCALENDAR
  await page.click('button[data-go="home"].link');
  await page.waitForSelector('article.tag');
  const calBtnCount = await page.locator('.card-cal').count();
  if (calBtnCount === 0) {
    check('Home card "Add to calendar" downloads .ics with BEGIN:VCALENDAR', false, 'no .card-cal button found on card');
  } else {
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.click('.card-cal'),
    ]);
    const icsPath = await download.path();
    const icsText = fs.readFileSync(icsPath, 'utf8');
    check('Home card "Add to calendar" downloads .ics with BEGIN:VCALENDAR', icsText.includes('BEGIN:VCALENDAR') && icsText.includes('SUMMARY:Return reminder: Nike shoes'));
  }

  // 7. localStorage never holds telemetry, quote, or sourceUrl
  const rawStorage = await page.evaluate(() => localStorage.getItem('not-quite-v2') || '[]');
  const hasLeakedKeys = /"(telemetry|quote|sourceUrl)"/.test(rawStorage);
  check('localStorage never holds telemetry, quote or sourceUrl', !hasLeakedKeys, hasLeakedKeys ? rawStorage : 'clean');

  // 8. "⌂ Home" goes home from check
  await page.click('button[data-action="new"]');
  await page.click('button[data-action="paste"]');
  await page.fill('#receipt', 'Zappos, Nike shoes, 12/10/2026, $44.96');
  await page.click('button[data-action="readtext"]');
  await page.waitForSelector('#check');
  const checkHomeCue = await page.locator('header button[data-go="home"] .home-cue').textContent();
  await page.click('header button[data-go="home"]');
  check('"⌂ Home" goes home from check', checkHomeCue === '⌂ Home' && await page.locator('header a.about').isVisible());

  // 9. Store name with HTML renders as text, not markup
  const htmlStore = '<b>Trap</b><img src=x>';
  await page.click('button[data-action="new"]');
  await page.click('button[data-action="paste"]');
  await page.fill('#receipt', `${htmlStore}, Mug, 12/10/2026, $12.00`);
  await page.click('button[data-action="readtext"]');
  await page.waitForSelector('#check');
  await page.fill('input[name="store"]', htmlStore);
  await page.fill('input[name="deadline"]', '2027-01-09');
  await page.click('#check button[type="submit"]');
  await page.waitForSelector('.savedhero');
  await page.click('header button[data-go="home"]');
  await page.waitForSelector('.store');
  const htmlCheck = await page.evaluate((expected) => {
    const stores = [...document.querySelectorAll('.store')];
    const match = stores.find(el => el.textContent === expected);
    return {
      foundText: Boolean(match),
      childElements: match ? match.querySelectorAll('*').length : -1,
    };
  }, htmlStore);
  check('Store name with HTML renders as literal text, not markup', htmlCheck.foundText && htmlCheck.childElements === 0, JSON.stringify(htmlCheck));

  // 10. CSV export: downloads header + Zappos + escaped =SUM(1), excludes example rows, read-only localStorage
  await page.evaluate(() => {
    const arr = JSON.parse(localStorage.getItem('not-quite-v2') || '[]');
    arr.push({ id: 'realformula', store: '=SUM(1)', item: 'Calc Test', purchase: '2026-12-10', total: '10.00', deadline: '2027-01-09', reminder: '3' });
    arr.push({ id: 'sample0', store: 'Harbor Goods', item: 'Example Throw', purchase: '2026-12-01', total: '25.00', deadline: '2026-12-31', reminder: '3' });
    localStorage.setItem('not-quite-v2', JSON.stringify(arr));
  });
  await page.reload({ waitUntil: 'networkidle' });
  const storageBeforeExport = await page.evaluate(() => localStorage.getItem('not-quite-v2'));
  await page.click('.management summary');
  const [csvDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.click('button[data-action="export-csv"]'),
  ]);
  const csvPath = await csvDownload.path();
  const csvText = fs.readFileSync(csvPath, 'utf8');
  const storageAfterExport = await page.evaluate(() => localStorage.getItem('not-quite-v2'));
  const csvLines = csvText.trimEnd().split('\r\n');
  check(
    'CSV export downloads header, Zappos row, escaped =SUM(1), excludes examples, leaves localStorage intact',
    /^not-quite-returns-\d{4}-\d{2}-\d{2}\.csv$/.test(csvDownload.suggestedFilename()) &&
      csvLines[0] === 'store,item,purchase_date,total,return_by,status,reminder_days' &&
      csvText.includes('Zappos,Nike shoes,2026-12-10,44.96,2027-02-08,,3') &&
      csvText.includes("'=SUM(1),Calc Test,2026-12-10,10.00,2027-01-09,,3") &&
      !csvText.includes('Example Throw') &&
      storageBeforeExport === storageAfterExport,
    `file=${csvDownload.suggestedFilename()}, rows=${csvLines.length - 1}`
  );

  // 11. Zero console or page errors
  check('Zero console or page errors', consoleErrors.length === 0, consoleErrors.join('; '));
} finally {
  if (browser) await browser.close();
  server.close();
}

console.log(`\nSmoke UI summary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
