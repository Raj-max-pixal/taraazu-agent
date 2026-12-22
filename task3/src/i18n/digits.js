// Digit sets (rule F2 in docs/l10n_rules.md). This file is complete.
// "native" digits: Gujarati U+0AE6 to U+0AEF, Devanagari U+0966 to U+096F.
// English and the pseudo-locale always use Latin digits.

const DIGITS = Object.freeze({
  en: '0123456789',
  xx: '0123456789',
  gu: '૦૧૨૩૪૫૬૭૮૯',
  hi: '०१२३४५६७८९',
});

module.exports = { DIGITS };
