// Translation function for Taraazu Agent.
//
//   const t = createTranslator(loadCatalogues(), 'gu', { digits: 'native' });
//   t('pickup.ward', { ward: 'W07' })            -> 'વોર્ડ W07'
//   t('today.stops_count', { count: 3 })         -> '૩ સ્ટોપ'
//
// The rules are in docs/l10n_rules.md, section B (I1 to I6).
//
// This first draft was written for English only. It has known problems:
//   - a key missing in Gujarati or Hindi shows the raw key name on screen (I1)
//   - a missing parameter crashes the whole screen (I2)
//   - numbers are never shown in local digits (I2)
//   - plurals always use the "other" form (I3)
//   - the pseudo-locale "xx" does not exist yet (I5)
// Rewrite createTranslator so every test in test/i18n.test.js passes.

const { pseudo } = require('./pseudo');

const LOCALES = ['en', 'gu', 'hi', 'xx'];

function loadCatalogues() {
  return {
    en: require('./catalogues/en.json'),
    gu: require('./catalogues/gu.json'),
    hi: require('./catalogues/hi.json'),
  };
}

// Returns 'one' or 'other' for a count in a locale (rule I3).
function pluralForm(locale, count) {
  return 'other';
}

function createTranslator(catalogues, locale, options = {}) {
  const table = catalogues[locale] || catalogues.en;

  return function t(key, params = {}) {
    let text = table[key];
    if (text === undefined) return key;
    if (typeof text === 'object') text = text.other;
    return text.replace(/\{(\w+)\}/g, (match, name) => params[name].toString());
  };
}

module.exports = { LOCALES, loadCatalogues, pluralForm, createTranslator, pseudo };
