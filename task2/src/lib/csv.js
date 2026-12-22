// Small CSV reader and writer (RFC 4180 style). This file is complete.
// It keeps spaces and tabs inside fields exactly as they are, because
// the raw links in data/sms_links.csv sometimes start or end with them.

function parseCsv(text) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  if (rows.length === 0) return [];
  const header = rows[0];
  return rows.slice(1).map((cells) => {
    const obj = {};
    header.forEach((name, idx) => {
      obj[name] = cells[idx] === undefined ? '' : cells[idx];
    });
    return obj;
  });
}

function quote(value) {
  const s = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(s) || s !== s.trim()) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

function toCsv(objects, columns) {
  const lines = [columns.map(quote).join(',')];
  for (const obj of objects) lines.push(columns.map((c) => quote(obj[c])).join(','));
  return lines.join('\n') + '\n';
}

module.exports = { parseCsv, toCsv };
