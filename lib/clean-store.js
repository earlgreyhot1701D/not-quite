// Job: Clean ALL-CAPS store names from receipt reads without altering acronyms or mixed-case names.

export function cleanStoreName(name) {
  if (typeof name !== 'string' || !name) return name;
  // Only transform when the whole string is uppercase (at least one A-Z, zero a-z)
  // and at least one word has 5 or more letters.
  if (!/[A-Z]/.test(name) || /[a-z]/.test(name)) return name;
  if (!/[A-Z]{5,}/.test(name)) return name;
  return name.replace(/[A-Z]{4,}/g, (word) => word[0] + word.slice(1).toLowerCase());
}
