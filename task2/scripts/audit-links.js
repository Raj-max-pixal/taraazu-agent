// Runs every link in data/sms_links.csv through parseLink and writes
// results/link_audit.csv, then prints a count per screen and per problem reason.
//
//   node scripts/audit-links.js
//
// This script is complete. Run it again every time you change parseLink.

const fs = require('node:fs');
const path = require('node:path');
const { parseCsv, toCsv } = require('../src/lib/csv');
const { parseLink } = require('../src/links/parseLink');
const { AUDIT_COLUMNS, toAuditRow } = require('../src/links/auditRow');

const root = path.join(__dirname, '..');
const input = path.join(root, 'data', 'sms_links.csv');
const outDir = path.join(root, 'results');
const output = path.join(outDir, 'link_audit.csv');

const links = parseCsv(fs.readFileSync(input, 'utf8'));
const rows = [];
const byScreen = {};
const byReason = {};
let crashes = 0;

for (const link of links) {
  let row;
  try {
    row = toAuditRow(parseLink(link.raw_link));
  } catch (err) {
    crashes += 1;
    row = toAuditRow({ screen: 'CRASH', params: { reason: String((err && err.message) || err).slice(0, 80) } });
  }
  rows.push({ link_id: link.link_id, ...row });
  byScreen[row.screen] = (byScreen[row.screen] || 0) + 1;
  if (row.screen === 'LinkProblem') byReason[row.reason] = (byReason[row.reason] || 0) + 1;
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(output, toCsv(rows, ['link_id', ...AUDIT_COLUMNS]), 'utf8');

console.log(`Checked ${links.length} links -> ${path.relative(root, output)}`);
console.log('By screen:', byScreen);
console.log('LinkProblem by reason:', byReason);
console.log(crashes === 0 ? 'No crashes.' : `${crashes} links made parseLink throw (screen = CRASH).`);
