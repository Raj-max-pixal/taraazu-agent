// Catalogue checker (docs/l10n_rules.md, section C). Runs in Node only, never in the app.
//
//   const findings = checkCatalogues({
//     dir: 'src/i18n/catalogues',            // folder with en.json and one file per locale
//     glossaryPath: 'docs/approved_terms.csv',
//     doNotTranslateKeys: ['app.name'],
//   });
//
// Returns an array of findings, one per (locale, key, code), for example:
//   { locale: 'gu', key: 'pickup.confirm', code: 'PLACEHOLDER_MISMATCH', severity: 'error',
//     message: 'English has {amount}, {household}; Gujarati has {amout}, {household}' }
//
// Codes and severities:
//   error:   DUPLICATE_KEY, PLACEHOLDER_MISMATCH, PLURAL_SHAPE, STALE_KEY, WHITESPACE
//   warning: MISSING_KEY, UNTRANSLATED, GLOSSARY_VIOLATION
//
// TODO: implement every check. scripts/check-catalogues.js and test/catalogues.test.js use this.

const fs = require('node:fs');
const path = require('node:path');
const { parseCsv } = require('../lib/csv');

const ERROR_CODES = ['DUPLICATE_KEY', 'PLACEHOLDER_MISMATCH', 'PLURAL_SHAPE', 'STALE_KEY', 'WHITESPACE'];
const WARNING_CODES = ['MISSING_KEY', 'UNTRANSLATED', 'GLOSSARY_VIOLATION'];

function readGlossary(glossaryPath) {
  return parseCsv(fs.readFileSync(glossaryPath, 'utf8'));
}

function checkCatalogues({ dir, glossaryPath, doNotTranslateKeys = [], sourceLocale = 'en' }) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  const source = JSON.parse(fs.readFileSync(path.join(dir, `${sourceLocale}.json`), 'utf8'));
  const glossary = readGlossary(glossaryPath);
  const findings = [];

  for (const file of files) {
    const locale = path.basename(file, '.json');
    if (locale === sourceLocale) continue;
    const rawText = fs.readFileSync(path.join(dir, file), 'utf8');
    // TODO: run every check from docs/l10n_rules.md section C and push findings.
    void rawText;
    void source;
    void glossary;
    void doNotTranslateKeys;
  }

  return findings;
}

module.exports = { ERROR_CODES, WARNING_CODES, checkCatalogues, readGlossary };
