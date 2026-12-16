// Job: Verify cleanStoreName ALL-CAPS rules and buildCsv quoting, formula-injection guard, and sample exclusion.

import assert from 'node:assert/strict';
import { cleanStoreName } from '../lib/clean-store.js';
import { buildCsv } from '../lib/export-csv.js';

let passed = 0;
function test(name, fn) {
  try {
    fn();
    console.log(`PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`FAIL: ${name}\n  ${err.message}`);
    process.exitCode = 1;
  }
}

test('ZAPPOS -> Zappos and TARGET -> Target', () => {
  assert.equal(cleanStoreName('ZAPPOS'), 'Zappos');
  assert.equal(cleanStoreName('TARGET'), 'Target');
});

test('NORDSTROM RACK -> Nordstrom Rack (4+ letter words title-cased when >=1 word has 5+ letters)', () => {
  assert.equal(cleanStoreName('NORDSTROM RACK'), 'Nordstrom Rack');
});

test('CVS PHARMACY -> CVS Pharmacy (<=3 letter words stay uppercase)', () => {
  assert.equal(cleanStoreName('CVS PHARMACY'), 'CVS Pharmacy');
});

test('short ALL-CAPS names stay unchanged (IKEA, REI, H&M, TJ MAXX)', () => {
  assert.equal(cleanStoreName('IKEA'), 'IKEA');
  assert.equal(cleanStoreName('REI'), 'REI');
  assert.equal(cleanStoreName('H&M'), 'H&M');
  assert.equal(cleanStoreName('TJ MAXX'), 'TJ MAXX');
});

test('mixed-case and empty/null inputs stay unchanged', () => {
  assert.equal(cleanStoreName('Harbor Goods'), 'Harbor Goods');
  assert.equal(cleanStoreName('eBay'), 'eBay');
  assert.equal(cleanStoreName('iPhone Store'), 'iPhone Store');
  assert.equal(cleanStoreName(''), '');
  assert.equal(cleanStoreName(null), null);
});

test('buildCsv outputs header, excludes sample* records, and quotes commas/quotes', () => {
  const csv = buildCsv([
    { id: 'sample0', store: 'Harbor Goods', item: 'Knit throw', purchase: '2026-12-01', total: '20.00', deadline: '2026-12-31', reminder: '3' },
    { id: 'real1', store: 'Smith, "Co"', item: 'Wool Scarf', purchase: '2026-12-10', total: '44.96', deadline: '2027-02-08', status: '', reminder: '3' },
  ]);
  const lines = csv.trimEnd().split('\r\n');
  assert.equal(lines.length, 2);
  assert.equal(lines[0], 'store,item,purchase_date,total,return_by,status,reminder_days');
  assert.equal(lines[1], '"Smith, ""Co""",Wool Scarf,2026-12-10,44.96,2027-02-08,,3');
});

test('buildCsv prefixes formula-injection triggers (= + - @ tab) with single quote', () => {
  const csv = buildCsv([
    { id: 'r1', store: '=SUM(1)', item: '+CMD', purchase: '2026-12-10', total: '-5', deadline: '2027-01-09', status: '@evil', reminder: '\t3' },
  ]);
  const lines = csv.trimEnd().split('\r\n');
  assert.equal(lines[1], "'=SUM(1),'+CMD,2026-12-10,'-5,2027-01-09,'@evil,'\t3");
});

if (!process.exitCode) {
  console.log(`\nAll ${passed} clean-store and CSV checks passed.`);
}
