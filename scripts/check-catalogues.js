// Runs the catalogue checker and prints a report. This file is complete.
//
//   node scripts/check-catalogues.js            check src/i18n/catalogues
//   node scripts/check-catalogues.js --csv      also write reports/catalogue_findings.csv
//
// Exit code 1 if there is any finding with severity "error".

const fs = require('node:fs');
const path = require('node:path');
const { checkCatalogues } = require('../src/i18n/checkCatalogues');
const { toCsv } = require('../src/lib/csv');

const root = path.join(__dirname, '..');
const config = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'i18n_config.json'), 'utf8'));

const findings = checkCatalogues({
  dir: path.join(root, 'src', 'i18n', 'catalogues'),
  glossaryPath: path.join(root, 'docs', 'approved_terms.csv'),
  doNotTranslateKeys: config.do_not_translate_keys,
});

const table = {};
for (const f of findings) {
  table[f.locale] = table[f.locale] || {};
  table[f.locale][f.code] = (table[f.locale][f.code] || 0) + 1;
}
for (const f of findings) console.log(`${f.severity.padEnd(7)} ${f.locale} ${f.code.padEnd(20)} ${f.key}  ${f.message || ''}`);
console.log('\nCounts by locale and code:');
console.table(table);

if (process.argv.includes('--csv')) {
  fs.mkdirSync(path.join(root, 'reports'), { recursive: true });
  const out = path.join(root, 'reports', 'catalogue_findings.csv');
  fs.writeFileSync(out, toCsv(findings, ['locale', 'key', 'code', 'severity', 'message']), 'utf8');
  console.log(`Wrote ${path.relative(root, out)}`);
}

const errors = findings.filter((f) => f.severity === 'error').length;
console.log(`${findings.length} findings, ${errors} errors.`);
process.exitCode = errors > 0 ? 1 : 0;
