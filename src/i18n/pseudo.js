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

// TODO (I5): implement. The starter returns the text unchanged.
function pseudo(text) {
  return text;
}

module.exports = { PSEUDO_MAP, pseudo };
