// Job: Verifies contract/receipt.js against both fixtures and bad-input edge cases.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RECEIPT_FIELDS, validateReadResult } from '../contract/receipt.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const TODAY = '2026-12-12';

function loadFixture(name) {
  return JSON.parse(fs.readFileSync(path.join(root, 'fixtures', name), 'utf8'));
}

const checks = [
  [
    'RECEIPT_FIELDS lists the 5 AI fields',
    () => {
      assert.deepEqual([...RECEIPT_FIELDS], [
        'store',
        'item',
        'purchaseDate',
        'purchaseDateRaw',
        'total',
      ]);
    },
  ],
  [
    'fixture: receipt-normal.json passes unchanged',
    () => {
      const normal = loadFixture('receipt-normal.json');
      assert.deepEqual(validateReadResult(normal, TODAY), normal);
    },
  ],
  [
    'fixture: receipt-ugly.json keeps purchaseDate null, raw date, total null',
    () => {
      const ugly = loadFixture('receipt-ugly.json');
      assert.deepEqual(validateReadResult(ugly, TODAY), {
        store: 'Harbor Goods',
        item: 'Knit throw',
        purchaseDate: null,
        purchaseDateRaw: '12/09',
        total: null,
      });
    },
  ],
  [
    'bad input: future date becomes null',
    () => {
      const out = validateReadResult(
        { store: 'Lumen & Co', item: 'Lamp', purchaseDate: '2026-12-13', purchaseDateRaw: '12/13/2026', total: 20 },
        TODAY
      );
      assert.equal(out.purchaseDate, null);
    },
  ],
  [
    'bad input: 3-year-old date becomes null',
    () => {
      const out = validateReadResult(
        { store: 'Lumen & Co', item: 'Lamp', purchaseDate: '2023-12-11', purchaseDateRaw: '12/11/2023', total: 20 },
        TODAY
      );
      assert.equal(out.purchaseDate, null);
    },
  ],
  [
    'bad input: non-number total "abc" becomes null',
    () => {
      const out = validateReadResult(
        { store: 'Lumen & Co', item: 'Lamp', purchaseDate: '2026-12-09', purchaseDateRaw: '12/09/2026', total: 'abc' },
        TODAY
      );
      assert.equal(out.total, null);
    },
  ],
  [
    'bad input: extra key cardNumber is dropped',
    () => {
      const out = validateReadResult(
        {
          store: 'Lumen & Co',
          item: 'Lamp',
          purchaseDate: '2026-12-09',
          purchaseDateRaw: '12/09/2026',
          total: 48,
          cardNumber: '4111-1111-1111-1111',
        },
        TODAY
      );
      assert.equal('cardNumber' in out, false);
      assert.deepEqual(Object.keys(out), [...RECEIPT_FIELDS]);
    },
  ],
  [
    'bad input: fake calendar date 2026-02-30 becomes null',
    () => {
      const out = validateReadResult(
        { store: 'Lumen & Co', item: 'Lamp', purchaseDate: '2026-02-30', purchaseDateRaw: '02/30/2026', total: 10 },
        TODAY
      );
      assert.equal(out.purchaseDate, null);
    },
  ],
  [
    'bad input: negative total -5 becomes null',
    () => {
      const out = validateReadResult(
        { store: 'Lumen & Co', item: 'Lamp', purchaseDate: '2026-12-09', purchaseDateRaw: '12/09/2026', total: -5 },
        TODAY
      );
      assert.equal(out.total, null);
    },
  ],
  [
    'bounds: store capped at 100 chars and blank item becomes null',
    () => {
      const longStore = 'S'.repeat(130);
      const out = validateReadResult(
        { store: longStore, item: '   ', purchaseDate: '2026-12-09', purchaseDateRaw: '12/09/2026', total: 0 },
        TODAY
      );
      assert.equal(out.store.length, 100);
      assert.equal(out.item, null);
      assert.equal(out.total, 0);
    },
  ],
];

let failed = 0;
for (const [label, fn] of checks) {
  try {
    fn();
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

console.log(`\nAll ${checks.length} contract checks passed.`);
