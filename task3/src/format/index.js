// Formatting for money, weights, dates and day names (docs/l10n_rules.md, section A).
//
// Rule F0: write the logic ourselves, with integer arithmetic only, so every
// phone formats numbers the same way. Money is always whole paise and weight
// is always whole grams; anything else (a decimal, NaN, a string, a negative
// weight) formats as an em dash and never throws (F1). `t` is the translator
// from src/i18n (for unit words, month names and day names).

const { DIGITS } = require('../i18n/digits');

const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const EM_DASH = '—';

function toNativeDigits(text, locale, digits) {
  if (typeof text !== 'string' || digits !== 'native') return text;
  const digitSet = DIGITS[locale];
  if (!digitSet) return text;
  return text.replace(/[0-9]/g, (d) => digitSet[Number(d)] || d);
}

function isWholeNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value);
}

// Indian grouping (F3): last 3 digits, then groups of 2.
function groupIndian(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return String(n);
  const sign = n < 0 ? '-' : '';
  const digits = String(Math.trunc(Math.abs(n)));
  if (digits.length <= 3) return sign + digits;
  const last3 = digits.slice(-3);
  let rest = digits.slice(0, -3);
  const groups = [];
  while (rest.length > 2) {
    groups.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  groups.unshift(rest);
  return `${sign}${groups.join(',')},${last3}`;
}

function wordFromT(t, key, fallback) {
  if (typeof t === 'function') {
    try {
      const value = t(key);
      if (typeof value === 'string' && !value.startsWith('⟦')) return value;
    } catch {
      // fall through to the fallback word
    }
  }
  return fallback;
}

// "tenths" is a count of tenths of the unit: 12 -> "1.2", 10 -> "1".
function formatTenths(tenths) {
  const whole = Math.floor(tenths / 10);
  const frac = tenths % 10;
  return frac === 0 ? groupIndian(whole) : `${groupIndian(whole)}.${frac}`;
}

// F4: money from whole paise.
function formatMoney(paise, opts = {}) {
  const { locale = 'en', digits = 'latin' } = opts || {};
  if (!isWholeNumber(paise)) return EM_DASH;
  const sign = paise < 0 ? '-' : '';
  const abs = Math.abs(paise);
  const rupees = Math.floor(abs / 100);
  const rem = abs - rupees * 100;
  const text = `${sign}₹${groupIndian(rupees)}.${String(rem).padStart(2, '0')}`;
  return toNativeDigits(text, locale, digits);
}

// F5: short money for summary lines. All rounding is half-up on integers:
// whole rupees first, then tenths of a lakh, then tenths of a crore.
function formatMoneyShort(paise, opts = {}) {
  const { locale = 'en', digits = 'latin', t } = opts || {};
  if (!isWholeNumber(paise)) return EM_DASH;
  const sign = paise < 0 ? '-' : '';
  const abs = Math.abs(paise);
  const roundedRupees = Math.floor((abs + 50) / 100);
  if (roundedRupees < 100000) {
    return toNativeDigits(`${sign}₹${groupIndian(roundedRupees)}`, locale, digits);
  }
  const tenthsOfLakh = Math.floor((abs + 500000) / 1000000);
  if (tenthsOfLakh < 1000) {
    const text = `${sign}₹${formatTenths(tenthsOfLakh)} ${wordFromT(t, 'unit.lakh', 'lakh')}`;
    return toNativeDigits(text, locale, digits);
  }
  const tenthsOfCrore = Math.floor((abs + 50000000) / 100000000);
  const text = `${sign}₹${formatTenths(tenthsOfCrore)} ${wordFromT(t, 'unit.crore', 'crore')}`;
  return toNativeDigits(text, locale, digits);
}

// F6: weight from whole grams, one decimal at or above 1 kg, half-up on
// tenths of a kilogram using integer arithmetic (never fractional rounding).
function formatWeight(grams, opts = {}) {
  const { locale = 'en', digits = 'latin', t } = opts || {};
  if (!isWholeNumber(grams) || grams < 0) return EM_DASH;
  let text;
  if (grams < 1000) {
    text = `${groupIndian(grams)} ${wordFromT(t, 'unit.g', 'g')}`;
  } else {
    const tenths = Math.floor((grams + 50) / 100);
    const whole = Math.floor(tenths / 10);
    text = `${groupIndian(whole)}.${tenths % 10} ${wordFromT(t, 'unit.kg', 'kg')}`;
  }
  return toNativeDigits(text, locale, digits);
}

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year, month) {
  return [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

// Strict YYYY-MM-DD plus a real calendar date (F7).
function parseDateParts(isoDate) {
  if (typeof isoDate !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
  return { yearText: m[1], year, month, day };
}

function monthName(month, t) {
  return wordFromT(t, `month.short.${month}`, EN_MONTHS[month - 1]);
}

// F7: "5 Jan 2026".
function formatDate(isoDate, opts = {}) {
  const { locale = 'en', digits = 'latin', t } = opts || {};
  const parts = parseDateParts(isoDate);
  if (!parts) return EM_DASH;
  const text = `${parts.day} ${monthName(parts.month, t)} ${parts.yearText}`;
  return toNativeDigits(text, locale, digits);
}

// Whole days from a civil date (days-from-civil algorithm): pure integer
// arithmetic, so the phone's time zone cannot change relative-day answers.
function daysFromCivil(year, month, day) {
  const y = month <= 2 ? year - 1 : year;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const mp = (month + 9) % 12;
  const doy = Math.floor((153 * mp + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe;
}

// F8: Today / Yesterday / Tomorrow, otherwise the formatted date.
function formatRelativeDay(isoDate, todayIso, opts = {}) {
  const { locale = 'en', digits = 'latin', t } = opts || {};
  const date = parseDateParts(isoDate);
  const today = parseDateParts(todayIso);
  if (!date || !today) return EM_DASH;
  const diff = daysFromCivil(date.year, date.month, date.day) - daysFromCivil(today.year, today.month, today.day);
  if (diff === 0) return toNativeDigits(wordFromT(t, 'date.today', 'Today'), locale, digits);
  if (diff === -1) return toNativeDigits(wordFromT(t, 'date.yesterday', 'Yesterday'), locale, digits);
  if (diff === 1) return toNativeDigits(wordFromT(t, 'date.tomorrow', 'Tomorrow'), locale, digits);
  return formatDate(isoDate, opts);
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
