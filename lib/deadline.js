// Job: Compute the return deadline from a purchase date and policy (later of both only when verified; else earlier).

const DAY_MS = 86_400_000;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidIso(val) {
  if (typeof val !== 'string' || !ISO_DATE_RE.test(val)) return false;
  const [y, m, d] = val.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function addIsoDays(isoDate, n) {
  return new Date(Date.parse(`${isoDate}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
}

export function deadlineFor(purchase, policy) {
  if (!isValidIso(purchase) || !policy || typeof policy !== 'object') {
    return { deadline: null, basis: null, laterUnverified: null };
  }

  let daysDeadline = null;
  if (
    typeof policy.days === 'number' &&
    Number.isInteger(policy.days) &&
    policy.days >= 1 &&
    policy.days <= 365
  ) {
    daysDeadline = addIsoDays(purchase, policy.days);
  }

  let holidayDeadline = null;
  if (
    isValidIso(policy.endDate) &&
    isValidIso(policy.windowStart) &&
    isValidIso(policy.windowEnd) &&
    purchase >= policy.windowStart &&
    purchase <= policy.windowEnd
  ) {
    holidayDeadline = policy.endDate;
  }

  if (daysDeadline && holidayDeadline) {
    if (holidayDeadline === daysDeadline) {
      return { deadline: daysDeadline, basis: 'days', laterUnverified: null };
    }
    const daysOpt = { deadline: daysDeadline, basis: 'days', verified: Boolean(policy.quoteChecked) };
    const holOpt = { deadline: holidayDeadline, basis: 'holiday', verified: Boolean(policy.holidayQuoteChecked) };
    const [later, earlier] = holidayDeadline > daysDeadline ? [holOpt, daysOpt] : [daysOpt, holOpt];
    // DEC-003: use the later date only if that later one is verified on the store's page.
    if (later.verified) {
      return { deadline: later.deadline, basis: later.basis, laterUnverified: null };
    }
    return { deadline: earlier.deadline, basis: earlier.basis, laterUnverified: later.deadline };
  }

  if (holidayDeadline) {
    return { deadline: holidayDeadline, basis: 'holiday', laterUnverified: null };
  }
  if (daysDeadline) {
    return { deadline: daysDeadline, basis: 'days', laterUnverified: null };
  }
  return { deadline: null, basis: null, laterUnverified: null };
}
