// Job: Read store, item, purchase date and total from pasted receipt text with code only.

import { validateReadResult } from '../contract/receipt.js';

const MONTHS = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12,
};

const ISO_RE = /\b(\d{4})-(\d{2})-(\d{2})\b/;
const MDY_RE = /\b(\d{1,2})[/-](\d{1,2})[/-](\d{2}|\d{4})\b/;
const MONTH_FULL_RE = /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4}|\d{2})\b/i;
const MD_NO_YEAR_RE = /(?<![#$/-\d])(\d{1,2})[/-](\d{1,2})(?![/-\d])/;
const MONTH_NO_YEAR_RE = /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b/i;

const MONEY_PURE_RE = /^\$?\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.\d{2})|[0-9]+(?:\.\d{2}))\s*$/;
const TOTAL_LINE_RE = /^(?:grand\s+)?(?:total|amount\s+due|balance\s+due)\b[\s:$]*([0-9]{1,3}(?:,[0-9]{3})*(?:\.\d{2})|[0-9]+(?:\.\d{2})?)\s*$/i;
const SKIP_SUMMARY_RE = /^(?:sub\s*-?\s*total|tax|sales\s+tax|vat|gst|hst|tip|discount|savings|change|cash|visa|mastercard|amex|debit|credit|card|auth|approval|balance|amount\s+due|grand\s+total|total|thank\s+you|receipt|order\s*#?|invoice\s*#?)\b/i;
const ADDRESS_RE = /^(?:\d{1,5}\s+[A-Za-z0-9.\s]+\b(?:st|street|ave|avenue|rd|road|blvd|boulevard|dr|drive|ln|lane|way|ct|court|pl|place|pkwy|parkway|hwy|highway)\b\.?|[A-Za-z.\s]+,\s*[A-Z]{2}\s+\d{5}(?:-\d{4})?|\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4})$/i;
const INJECTION_RE = /\bignore\s+(?:all\s+|previous\s+)?instructions\b/i;

function getLocalToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function toYear4(y) {
  const n = Number(y);
  if (String(y).length === 2) return 2000 + n;
  return n;
}

function splitLine(line) {
  if (ADDRESS_RE.test(line)) return [line];
  // Preserve commas inside "Dec 9, 2026" and "$1,234.56" before splitting on commas.
  const shielded = line
    .replace(
      /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?\.?\s+\d{1,2}(?:st|nd|rd|th)?),\s*(\d{4}|\d{2})\b/gi,
      '$1\u0001 $2'
    )
    .replace(/(\d),(\d{3}\b)/g, '$1\u0001$2');
  return shielded
    .split(',')
    .map((s) => s.replaceAll('\u0001', ',').trim())
    .filter(Boolean);
}

