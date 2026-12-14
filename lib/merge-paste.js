// Job: Decide whether pasted receipt text needs Nebius fallback and merge code + model fields (code wins).

import { validateReadResult } from '../contract/receipt.js';

export function needsModelFallback(codeParsed) {
  if (!codeParsed || typeof codeParsed !== 'object') return true;
  const hasStore = Boolean(codeParsed.store);
  const hasTotal = codeParsed.total !== null && codeParsed.total !== undefined;
  if (hasStore && hasTotal && codeParsed.purchaseDate) return false;
  // Skip model when store and total are found and purchaseDate is null with purchaseDateRaw present
  // (either missing year or rejected future/too-old date); checkHint explains it.
  if (hasStore && hasTotal && !codeParsed.purchaseDate && Boolean(codeParsed.purchaseDateRaw)) {
    return false;
  }
  return true;
}

export function mergePasteResults(codeParsed, modelFields, localToday) {
  const code = codeParsed || {};
  const model = modelFields || {};

  const mergedRaw = {
    store: code.store ?? model.store ?? null,
    item: model.item ?? code.item ?? null,
    purchaseDate: code.purchaseDate ?? model.purchaseDate ?? null,
    purchaseDateRaw: code.purchaseDateRaw ?? model.purchaseDateRaw ?? null,
    total: code.total ?? model.total ?? null,
  };

  const fields = validateReadResult(mergedRaw, localToday);
  const source = {
    store: fields.store === null ? null : code.store != null ? 'code' : 'nebius',
    item: fields.item === null ? null : model.item != null ? 'nebius' : 'code',
    purchaseDate: fields.purchaseDate === null ? null : code.purchaseDate != null ? 'code' : 'nebius',
    total: fields.total === null ? null : code.total != null ? 'code' : 'nebius',
  };
  const usedNebius = Object.values(source).includes('nebius');

  return { fields, source, usedNebius };
}
