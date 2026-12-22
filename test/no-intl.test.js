// Rule F0: no Intl or toLocale* in the formatting and translation code. Run with:  node --test

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const FORBIDDEN = /\b(Intl\s*\.|toLocaleString|toLocaleDateString|toLocaleTimeString)/;

function jsFiles(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((d) => (d.isDirectory() ? jsFiles(path.join(dir, d.name)) : d.name.endsWith('.js') ? [path.join(dir, d.name)] : []));
}

test('src/format and src/i18n do not use Intl or toLocale*', () => {
  const root = path.join(__dirname, '..', 'src');
  const offenders = [];
  for (const file of [...jsFiles(path.join(root, 'format')), ...jsFiles(path.join(root, 'i18n'))]) {
    fs.readFileSync(file, 'utf8')
      .split('\n')
      .forEach((line, i) => {
        if (FORBIDDEN.test(line) && !line.trim().startsWith('//')) offenders.push(`${path.relative(root, file)}:${i + 1}`);
      });
  }
  assert.deepEqual(offenders, []);
});
