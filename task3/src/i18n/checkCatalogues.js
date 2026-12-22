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

const fs = require('node:fs');
const path = require('node:path');
const { parseCsv } = require('../lib/csv');

const ERROR_CODES = ['DUPLICATE_KEY', 'PLACEHOLDER_MISMATCH', 'PLURAL_SHAPE', 'STALE_KEY', 'WHITESPACE'];
const WARNING_CODES = ['MISSING_KEY', 'UNTRANSLATED', 'GLOSSARY_VIOLATION'];

function severityFor(code) {
  return ERROR_CODES.includes(code) ? 'error' : 'warning';
}

function readGlossary(glossaryPath) {
  return parseCsv(fs.readFileSync(glossaryPath, 'utf8'));
}

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isPluralObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// Parses a catalogue file keeping the FIRST copy of every top-level key.
// JSON.parse silently keeps the last copy of a duplicate key, but the
// spreadsheet export appends old rows at the end, so the first copy is the
// latest translation. Duplicate keys are found by scanning the raw lines:
// every top-level key starts a line with exactly two spaces and a quote.
function parseCatalogueRaw(rawText) {
  const lines = rawText.split(/\r?\n/);
  const keyLine = /^  "((?:[^"\\]|\\.)*)"\s*:/;
  const starts = [];
  lines.forEach((line, index) => {
    const m = keyLine.exec(line);
    if (m) starts.push({ index, rawKey: m[1] });
  });

  const counts = new Map();
  const entries = [];
  starts.forEach((start, i) => {
    const key = JSON.parse(`"${start.rawKey}"`);
    counts.set(key, (counts.get(key) || 0) + 1);
    if (counts.get(key) > 1) return; // later copies are the old rows: ignore them
    const end = i + 1 < starts.length ? starts[i + 1].index : lines.length;
    const segment = lines.slice(start.index, end);
    // Drop blank lines and the closing brace of the root object (a line that
    // is exactly "}"); an indented "}" closes a plural object and stays.
    while (segment.length && (segment[segment.length - 1].trim() === '' || segment[segment.length - 1] === '}')) {
      segment.pop();
    }
    let text = segment.join('\n').trimEnd();
    if (text.endsWith(',')) text = text.slice(0, -1);
    entries.push(text);
  });

  let obj = {};
  try {
    obj = JSON.parse(`{\n${entries.join(',\n')}\n}`);
  } catch {
    obj = JSON.parse(rawText); // unusual formatting fallback
  }
  return { obj, counts };
}

// {form, text} pairs for a catalogue entry: one pair for a plain string,
// one per plural form for an object.
function formPairs(entry) {
  if (typeof entry === 'string') return [{ form: null, text: entry }];
  if (isPluralObject(entry)) return Object.entries(entry).map(([form, text]) => ({ form, text }));
  return [];
}

function hasWhitespaceIssue(entry) {
  return formPairs(entry).some(({ text }) => typeof text === 'string' && text !== text.trim());
}

function tokenSet(text) {
  const tokens = new Set();
  if (typeof text !== 'string') return tokens;
  for (const m of text.matchAll(/\{([^{}]*)\}/g)) tokens.add(`{${m[1]}}`);
  for (const m of text.matchAll(/%[sd]/g)) tokens.add(m[0]);
  return tokens;
}

function setsEqual(a, b) {
  if (a.size !== b.size) return false;
  for (const v of a) if (!b.has(v)) return false;
  return true;
}

// True when the English text has no real words left once placeholders,
// keep_english glossary terms, digits, spaces and punctuation are removed
// (for example "UPI"), so an identical translation is expected.
function isOnlyUntranslatable(enText, keepEnglishTerms) {
  let s = String(enText).replace(/\{[^{}]*\}/g, ' ').replace(/%[sd]/g, ' ');
  for (const term of keepEnglishTerms) {
    s = s.replace(new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(term)}s?(?![A-Za-z0-9])`, 'gi'), ' ');
  }
  return s.replace(/[^A-Za-z]/g, '') === '';
}

function alignedPairs(enEntry, locEntry) {
  if (isPluralObject(enEntry) && isPluralObject(locEntry)) {
    return ['one', 'other']
      .filter((form) => typeof enEntry[form] === 'string' && typeof locEntry[form] === 'string')
      .map((form) => ({ form, enText: enEntry[form], locText: locEntry[form] }));
  }
  if (typeof enEntry === 'string' && typeof locEntry === 'string') {
    return [{ form: null, enText: enEntry, locText: locEntry }];
  }
  return [];
}

function findGlossaryViolation(enEntry, locEntry, locale, glossary) {
  for (const { enText, locText } of alignedPairs(enEntry, locEntry)) {
    const enWithoutPlaceholders = enText.replace(/\{[^{}]*\}/g, ' ');
    for (const row of glossary) {
      const term = row.term_en;
      if (!term) continue;
      const found = new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(term)}s?(?![A-Za-z0-9])`, 'i').test(enWithoutPlaceholders);
      if (!found) continue;
      const needle = row.rule === 'keep_english' ? term : row[locale];
      if (needle && !locText.includes(needle)) {
        return `"${term}" needs "${needle}" in ${locale} (value: "${locText}")`;
      }
    }
  }
  return null;
}

