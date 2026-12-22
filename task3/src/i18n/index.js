// Translation function for Taraazu Agent.
//
//   const t = createTranslator(loadCatalogues(), 'gu', { digits: 'native' });
//   t('pickup.ward', { ward: 'W07' })            -> 'વોર્ડ W07'
//   t('today.stops_count', { count: 3 })         -> '૩ સ્ટોપ'
//
// The rules are in docs/l10n_rules.md, section B (I1 to I6):
//   - lookup falls back to English, then to a bracketed key (I1)
//   - a missing parameter becomes [name] instead of crashing (I2)
//   - number parameters get local digits when digits is "native" (I2/F2)
//   - plural objects follow the locale's plural rule (I3)
//   - t() never throws (I4); locale "xx" is the pseudo-locale (I5)

const { pseudo } = require('./pseudo');
const { DIGITS } = require('./digits');

const LOCALES = ['en', 'gu', 'hi', 'xx'];

function loadCatalogues() {
  return {
    en: require('./catalogues/en.json'),
    gu: require('./catalogues/gu.json'),
    hi: require('./catalogues/hi.json'),
  };
}

// Returns 'one' or 'other' for a count in a locale (rule I3).
// English and the pseudo-locale use "one" only for exactly 1. Gujarati and
// Hindi also use "one" when the whole-number part of the count is 0.
function pluralForm(locale, count) {
  if (typeof count !== 'number' || Number.isNaN(count)) return 'other';
  if (locale === 'gu' || locale === 'hi') {
    return Math.trunc(count) === 0 || count === 1 ? 'one' : 'other';
  }
  return count === 1 ? 'one' : 'other';
}

function isPluralObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function toLocalDigits(text, locale) {
  const digitSet = DIGITS[locale];
  if (!digitSet) return text;
  return text.replace(/[0-9]/g, (d) => digitSet[Number(d)] || d);
}

function missingKey(key) {
  return `⟦${String(key)}⟧`;
}

// Fills {name} placeholders. A missing (or null/undefined) parameter becomes
// [name]; numbers are stringified and digit-converted when requested.
function fillParams(text, params, effectiveLocale, digits) {
  const source = params !== null && typeof params === 'object' ? params : {};
  return text.replace(/\{([A-Za-z0-9_]+)\}/g, (match, name) => {
    const value = source[name];
    if (value === undefined || value === null) return `[${name}]`;
    if (typeof value === 'number') {
      const s = String(value);
      return digits === 'native' ? toLocalDigits(s, effectiveLocale) : s;
    }
    return String(value);
  });
}

// Picks the text for one entry object in the chosen form; returns null when
// the entry has no usable string for that form.
function pickForm(entry, form) {
  if (typeof entry === 'string') return entry;
  if (isPluralObject(entry) && typeof entry[form] === 'string') return entry[form];
  return null;
}

function createTranslator(catalogues, locale, options = {}) {
  const cats = catalogues !== null && typeof catalogues === 'object' ? catalogues : {};
  const enTable = isPluralObject(cats.en) ? cats.en : {};
  const knownLocale = typeof locale === 'string' && isPluralObject(cats[locale]) ? locale : 'en';
  const digits = options !== null && typeof options === 'object' ? options.digits : undefined;

  return function t(key, params) {
    try {
      const count = params !== null && typeof params === 'object' ? params.count : undefined;
      const enEntry = enTable[key];

      // Pseudo-locale (I5): English entry, English plural rule, pseudo(),
      // then fill the parameters. Digits always stay Latin.
      if (locale === 'xx') {
        if (enEntry === undefined) return missingKey(key);
        let text = pickForm(enEntry, pluralForm('en', count));
        if (text === null) return missingKey(key);
        text = pseudo(text);
        return fillParams(text, params, 'xx', 'latin');
      }

      const effectiveLocale = knownLocale;
      const locTable = cats[effectiveLocale] || enTable;
      const locEntry = locTable[key];

      // Shape compatibility (I3): a plural object where English has a plain
      // string (or the other way round) means the locale value is ignored.
      const shapeMatches =
        locEntry !== undefined &&
        enEntry !== undefined &&
        isPluralObject(locEntry) === isPluralObject(enEntry) &&
        (isPluralObject(locEntry) || typeof locEntry === 'string');

      let entry;
      let entryLocale;
      if (shapeMatches) {
        entry = locEntry;
        entryLocale = effectiveLocale;
      } else if (enEntry !== undefined) {
        entry = enEntry;
        entryLocale = 'en';
      } else if (locEntry !== undefined) {
        entry = locEntry; // key exists only in this locale
        entryLocale = effectiveLocale;
      } else {
        return missingKey(key);
      }

      let text = pickForm(entry, pluralForm(entryLocale, count));
      if (text === null && entry !== enEntry && isPluralObject(enEntry)) {
        // The locale object lacks the chosen form: use the whole English
        // entry with the English rule (I3).
        text = pickForm(enEntry, pluralForm('en', count));
      }
      if (text === null) return missingKey(key);
      return fillParams(text, params, effectiveLocale, digits);
    } catch {
      return missingKey(key); // I4: never throw
    }
  };
}

module.exports = { LOCALES, loadCatalogues, pluralForm, createTranslator, pseudo };
