// Rule-by-rule tests for parseLink. Run with:  node --test
// Most of these fail on the starter code. Make them pass without editing this file.

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseLink } = require('../src/links/parseLink');
const { PARAM_KEYS, PROBLEM_REASONS } = require('../src/links/screens');

const P = (reason) => ({ screen: 'LinkProblem', params: { reason } });

test('L5 a clean pickup link opens PickupStatus', () => {
  assert.deepEqual(parseLink('https://taraazu.example/p/TZ-310004'), {
    screen: 'PickupStatus',
    params: { pickupId: 'TZ-310004', lang: null },
  });
});

test('L1 never throws, even for text that is not a link', () => {
  for (const input of ['', '   ', 'hello', 'https://', '://', '%%%', null, undefined, 42, {}, []]) {
    assert.doesNotThrow(() => parseLink(input), `parseLink threw for ${JSON.stringify(input)}`);
  }
});

test('L1 empty input and blank text give reason "empty"', () => {
  assert.deepEqual(parseLink(''), P('empty'));
  assert.deepEqual(parseLink(' \t\n '), P('empty'));
  assert.deepEqual(parseLink(null), P('empty'));
  assert.deepEqual(parseLink(undefined), P('empty'));
});

test('L1 trims spaces, SMS punctuation and angle brackets', () => {
  const expected = { screen: 'PickupStatus', params: { pickupId: 'TZ-310004', lang: null } };
  assert.deepEqual(parseLink('  https://taraazu.example/p/TZ-310004.  '), expected);
  assert.deepEqual(parseLink('(https://taraazu.example/p/TZ-310004),'), expected);
  assert.deepEqual(parseLink('<https://taraazu.example/p/TZ-310004>'), expected);
  assert.deepEqual(parseLink('​https://taraazu.example/p/TZ-310004﻿'), expected);
});

test('L1 a link typed without https:// still works for Taraazu hosts only', () => {
  assert.equal(parseLink('taraazu.example/rates/W03').screen, 'RateCard');
  assert.equal(parseLink('WWW.taraazu.example/p/TZ-310004').screen, 'PickupStatus');
  assert.deepEqual(parseLink('pay-now.test/p/TZ-310004'), P('malformed'));
});

test('L1 links longer than 512 characters are rejected', () => {
  const long = 'https://taraazu.example/p/TZ-310004?' + 'x'.repeat(600);
  assert.deepEqual(parseLink(long), P('too_long'));
});

test('L2 only the exact Taraazu hosts are trusted', () => {
  assert.deepEqual(parseLink('https://taraazu.example.pay-now.test/p/TZ-310004'), P('foreign_host'));
  assert.deepEqual(parseLink('https://pay-now.test/taraazu.example/p/TZ-310004'), P('foreign_host'));
  assert.deepEqual(parseLink('https://taraazu.example@pay-now.test/p/TZ-310004'), P('foreign_host'));
  assert.deepEqual(parseLink('https://cdn.taraazu.example/p/TZ-310004'), P('foreign_host'));
  assert.equal(parseLink('https://www.taraazu.example/p/TZ-310004').screen, 'PickupStatus');
});

test('L3 route words are case-insensitive; extra and trailing slashes are ignored', () => {
  assert.equal(parseLink('https://taraazu.example/P/TZ-310004/').screen, 'PickupStatus');
  assert.equal(parseLink('https://taraazu.example//rates//W03').screen, 'RateCard');
  assert.deepEqual(parseLink('https://taraazu.example/p/TZ%2D310004').params.pickupId, 'TZ-310004');
});

test('L3 unknown paths and unknown actions give "unknown_path"', () => {
  assert.deepEqual(parseLink('https://taraazu.example/pickup/TZ-310004'), P('unknown_path'));
  assert.deepEqual(parseLink('https://taraazu.example/p/TZ-310004/share'), P('unknown_path'));
  assert.deepEqual(parseLink('https://taraazu.example/rates/W03/old'), P('unknown_path'));
});

