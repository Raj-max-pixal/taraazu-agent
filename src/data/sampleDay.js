// One sample working day for agent AG-0417 in ward W07 (synthetic, fictional).
// The screens read from here. Money is in paise, weight in grams.

module.exports = {
  agent: { code: 'AG-0417', firstName: 'Hetal' },
  today: '2026-12-12',
  routeDate: '2026-12-12',
  ward: 'W07',
  wardMonthTotalPaise: 48236500,
  syncPending: 3,
  stops: [
    { id: 'S1', household: 'Flat 302, Block B', slot: 'morning', status: 'done', grams: 14250, paidPaise: 18400 },
    { id: 'S2', household: 'House 14, Lane 3', slot: 'morning', status: 'done', grams: 6800, paidPaise: 9100 },
    { id: 'S3', household: 'Shop 6, Market Row', slot: 'morning', status: 'skipped', grams: 0, paidPaise: 0 },
    { id: 'S4', household: 'Flat 11, Block D', slot: 'afternoon', status: 'pending', grams: 0, paidPaise: 0 },
    { id: 'S5', household: 'House 2, Lane 7', slot: 'afternoon', status: 'pending', grams: 0, paidPaise: 0 },
    { id: 'S6', household: 'Office 4, Station Road', slot: 'evening', status: 'pending', grams: 0, paidPaise: 0 },
  ],
  pickup: {
    receiptNo: 'TZ-R-26-004117',
    household: 'Flat 302, Block B',
    ward: 'W07',
    date: '2026-12-12',
    mode: 'cash',
    lines: [
      { code: 'NP', grams: 12450 },
      { code: 'CB', grams: 3250 },
      { code: 'PET', grams: 850 },
      { code: 'ALU', grams: 1100 },
      { code: 'GLS', pieces: 14 },
    ],
  },
  rates: {
    effectiveFrom: '2026-12-01',
    updatedOn: '2026-12-11',
    items: [
      { code: 'NP', unit: 'kg', paise: 1400 },
      { code: 'CB', unit: 'kg', paise: 935 },
      { code: 'PET', unit: 'kg', paise: 1650 },
      { code: 'HDP', unit: 'kg', paise: 1150 },
      { code: 'ALU', unit: 'kg', paise: 9500 },
      { code: 'IRN', unit: 'kg', paise: 2600 },
      { code: 'GLS', unit: 'piece', paise: 100 },
      { code: 'EWS', unit: 'piece', paise: 2500 },
    ],
  },
};
