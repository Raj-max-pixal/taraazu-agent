// Pseudo-localisation (rule I5 in docs/l10n_rules.md).
//
// pseudo('Save')         -> '[Šåṽé~~]'
// pseudo('Ward {ward}')  -> '[Ŵåŕð {ward}~~]'
//
// Every A-Z / a-z letter outside {placeholders} is swapped using PSEUDO_MAP,
// the text is padded with '~' (40% of the number of letters, rounded up)
// and wrapped in [ ]. It makes untranslated and truncated text easy to spot.

const PSEUDO_MAP = {
  a: 'å', b: 'ƀ', c: 'ç', d: 'ð', e: 'é', f: 'ƒ', g: 'ĝ', h: 'ĥ', i: 'î', j: 'ĵ', k: 'ķ', l: 'ļ', m: 'ṁ',
  n: 'ñ', o: 'ö', p: 'þ', q: 'ǫ', r: 'ŕ', s: 'š', t: 'ţ', u: 'û', v: 'ṽ', w: 'ŵ', x: 'ẋ', y: 'ý', z: 'ž',
  A: 'Å', B: 'Ɓ', C: 'Ç', D: 'Ð', E: 'É', F: 'Ƒ', G: 'Ĝ', H: 'Ĥ', I: 'Î', J: 'Ĵ', K: 'Ķ', L: 'Ļ', M: 'Ṁ',
  N: 'Ñ', O: 'Ö', P: 'Þ', Q: 'Ǫ', R: 'Ŕ', S: 'Š', T: 'Ţ', U: 'Û', V: 'Ṽ', W: 'Ŵ', X: 'Ẋ', Y: 'Ý', Z: 'Ž',
};

// Replaces ASCII letters outside {...} placeholders using PSEUDO_MAP, counts
// those letters, appends about 40% as many '~' characters and wraps in [ ].
function pseudo(text) {
  const source = typeof text === 'string' ? text : '';
  let letters = 0;
  const mapped = source.replace(/\{[^{}]*\}|[A-Za-z]/g, (chunk) => {
    if (chunk.startsWith('{')) return chunk; // placeholder: leave untouched
    letters += 1;
    return PSEUDO_MAP[chunk] || chunk;
  });
  return `[${mapped}${'~'.repeat(Math.ceil(letters * 0.4))}]`;
}

module.exports = { PSEUDO_MAP, pseudo };