test('L4 tracking parameters and fragments are ignored; first value wins', () => {
  assert.deepEqual(parseLink('https://taraazu.example/p/TZ-310004?utm_source=sms&fbclid=abc#x'), {
    screen: 'PickupStatus',
    params: { pickupId: 'TZ-310004', lang: null },
  });
  assert.equal(parseLink('https://taraazu.example/p/TZ-310004/rate?s=2&s=4').params.stars, 2);
});

test('L5 pickup id forms', () => {
  assert.equal(parseLink('https://taraazu.example/p/tz-310004').params.pickupId, 'TZ-310004');
  assert.equal(parseLink('https://taraazu.example/p/TZ310004').params.pickupId, 'TZ-310004');
  assert.equal(parseLink('https://taraazu.example/p/310004').params.pickupId, 'TZ-310004');
  assert.deepEqual(parseLink('https://taraazu.example/p/TZ-31000'), P('bad_pickup_id'));
  assert.deepEqual(parseLink('https://taraazu.example/p/TZ-3100045'), P('bad_pickup_id'));
  assert.deepEqual(parseLink('https://taraazu.example/p'), P('bad_pickup_id'));
});

test('L6 stars and dates are optional hints', () => {
  assert.deepEqual(parseLink('https://taraazu.example/p/TZ-310004/rate?s=5'), {
    screen: 'RatePickup',
    params: { pickupId: 'TZ-310004', stars: 5, lang: null },
  });
  assert.equal(parseLink('https://taraazu.example/p/TZ-310004/rate?s=0').params.stars, null);
  assert.equal(parseLink('https://taraazu.example/p/TZ-310004/rate?s=3.0').params.stars, null);
  assert.deepEqual(parseLink('https://taraazu.example/p/TZ-310004/reschedule?d=2028-02-29'), {
    screen: 'Reschedule',
    params: { pickupId: 'TZ-310004', date: '2028-02-29', lang: null },
  });
  assert.equal(parseLink('https://taraazu.example/p/TZ-310004/reschedule?d=2027-02-29').params.date, null);
  assert.equal(parseLink('https://taraazu.example/p/TZ-310004/reschedule?d=29-02-2028').params.date, null);
});

test('L7 wards and agent codes', () => {
  assert.deepEqual(parseLink('https://taraazu.example/rates/3'), {
    screen: 'RateCard',
    params: { ward: 'W03', lang: null },
  });
  assert.deepEqual(parseLink('https://taraazu.example/rates/W0'), P('unknown_ward'));
  assert.deepEqual(parseLink('https://taraazu.example/rates/W003'), P('unknown_ward'));
  assert.deepEqual(parseLink('https://taraazu.example/rates'), { screen: 'RateCard', params: { ward: null, lang: null } });
  assert.deepEqual(parseLink('https://taraazu.example/agent/Ag-7310'), {
    screen: 'AgentProfile',
    params: { agentCode: 'AG-7310', lang: null },
  });
  assert.deepEqual(parseLink('https://taraazu.example/agent/AG-731'), P('bad_agent_code'));
});

test('L8 referral and booking links', () => {
  assert.deepEqual(parseLink('https://taraazu.example/join?ref=m3vq7z'), {
    screen: 'Referral',
    params: { refCode: 'M3VQ7Z', lang: null },
  });
  assert.equal(parseLink('https://taraazu.example/join?ref=M3VQ1Z').params.refCode, null);
  assert.deepEqual(parseLink('https://taraazu.example/book?ward=w3&slot=AFTERNOON'), {
    screen: 'BookPickup',
    params: { ward: 'W03', slot: 'afternoon', lang: null },
  });
  assert.deepEqual(parseLink('https://taraazu.example/book?ward=W40'), {
    screen: 'BookPickup',
    params: { ward: null, slot: null, lang: null },
  });
});

