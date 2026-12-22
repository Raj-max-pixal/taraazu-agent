// Tests for your catalogue checker and for the catalogues themselves. Run with:  node --test

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { checkCatalogues, ERROR_CODES, WARNING_CODES } = require('../src/i18n/checkCatalogues');

const root = path.join(__dirname, '..');
const config = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'i18n_config.json'), 'utf8'));
const glossaryPath = path.join(root, 'docs', 'approved_terms.csv');

// test-fixtures/small has exactly one of each problem in gu.json and none in hi.json.
const EXPECTED_SMALL = [
  'gu a.brand DUPLICATE_KEY',
  'gu a.count PLURAL_SHAPE',
  'gu a.extra STALE_KEY',
  'gu a.gone MISSING_KEY',
  'gu a.pay GLOSSARY_VIOLATION',
  'gu a.pay WHITESPACE',
  'gu a.same UNTRANSLATED',
  'gu a.title PLACEHOLDER_MISMATCH',
];

test('checker finds every planted problem in the small fixture, and nothing else', () => {
  const findings = checkCatalogues({ dir: path.join(root, 'test-fixtures', 'small'), glossaryPath, doNotTranslateKeys: [] });
  const got = findings.map((f) => `${f.locale} ${f.key} ${f.code}`).sort();
  assert.deepEqual(got, EXPECTED_SMALL);
});

test('every finding has a known code and the right severity', () => {
  const findings = checkCatalogues({ dir: path.join(root, 'test-fixtures', 'small'), glossaryPath, doNotTranslateKeys: [] });
  assert.ok(findings.length > 0, 'the checker returned no findings at all');
  for (const f of findings) {
    const expected = ERROR_CODES.includes(f.code) ? 'error' : WARNING_CODES.includes(f.code) ? 'warning' : null;
    assert.ok(expected, `unknown code ${f.code}`);
    assert.equal(f.severity, expected, `${f.code} should be ${expected}`);
    assert.equal(typeof f.message, 'string');
  }
});

test('do_not_translate_keys are skipped for UNTRANSLATED and GLOSSARY_VIOLATION', () => {
  const findings = checkCatalogues({ dir: path.join(root, 'test-fixtures', 'small'), glossaryPath, doNotTranslateKeys: ['a.same', 'a.pay'] });
  const got = findings.map((f) => `${f.key} ${f.code}`);
  assert.ok(!got.includes('a.same UNTRANSLATED'));
  assert.ok(!got.includes('a.pay GLOSSARY_VIOLATION'));
  assert.ok(got.includes('a.pay WHITESPACE'));
});

test('the real catalogues have no errors (warnings are allowed)', () => {
  const findings = checkCatalogues({
    dir: path.join(root, 'src', 'i18n', 'catalogues'),
    glossaryPath,
    doNotTranslateKeys: config.do_not_translate_keys,
  });
  const errors = findings.filter((f) => f.severity === 'error').map((f) => `${f.locale} ${f.key} ${f.code}`);
  assert.deepEqual(errors, []);
});
