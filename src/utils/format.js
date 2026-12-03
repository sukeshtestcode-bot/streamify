import { SUPPORTED_CURRENCIES } from '../constants/index.js';

export function getCurrencySymbol(currencyCode = 'USD') {
  return (SUPPORTED_CURRENCIES.find((c) => c.code === currencyCode) || SUPPORTED_CURRENCIES[0]).symbol;
}

export function formatPriceCents(cents, currencyCode = 'USD') {
  if (typeof cents !== 'number' || Number.isNaN(cents)) return '$0.00';
  return `${getCurrencySymbol(currencyCode)}${(cents / 100).toFixed(2)}`;
}
