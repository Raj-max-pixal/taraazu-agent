// Formatting for money, weights, dates and day names (docs/l10n_rules.md, section A).
//
// IMPORTANT (rule F0): do not use toLocaleString, toLocaleDateString or Intl.
// Agents use phones from 2016 to 2025. Older Android versions print Indian numbers
// differently, and some print '124,500' where we need '1,24,500'. Our own code gives
// the same result on every phone and in the tests.
//
// This draft breaks rule F0 and several other rules. Rewrite every function so that
// test/format.test.js passes. Keep the function names and arguments.
//
// Money is always whole paise (integer). Weight is always whole grams (integer).
// `t` is the translator from src/i18n (for unit words, month names and day names).

function toNativeDigits(text, locale, digits) {
  return text;
}

function groupIndian(n) {
  return n.toLocaleString('en-IN');
}

function formatMoney(paise, { locale = 'en', digits = 'latin' } = {}) {
  return (paise / 100).toLocaleString(locale + '-IN', { style: 'currency', currency: 'INR' });
}

function formatMoneyShort(paise, { locale = 'en', digits = 'latin', t } = {}) {
  const rupees = paise / 100;
  if (rupees >= 100000) return '₹' + (rupees / 100000).toFixed(1) + ' lakh';
  return '₹' + Math.round(rupees).toLocaleString('en-IN');
}

function formatWeight(grams, { locale = 'en', digits = 'latin', t } = {}) {
  if (grams >= 1000) return (grams / 1000).toFixed(1) + ' kg';
  return grams + ' g';
}

function formatDate(isoDate, { locale = 'en', digits = 'latin', t } = {}) {
  return new Date(isoDate).toLocaleDateString(locale + '-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatRelativeDay(isoDate, todayIso, { locale = 'en', digits = 'latin', t } = {}) {
  return formatDate(isoDate, { locale, digits, t });
}

module.exports = {
  toNativeDigits,
  groupIndian,
  formatMoney,
  formatMoneyShort,
  formatWeight,
  formatDate,
  formatRelativeDay,
};
