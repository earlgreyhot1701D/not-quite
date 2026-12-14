// Job: Verify lib/deadline.js boundary cases (day 0, holiday window edges, year rollover, leap day, later-of-both).

import assert from 'node:assert/strict';
import { deadlineFor } from '../lib/deadline.js';

const HOLIDAY_POLICY = {
  days: 30,
  endDate: '2027-01-31',
  windowStart: '2026-11-01',
  windowEnd: '2026-12-24',
};

const checks = [
  [
    'day 0 / invalid inputs: missing purchase or empty policy returns null',
    () => {
      assert.deepEqual(deadlineFor('', HOLIDAY_POLICY), { deadline: null, basis: null });
      assert.deepEqual(deadlineFor('2026-12-14', { days: null, endDate: null }), { deadline: null, basis: null });
      assert.deepEqual(deadlineFor('2026-12-14', { days: 0 }), { deadline: null, basis: null });
    },
  ],
  [
    'window start boundary (purchase === windowStart) applies holiday endDate',
    () => {
      assert.deepEqual(deadlineFor('2026-11-01', HOLIDAY_POLICY), {
        deadline: '2027-01-31',
        basis: 'holiday',
      });
    },
  ],
  [
    'window end boundary (purchase === windowEnd) applies holiday endDate',
    () => {
      assert.deepEqual(deadlineFor('2026-12-24', HOLIDAY_POLICY), {
        deadline: '2027-01-31',
        basis: 'holiday',
      });
    },
  ],
  [
    'day after window end (purchase > windowEnd) falls back to regular days',
    () => {
      assert.deepEqual(deadlineFor('2026-12-25', HOLIDAY_POLICY), {
        deadline: '2027-01-24',
        basis: 'days',
      });
    },
  ],
  [
    'Dec to Jan year rollover (Dec 16 + 30 days = Jan 15)',
    () => {
      assert.deepEqual(deadlineFor('2026-12-16', { days: 30 }), {
        deadline: '2027-01-15',
        basis: 'days',
      });
    },
  ],
  [
    'leap day math (2028-02-28 + 1 = 2028-02-29; 2028-02-29 + 30 = 2028-03-30)',
    () => {
      assert.deepEqual(deadlineFor('2028-02-28', { days: 1 }), {
        deadline: '2028-02-29',
        basis: 'days',
      });
      assert.deepEqual(deadlineFor('2028-02-29', { days: 30 }), {
        deadline: '2028-03-30',
        basis: 'days',
      });
    },
  ],
  [
    'both apply: picks the later date (holiday wins over 30d; 90d wins over holiday)',
    () => {
      assert.deepEqual(deadlineFor('2026-12-10', HOLIDAY_POLICY), {
        deadline: '2027-01-31',
        basis: 'holiday',
      });
      assert.deepEqual(
        deadlineFor('2026-12-10', { ...HOLIDAY_POLICY, days: 90 }),
        { deadline: '2027-03-10', basis: 'days' }
      );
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

console.log(`\nAll ${checks.length} deadline checks passed.`);