function isPluralShapeBad(enEntry, locEntry) {
  const enPlural = isPluralObject(enEntry);
  const locPlural = isPluralObject(locEntry);
  if (enPlural !== locPlural) return true;
  if (enPlural) {
    const forms = Object.keys(locEntry).sort();
    if (forms.length !== 2 || forms[0] !== 'one' || forms[1] !== 'other') return true;
    return Object.values(locEntry).some((v) => typeof v !== 'string');
  }
  return typeof locEntry !== 'string';
}

function checkCatalogues({ dir, glossaryPath, doNotTranslateKeys = [], sourceLocale = 'en' }) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  const sourceRaw = fs.readFileSync(path.join(dir, `${sourceLocale}.json`), 'utf8');
  const source = parseCatalogueRaw(sourceRaw).obj;
  const glossary = readGlossary(glossaryPath);
  const keepEnglishTerms = glossary.filter((r) => r.rule === 'keep_english').map((r) => r.term_en);
  const doNotTranslate = new Set(doNotTranslateKeys);
  const findings = [];

  const push = (locale, key, code, message) => {
    findings.push({ locale, key, code, severity: severityFor(code), message });
  };

  for (const file of files) {
    const locale = path.basename(file, '.json');
    if (locale === sourceLocale) continue;
    const rawText = fs.readFileSync(path.join(dir, file), 'utf8');
    const { obj: loc, counts } = parseCatalogueRaw(rawText);

    // DUPLICATE_KEY: one finding per extra copy; first copy used below.
    for (const [key, count] of counts) {
      for (let i = 1; i < count; i += 1) {
        push(locale, key, 'DUPLICATE_KEY', `Key "${key}" appears ${count} times in the raw file; the first copy is used`);
      }
    }

    for (const key of Object.keys(loc)) {
      const locEntry = loc[key];
      if (!(key in source)) {
        push(locale, key, 'STALE_KEY', 'Key does not exist in English (stale export row)');
        if (hasWhitespaceIssue(locEntry)) push(locale, key, 'WHITESPACE', 'Value starts or ends with whitespace');
        continue;
      }
      const enEntry = source[key];

      if (isPluralShapeBad(enEntry, locEntry)) {
        push(locale, key, 'PLURAL_SHAPE', 'English and the translation disagree on string vs plural object, or the plural forms are not exactly one/other');
        continue; // skip the remaining checks for this key
      }

      if (hasWhitespaceIssue(locEntry)) {
        push(locale, key, 'WHITESPACE', 'Value starts or ends with whitespace');
      }

      const pairs = alignedPairs(enEntry, locEntry);
      const badForms = pairs.filter(({ enText, locText }) => !setsEqual(tokenSet(enText), tokenSet(locText)));
      if (badForms.length > 0) {
        const detail = badForms
          .map(({ form, enText, locText }) => {
            const label = form ? `${form}: ` : '';
            const enT = [...tokenSet(enText)].sort().join(', ') || '(none)';
            const locT = [...tokenSet(locText)].sort().join(', ') || '(none)';
            return `${label}English has ${enT}; ${locale} has ${locT}`;
          })
          .join('; ');
        push(locale, key, 'PLACEHOLDER_MISMATCH', detail);
      }

      if (!doNotTranslate.has(key)) {
        const untranslated = pairs.some(({ enText, locText }) => locText === enText && !isOnlyUntranslatable(enText, keepEnglishTerms));
        if (untranslated) {
          push(locale, key, 'UNTRANSLATED', 'Translation is exactly the same as English');
        }
        const violation = findGlossaryViolation(enEntry, locEntry, locale, glossary);
        if (violation) {
          push(locale, key, 'GLOSSARY_VIOLATION', `Approved term missing: ${violation}`);
        }
      }
    }

    for (const key of Object.keys(source)) {
      if (!(key in loc)) {
        push(locale, key, 'MISSING_KEY', 'Key exists in English but is missing in this locale');
      }
    }
  }

  return findings;
}

module.exports = { ERROR_CODES, WARNING_CODES, checkCatalogues, readGlossary, parseCatalogueRaw };
