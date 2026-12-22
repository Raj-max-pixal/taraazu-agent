// No user-visible English may be written straight into the screens. Run with:  node --test
// See scripts/find-hardcoded.js for what this can and cannot detect.

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { scanProject } = require('../scripts/find-hardcoded');

test('screens and App.js use t() for every visible string', () => {
  const hits = scanProject(path.join(__dirname, '..')).map((h) => `${h.file}:${h.line}  ${h.text}`);
  assert.deepEqual(hits, []);
});
