// Job: Build an RFC 4180 CSV export of real saved return records with formula-injection protection.

// STUB: import from CSV
// Planned v2 restore flow: parse RFC 4180 rows, validate columns against contract/receipt.js
// (store, item, purchase_date, total, return_by, status, reminder_days), strip leading "'" added
// for formula safety only when confirming with the user, deduplicate by (store, item, purchase_date),
// and show a preview count before merging into localStorage. Not built in v8.

const HEADERS = ['store', 'item', 'purchase_date', 'total', 'return_by', 'status', 'reminder_days'];
const FORMULA_PREFIX = /^[=+\-@\t]/;

function csvCell(value) {
  let str = value == null ? '' : String(value);
  if (FORMULA_PREFIX.test(str)) {
    str = "'" + str;
  }
  if (/[",\r\n]/.test(str)) {
    return '"' + str.replaceAll('"', '""') + '"';
  }
  return str;
}

export function buildCsv(records) {
  const real = Array.isArray(records)
    ? records.filter((r) => r && !String(r.id || '').startsWith('sample'))
    : [];
  const rows = [HEADERS.join(',')];
  for (const r of real) {
    rows.push(
      [
        r.store ?? '',
        r.item ?? '',
        r.purchase ?? '',
        r.total ?? '',
        r.deadline ?? '',
        r.status ?? '',
        r.reminder ?? '',
      ]
        .map(csvCell)
        .join(',')
    );
  }
  return rows.join('\r\n') + '\r\n';
}
