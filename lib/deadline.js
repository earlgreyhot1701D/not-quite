// Job: Compute the return deadline from a purchase date and policy (days, holiday endDate, or later of both).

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
    return { deadline: null, basis: null };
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
    return holidayDeadline > daysDeadline
      ? { deadline: holidayDeadline, basis: 'holiday' }
      : { deadline: daysDeadline, basis: 'days' };
  }
  if (holidayDeadline) {
    return { deadline: holidayDeadline, basis: 'holiday' };
  }
  if (daysDeadline) {
    return { deadline: daysDeadline, basis: 'days' };
  }
  return { deadline: null, basis: null };
}
