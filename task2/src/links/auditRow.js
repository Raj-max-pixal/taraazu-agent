// Converts a route object into one flat CSV row for results/link_audit.csv
// and for the golden test. This file is complete; do not change it.

const AUDIT_COLUMNS = ['screen', 'pickup_id', 'ward', 'stars', 'date', 'agent_code', 'ref_code', 'slot', 'lang', 'reason'];

const PARAM_TO_COLUMN = {
  pickupId: 'pickup_id',
  ward: 'ward',
  stars: 'stars',
  date: 'date',
  agentCode: 'agent_code',
  refCode: 'ref_code',
  slot: 'slot',
  lang: 'lang',
  reason: 'reason',
};

function toAuditRow(route) {
  const row = {};
  for (const col of AUDIT_COLUMNS) row[col] = '';
  if (!route || typeof route !== 'object') return row;
  row.screen = route.screen ? String(route.screen) : '';
  const params = route.params && typeof route.params === 'object' ? route.params : {};
  for (const [key, value] of Object.entries(params)) {
    const col = PARAM_TO_COLUMN[key];
    if (col && value !== null && value !== undefined) row[col] = String(value);
  }
  return row;
}

module.exports = { AUDIT_COLUMNS, toAuditRow };
