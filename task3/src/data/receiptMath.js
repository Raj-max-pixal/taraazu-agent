// Receipt arithmetic in whole paise. This file is complete and is not part of Task 3.
// Line amount for kg items = grams x paise per kg / 1000, rounded half up.
// Cash payouts are rounded to the nearest rupee (50 paise and above round up).

function lineAmountPaise(line, rate) {
  if (rate.unit === 'piece') return (line.pieces || 0) * rate.paise;
  return Math.floor(((line.grams || 0) * rate.paise + 500) / 1000);
}

function receiptTotals(lines, rates, mode) {
  const byCode = Object.fromEntries(rates.map((r) => [r.code, r]));
  const rows = lines.map((line) => {
    const rate = byCode[line.code];
    return { ...line, unit: rate.unit, ratePaise: rate.paise, amountPaise: lineAmountPaise(line, rate) };
  });
  const subtotal = rows.reduce((sum, r) => sum + r.amountPaise, 0);
  const total = mode === 'cash' ? Math.floor((subtotal + 50) / 100) * 100 : subtotal;
  return { rows, subtotal, rounding: total - subtotal, total };
}

module.exports = { lineAmountPaise, receiptTotals };
