// Job: Defines the receipt read-result contract and its deterministic validator.

export const RECEIPT_FIELDS = Object.freeze([
  'store',
  'item',
  'purchaseDate',
  'purchaseDateRaw',
  'total',
]);

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_STORE_LEN = 100;
const MAX_ITEM_LEN = 120;
const MAX_DATE_RAW_LEN = 40;

function parseIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE_RE.test(value)) return null;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function twoYearsBefore(isoDate) {
  const parts = parseIsoDate(isoDate);
  if (!parts) return null;
  const targetYear = parts.year - 2;
  const isLeap = (targetYear % 4 === 0 && targetYear % 100 !== 0) || targetYear % 400 === 0;
  const targetDay = parts.month === 2 && parts.day === 29 && !isLeap ? 28 : parts.day;
  return `${String(targetYear).padStart(4, '0')}-${String(parts.month).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}`;
}

function cleanString(value, maxLen) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

function cleanDate(value, refToday) {
  if (!parseIsoDate(value)) return null;
  const minDate = twoYearsBefore(refToday);
  if (!minDate) return null;
  if (value > refToday || value < minDate) return null;
  return value;
}

function cleanTotal(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null;
  return value;
}

export function validateReadResult(obj, today) {
  const refToday = parseIsoDate(today) ? today : new Date().toISOString().slice(0, 10);
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return {
      store: null,
      item: null,
      purchaseDate: null,
      purchaseDateRaw: null,
      total: null,
    };
  }

  return {
    store: cleanString(obj.store, MAX_STORE_LEN),
    item: cleanString(obj.item, MAX_ITEM_LEN),
    purchaseDate: cleanDate(obj.purchaseDate, refToday),
    purchaseDateRaw: cleanString(obj.purchaseDateRaw, MAX_DATE_RAW_LEN),
    total: cleanTotal(obj.total),
  };
}