function extractDate(part) {
  let m = part.match(ISO_RE);
  if (m) {
    return { iso: `${m[1]}-${m[2]}-${m[3]}`, raw: m[0], hasYear: true };
  }
  m = part.match(MONTH_FULL_RE);
  if (m) {
    const month = MONTHS[m[1].toLowerCase()];
    const day = Number(m[2]);
    const year = toYear4(m[3]);
    if (month && day >= 1 && day <= 31) {
      return { iso: `${year}-${pad2(month)}-${pad2(day)}`, raw: m[0], hasYear: true };
    }
  }
  m = part.match(MDY_RE);
  if (m) {
    const month = Number(m[1]);
    const day = Number(m[2]);
    const year = toYear4(m[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return { iso: `${year}-${pad2(month)}-${pad2(day)}`, raw: m[0], hasYear: true };
    }
  }
  m = part.match(MONTH_NO_YEAR_RE);
  if (m) {
    const day = Number(m[2]);
    if (day >= 1 && day <= 31) {
      return { iso: null, raw: m[0], hasYear: false };
    }
  }
  m = part.match(MD_NO_YEAR_RE);
  if (m) {
    const month = Number(m[1]);
    const day = Number(m[2]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return { iso: null, raw: m[0], hasYear: false };
    }
  }
  return null;
}

function isPureDate(part, dateMatch) {
  if (!dateMatch) return false;
  const remainder = part
    .replace(dateMatch.raw, '')
    .replace(/^(?:date|purchased?|bought)\s*:?\s*/i, '')
    .trim();
  return remainder.length === 0;
}

function parseMoneyNumber(numStr) {
  const n = Number(String(numStr).replaceAll(',', ''));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function cleanStoreName(part) {
  return part
    .replace(/\s*(?:\bstore\s*)?#\s*\d+\b.*$/i, '')
    .replace(/\s*[-|]\s*$/, '')
    .trim();
}

function cleanItemName(part) {
  return part
    .replace(/\s+\$?\s*[0-9]{1,3}(?:,[0-9]{3})*\.\d{2}\s*$/, '')
    .replace(/\s+\$\s*[0-9]+(?:\.\d{2})?\s*$/, '')
    .trim();
}

export function parseText(text, localToday) {
  const refToday = localToday || getLocalToday();
  const rawInput = typeof text === 'string' ? text : '';
  const rawLines = rawInput.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const isSingleCommaLine = rawLines.length === 1 && rawLines[0].includes(',');
  const parts = rawLines.flatMap(splitLine);

  let purchaseDate = null;
  let purchaseDateRaw = null;
  let total = null;
  const pureMoneyAmounts = [];
  const usedForMeta = new Set();

  // Pass 1: find date and explicit TOTAL lines.
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i];
    if (INJECTION_RE.test(part)) {
      usedForMeta.add(i);
      continue;
    }

    const totalMatch = part.match(TOTAL_LINE_RE);
    if (totalMatch && !/^sub\s*-?\s*total/i.test(part) && !/^tax\b/i.test(part)) {
      total = parseMoneyNumber(totalMatch[1]);
      usedForMeta.add(i);
      continue;
    }

    const pureMoney = part.match(MONEY_PURE_RE);
    if (pureMoney) {
      const amount = parseMoneyNumber(pureMoney[1]);
      if (amount !== null) pureMoneyAmounts.push(amount);
      usedForMeta.add(i);
      continue;
    }

    const dateMatch = extractDate(part);
    if (dateMatch) {
      if (dateMatch.hasYear && !purchaseDate) {
        purchaseDate = dateMatch.iso;
        purchaseDateRaw = dateMatch.raw;
      } else if (!dateMatch.hasYear && !purchaseDate && !purchaseDateRaw) {
        purchaseDateRaw = dateMatch.raw;
      }
      if (isPureDate(part, dateMatch)) {
        usedForMeta.add(i);
      }
    }
  }

  // Fallback total: on a single comma line (or when there is exactly one standalone money token).
  if (total === null && pureMoneyAmounts.length === 1 && (isSingleCommaLine || parts.length <= 5)) {
    total = pureMoneyAmounts[0];
  }

  // Pass 2: find store and item from remaining candidate parts.
  let store = null;
  let item = null;
  for (let i = 0; i < parts.length; i += 1) {
    if (usedForMeta.has(i)) continue;
    const part = parts[i];
    if (SKIP_SUMMARY_RE.test(part) || ADDRESS_RE.test(part)) continue;

    if (store === null) {
      const cleaned = cleanStoreName(part);
      if (cleaned) store = cleaned;
      continue;
    }

    if (item === null) {
      const cleaned = cleanItemName(part);
      if (cleaned) item = cleaned;
      break;
    }
  }

  const clean = validateReadResult(
    { store, item, purchaseDate, purchaseDateRaw, total },
    refToday
  );

  return {
    ...clean,
    source: {
      store: clean.store !== null ? 'code' : null,
      item: clean.item !== null ? 'code' : null,
      purchaseDate: clean.purchaseDate !== null ? 'code' : null,
      total: clean.total !== null ? 'code' : null,
    },
  };
}

export function checkHint(parsed) {
  if (!parsed || parsed.purchaseDate || !parsed.purchaseDateRaw) {
    return 'Read by code. Check each field before saving.';
  }
  const hasYear =
    ISO_RE.test(parsed.purchaseDateRaw) ||
    MDY_RE.test(parsed.purchaseDateRaw) ||
    MONTH_FULL_RE.test(parsed.purchaseDateRaw);
  if (hasYear) {
    return `Read by code. Date "${parsed.purchaseDateRaw}" is in the future or over 2 years old; enter the purchase date. Check each field before saving.`;
  }
  return `Read by code. Date "${parsed.purchaseDateRaw}" had no year; enter the full date. Check each field before saving.`;
}
