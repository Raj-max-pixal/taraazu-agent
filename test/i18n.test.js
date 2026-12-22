// Behaviour of t() and pseudo() (docs/l10n_rules.md, section B). Run with:  node --test

const test = require('node:test');
const assert = require('node:assert/strict');
const { createTranslator, pluralForm, pseudo } = require('../src/i18n/index');

const cats = {
  en: {
    greet: 'Hello {name}',
    bags: { one: '{count} bag', other: '{count} bags' },
    only_en: 'Only in English',
    two: '{a} and {b}',
    weight: 'Weight {w}',
  },
  gu: {
    greet: 'નમસ્તે {name}',
    bags: { one: '{count} થેલી', other: '{count} થેલીઓ' },
    two: '{b} અને {a}',
    weight: 'વજન {w}',
  },
  hi: {
    greet: 'नमस्ते {name}',
    bags: { one: '{count} थैला' },
    weight: 'वज़न {w}',
  },
};

test('I1 uses the chosen language', () => {
  assert.equal(createTranslator(cats, 'gu')('greet', { name: 'Hetal' }), 'નમસ્તે Hetal');
});

test('I1 falls back to English when the key is missing', () => {
  assert.equal(createTranslator(cats, 'gu')('only_en'), 'Only in English');
});

test('I1 shows ⟦key⟧ when the key is missing everywhere', () => {
  assert.equal(createTranslator(cats, 'hi')('no.such.key'), '⟦no.such.key⟧');
});

test('I1 an unknown locale behaves like English', () => {
  assert.equal(createTranslator(cats, 'ta')('greet', { name: 'A' }), 'Hello A');
});

test('I2 a missing parameter shows [name] and never throws', () => {
  const t = createTranslator(cats, 'en');
  assert.equal(t('greet'), 'Hello [name]');
  assert.equal(t('greet', {}), 'Hello [name]');
  assert.equal(t('two', { a: 'x' }), 'x and [b]');
});

test('I2 extra parameters are ignored and order follows the translation', () => {
  assert.equal(createTranslator(cats, 'gu')('two', { a: 'A', b: 'B', c: 'C' }), 'B અને A');
});

test('I2 number parameters use local digits only when digits is native', () => {
  assert.equal(createTranslator(cats, 'gu', { digits: 'native' })('weight', { w: 125 }), 'વજન ૧૨૫');
  assert.equal(createTranslator(cats, 'hi', { digits: 'native' })('weight', { w: 40 }), 'वज़न ४०');
  assert.equal(createTranslator(cats, 'gu', { digits: 'latin' })('weight', { w: 125 }), 'વજન 125');
  // strings are already formatted by the caller and are inserted as they are
  assert.equal(createTranslator(cats, 'gu', { digits: 'native' })('weight', { w: '12.5 kg' }), 'વજન 12.5 kg');
  // English never changes digits
  assert.equal(createTranslator(cats, 'en', { digits: 'native' })('weight', { w: 7 }), 'Weight 7');
});

test('I3 plural rules', () => {
  assert.equal(pluralForm('en', 1), 'one');
  assert.equal(pluralForm('en', 0), 'other');
  assert.equal(pluralForm('en', 2), 'other');
  assert.equal(pluralForm('gu', 0), 'one');
  assert.equal(pluralForm('gu', 1), 'one');
  assert.equal(pluralForm('gu', 2), 'other');
  assert.equal(pluralForm('hi', 0.5), 'one');
  assert.equal(pluralForm('hi', 1.5), 'other');
  assert.equal(pluralForm('hi', undefined), 'other');
});

test('I3 plural objects pick the right form', () => {
  const en = createTranslator(cats, 'en');
  const gu = createTranslator(cats, 'gu');
  assert.equal(en('bags', { count: 1 }), '1 bag');
  assert.equal(en('bags', { count: 0 }), '0 bags');
  assert.equal(gu('bags', { count: 0 }), '0 થેલી');
  assert.equal(gu('bags', { count: 3 }), '3 થેલીઓ');
  assert.equal(gu('bags'), '[count] થેલીઓ');
});

test('I3 a missing plural form falls back to the whole English entry', () => {
  const hi = createTranslator(cats, 'hi');
  assert.equal(hi('bags', { count: 1 }), '1 थैला');
  assert.equal(hi('bags', { count: 4 }), '4 bags');
});

test('I3 a plain string where English has a plural object is ignored', () => {
  const broken = { en: cats.en, gu: { bags: '{count} થેલીઓ' } };
  assert.equal(createTranslator(broken, 'gu')('bags', { count: 2 }), '2 bags');
});

test('I4 t never throws', () => {
  const t = createTranslator(cats, 'gu');
  assert.doesNotThrow(() => t(undefined));
  assert.doesNotThrow(() => t('greet', null));
  assert.doesNotThrow(() => t('bags', { count: 'many' }));
});

test('I5 pseudo() follows the rule exactly', () => {
  assert.equal(pseudo('Save'), '[Šåṽé~~]');
  assert.equal(pseudo('Ward {ward}'), '[Ŵåŕð {ward}~~]');
  assert.equal(pseudo('1 2 3'), '[1 2 3]');
  assert.equal(pseudo(''), '[]');
  assert.equal(pseudo('Pay {amount} to {household}?'), '[Þåý {amount} ţö {household}?~~]');
});

test('I5 the xx locale shows pseudo English, then fills parameters', () => {
  const xx = createTranslator(cats, 'xx');
  assert.equal(xx('greet', { name: 'Hetal' }), '[Ĥéļļö Hetal~~]');
  assert.equal(xx('bags', { count: 2 }), '[2 ƀåĝš~~]');
  assert.equal(xx('no.such.key'), '⟦no.such.key⟧');
});