test('L9 lang is passed on only when it is en, gu or hi', () => {
  assert.equal(parseLink('https://taraazu.example/?lang=HI').params.lang, 'hi');
  assert.equal(parseLink('https://taraazu.example/rates/W03?lang=ta').params.lang, null);
  assert.equal(parseLink('https://taraazu.example/rates/W03?Lang=gu').params.lang, null);
});

test('L10 short links on tzu.example', () => {
  assert.deepEqual(parseLink('https://tzu.example/310004'), {
    screen: 'PickupStatus',
    params: { pickupId: 'TZ-310004', lang: null },
  });
  assert.deepEqual(parseLink('https://tzu.example/r310004?s=1'), {
    screen: 'RatePickup',
    params: { pickupId: 'TZ-310004', stars: 1, lang: null },
  });
  assert.deepEqual(parseLink('https://tzu.example/31000'), P('bad_pickup_id'));
  assert.deepEqual(parseLink('https://tzu.example/p/TZ-310004'), P('unknown_path'));
});

test('L11 legacy taraazu:// links from the 2025 app', () => {
  assert.deepEqual(parseLink('taraazu://pickup?id=7310'), P('bad_pickup_id'));
  assert.deepEqual(parseLink('taraazu://pickup?id=73104'), {
    screen: 'PickupStatus',
    params: { pickupId: 'TZ-073104', lang: null },
  });
  assert.deepEqual(parseLink('taraazu://Rate?id=310004&stars=2'), {
    screen: 'RatePickup',
    params: { pickupId: 'TZ-310004', stars: 2, lang: null },
  });
  assert.deepEqual(parseLink('taraazu://rates?ward=w3'), { screen: 'RateCard', params: { ward: 'W03', lang: null } });
  assert.deepEqual(parseLink('taraazu://rates?ward=33'), P('unknown_ward'));
  assert.deepEqual(parseLink('taraazu://home'), { screen: 'Home', params: { lang: null } });
  assert.deepEqual(parseLink('taraazu://offers'), P('unknown_path'));
});

test('L12 other schemes are refused', () => {
  for (const link of ['javascript:alert(1)', 'intent://p/TZ-310004#Intent;end', 'file:///sdcard/a.html', 'data:text/html,hi', 'ftp://taraazu.example/a']) {
    assert.deepEqual(parseLink(link), P('unsupported_scheme'), link);
  }
});

test('L13 every route has exactly the keys listed in PARAM_KEYS', () => {
  const samples = [
    'https://taraazu.example/',
    'https://taraazu.example/p/TZ-310004',
    'https://taraazu.example/p/TZ-310004/rate',
    'https://taraazu.example/p/TZ-310004/reschedule',
    'https://taraazu.example/rates',
    'https://taraazu.example/agent/AG-7310',
    'https://taraazu.example/join',
    'https://taraazu.example/book',
    'https://taraazu.example/nope',
  ];
  for (const link of samples) {
    const route = parseLink(link);
    assert.ok(PARAM_KEYS[route.screen], `unknown screen ${route.screen} for ${link}`);
    assert.deepEqual(Object.keys(route.params).sort(), [...PARAM_KEYS[route.screen]].sort(), link);
    for (const value of Object.values(route.params)) {
      assert.notEqual(value, undefined, `undefined param for ${link}`);
    }
    if (route.screen === 'LinkProblem') assert.ok(PROBLEM_REASONS.includes(route.params.reason));
  }
});

test('L13 random junk never crashes and always gives a known screen', () => {
  let seed = 7;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const alphabet = 'abcTZ-0123456789:/?#&=%.@ ​क <>()';
  for (let i = 0; i < 500; i += 1) {
    let s = rand() < 0.5 ? 'https://taraazu.example/' : '';
    const len = Math.floor(rand() * 40);
    for (let j = 0; j < len; j += 1) s += alphabet[Math.floor(rand() * alphabet.length)];
    let route;
    assert.doesNotThrow(() => {
      route = parseLink(s);
    }, `threw for ${JSON.stringify(s)}`);
    assert.ok(route && PARAM_KEYS[route.screen], `bad route for ${JSON.stringify(s)}`);
  }
});
