// Finds user-visible English text written straight into screens instead of t('...').
// This file is complete. It is used by test/hardcoded.test.js and can be run alone:
//
//   node scripts/find-hardcoded.js
//
// It is a simple scanner, not a full JavaScript parser. It looks for:
//   1. JSX text that contains a Latin letter, e.g. <Text>Add item</Text>
//   2. placeholder / title / label / accessibilityLabel / accessibilityHint props with a quoted string
//   3. Alert.alert('...') with a quoted string
// It cannot see text in plain JavaScript objects or template strings. Use the
// pseudo-locale to find those. Add the comment  i18n-ignore  on a line to skip it
// (only for text that users never see).

const fs = require('node:fs');
const path = require('node:path');

const JSX_TEXT = /(?<![=\-/])>(?!=)([^<>{}();=]+)(?=[<{])/g;
const STRING_PROP = /\b(placeholder|title|label|accessibilityLabel|accessibilityHint)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
const ALERT = /Alert\.alert\(\s*(?:"([^"]*)"|'([^']*)')/g;

function lineAt(text, index) {
  return text.slice(0, index).split('\n').length;
}

function findHardcoded(source) {
  const lines = source.split('\n');
  const hits = [];
  const push = (index, found) => {
    const line = lineAt(source, index);
    if (/i18n-ignore/.test(lines[line - 1] || '')) return;
    hits.push({ line, text: found.trim() });
  };
  for (const m of source.matchAll(JSX_TEXT)) {
    if (/[A-Za-z]/.test(m[1])) push(m.index, m[1]);
  }
  for (const m of source.matchAll(STRING_PROP)) {
    const value = m[2] !== undefined ? m[2] : m[3];
    if (/[A-Za-z]/.test(value)) push(m.index, `${m[1]}="${value}"`);
  }
  for (const m of source.matchAll(ALERT)) {
    const value = m[1] !== undefined ? m[1] : m[2];
    if (/[A-Za-z]/.test(value)) push(m.index, `Alert.alert('${value}')`);
  }
  return hits.sort((a, b) => a.line - b.line);
}

function screenFiles(root) {
  const dir = path.join(root, 'src', 'screens');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => path.join(dir, f)) : [];
  const app = path.join(root, 'App.js');
  if (fs.existsSync(app)) files.push(app);
  return files;
}

function scanProject(root) {
  const results = [];
  for (const file of screenFiles(root)) {
    for (const hit of findHardcoded(fs.readFileSync(file, 'utf8'))) {
      results.push({ file: path.relative(root, file).replace(/\\/g, '/'), ...hit });
    }
  }
  return results;
}

module.exports = { findHardcoded, scanProject };

if (require.main === module) {
  const results = scanProject(path.join(__dirname, '..'));
  for (const r of results) console.log(`${r.file}:${r.line}  ${r.text}`);
  console.log(results.length === 0 ? 'No hard-coded text found.' : `${results.length} hard-coded strings found.`);
  process.exitCode = results.length === 0 ? 0 : 1;
}
