# Taraazu Agent - language and formatting rules (v1.0)

Taraazu Dry Waste Co-operative (fictional), Surat. Owner: app team. Agreed with the field supervisors on 2 Dec 2026.

Agents choose a language (English, Gujarati or Hindi) and a digit style (Latin `1 2 3` or local digits) in Settings. These rules decide how every word, number and date appears. The tests in `test/` follow them exactly.

- Section A: formatting money, weights and dates (F0 to F8) - `src/format/index.js`
- Section B: the translation function `t()` (I1 to I6) - `src/i18n/index.js` and `src/i18n/pseudo.js`
- Section C: the catalogue checker - `src/i18n/checkCatalogues.js`
- Section D: screens and layout

---

## A. Formatting

**F0 No Intl, no toLocale\*.** Do not use `Intl`, `toLocaleString`, `toLocaleDateString` or `toLocaleTimeString` anywhere in `src/format` or `src/i18n`. Agents use phones from 2016 to 2025; older Android versions print Indian numbers differently. Write the logic yourself. (`test/no-intl.test.js` checks this.)

**F1 Units of storage.** Money is always an integer number of **paise**. Weight is always an integer number of **grams**. If a formatter gets anything else (a decimal, `NaN`, a string, a negative weight), it returns `—` (an em dash) and never throws.

**F2 Digits.** When the setting is `native`, replace every ASCII digit 0-9 in the final text with the locale's digit (`src/i18n/digits.js`): Gujarati ૦-૯, Devanagari ०-९ for Hindi. English and the pseudo-locale always keep Latin digits. Commas, full stops, `₹` and `-` never change.

**F3 Indian grouping.** Group whole numbers the Indian way: the last 3 digits, then groups of 2. `1234` becomes `1,234`; `12345678` becomes `1,23,45,678`.

**F4 Money: `formatMoney(paise)`.** `₹` + grouped rupees + `.` + exactly two digits of paise. Negative amounts start with `-` before the `₹`.
- `0` gives `₹0.00`; `5` gives `₹0.05`; `12345678` gives `₹1,23,456.78`; `-125000` gives `-₹1,250.00`.

**F5 Short money: `formatMoneyShort(paise)`** (summary lines only).
1. Round to whole rupees, half up (50 paise goes up). If the result is below 1,00,000 rupees, show it grouped with no paise: `₹45,321`.
2. Otherwise show lakh with one decimal: tenths of a lakh = paise / 10,00,000, rounded half up. If that is 1000 or more (100 lakh), use crore instead: tenths of a crore = paise / 10,00,00,000, rounded half up.
3. Drop `.0`: `₹1 lakh`, `₹1.2 lakh`, `₹2 crore`. The unit word comes from the catalogue (`unit.lakh`, `unit.crore`), after one space.
4. Negative amounts start with `-`. Use integer arithmetic. `₹99,999.50` becomes `₹1 lakh`, and 99.96 lakh becomes `₹1 crore`.

**F6 Weight: `formatWeight(grams)`.**
- Below 1000 g: the number of grams, a space, and `unit.g`: `850 g`.
- From 1000 g: kilograms with exactly one decimal, rounded half up on the tenths, a space, and `unit.kg`: `1.0 kg`, `1.3 kg` (1250 g), `2.0 kg` (1950 g). Group the whole part (F3): `1,23,456.8 kg`.
- Do not use `toFixed`. `(1.95).toFixed(1)` gives `1.9`.

**F7 Dates: `formatDate('YYYY-MM-DD')`.** Day (no leading zero), a space, the short month from `month.short.1` to `month.short.12`, a space, the 4-digit year: `5 Jan 2026`, `12 दिस॰ 2026`. Anything that is not a real calendar date in that exact format returns `—`.

**F8 Relative day: `formatRelativeDay(date, today)`.** Both are `YYYY-MM-DD`. Count whole calendar days between them (treat both as UTC midnight so the phone's time zone cannot change the answer). Difference 0 gives `date.today`, -1 gives `date.yesterday`, +1 gives `date.tomorrow`; anything else gives `formatDate(date)`. It must work across months, years and 29 February.

---

## B. The translation function

`createTranslator(catalogues, locale, { digits })` returns `t(key, params)`.

**I1 Lookup.** Use the chosen locale's value. If the key is missing there, use English. If it is missing in English too, return `⟦key⟧` (U+27E6 and U+27E7 around the key). An unknown locale behaves like English. Never show a bare key name to an agent.

**I2 Parameters.** Replace `{name}` with `params.name`. Names are ASCII letters, digits and `_`.
- A missing parameter becomes `[name]` (so testers can see it). Extra parameters are ignored.
- Strings are inserted as they are (they were already formatted by the caller).
- Numbers are converted with `String(n)` and then get local digits (F2) when `digits` is `native`.

**I3 Plurals.** A catalogue value can be an object `{ "one": "...", "other": "..." }`. Choose the form with `params.count`:
- English and the pseudo-locale: `one` only when count is exactly 1.
- Gujarati and Hindi: `one` when the whole-number part of the count is 0 (so 0 and 0.5) or when count is exactly 1. Everything else is `other`. (Yes: "0 સ્ટોપ" uses the `one` form in Gujarati.)
- If `count` is missing or not a number, use `other`.
- If the locale's object lacks the chosen form, use the **whole English entry** with the English rule.
- If the locale has a plain string where English has a plural object (or the other way round), ignore the locale value and use English.

**I4 Never throw.** `t()` must not throw for any key or params value, including `undefined` and `null`.

**I5 Pseudo-locale `xx`.** Used only for testing layouts. Take the English value (after choosing the plural form with the English rule), then apply `pseudo()`, then fill the parameters. `pseudo(text)`:
1. Replace every ASCII letter **outside** `{placeholders}` using `PSEUDO_MAP` in `src/i18n/pseudo.js`.
2. Count those letters, L. Add `Math.ceil(L * 0.4)` tilde characters `~` at the end.
3. Wrap the result in `[` and `]`.

Examples: `Save` gives `[Šåṽé~~]`; `Ward {ward}` gives `[Ŵåŕð {ward}~~]`; `1 2 3` gives `[1 2 3]`.

**I6 Language names** in Settings are always written in their own script (English, ગુજરાતી, हिन्दी). They are not translated and are not in the catalogues.

---

## C. Catalogue checks

The catalogues are flat JSON files: `"screen.part": "text"` or `"key": { "one": "...", "other": "..." }`. English (`en.json`) is the source. Check every other file in the folder against it and return one finding per (locale, key, code).

| Code | Severity | Rule |
| --- | --- | --- |
| `DUPLICATE_KEY` | error | A top-level key appears more than once in the raw file. One finding per extra copy. |
| `MISSING_KEY` | warning | A key in English is missing in the locale. |
| `STALE_KEY` | error | A key in the locale does not exist in English (an old feature). |
| `PLURAL_SHAPE` | error | English and the locale disagree on string vs object, or the locale's object does not have exactly the forms `one` and `other`. Skip the remaining checks for that key. |
| `WHITESPACE` | error | Any value (any plural form) starts or ends with whitespace. |
| `PLACEHOLDER_MISMATCH` | error | For any form, the set of `{...}` tokens plus any `%s` / `%d` differs from English. `{amout}`, `{नाम}` and `%s` never match English. |
| `UNTRANSLATED` | warning | Any form is exactly the same as English, unless the English text is only `keep_english` glossary terms, digits, placeholders, spaces and punctuation (for example `UPI`). |
| `GLOSSARY_VIOLATION` | warning | See below. At most one finding per key. |

**Duplicates.** `JSON.parse` silently keeps the **last** copy of a duplicate key. Our spreadsheet export appends old rows at the end, so the **first** copy is the latest translation (see `docs/translator_notes.md`). Find duplicates by scanning the raw text: in these files every top-level key starts a line with exactly two spaces and a double quote. For every other check, use the first copy.

**Glossary** (`docs/approved_terms.csv`). For each form, remove every `{...}` from the English text. For every glossary row, look for the English term as a whole word, case-insensitive, with an optional `s` at the end (`pickup` also matches `Pickups`; `e-waste` is one term). If it is found, the translation must contain the approved text for that locale as a substring. For `keep_english` rows, the approved text is the English term itself (case-sensitive).

**do_not_translate_keys** (`docs/i18n_config.json`): skip `UNTRANSLATED` and `GLOSSARY_VIOLATION` for these keys. All other checks still apply.

**What you fix and what you do not.**
- Fix every **error** in `gu.json` and `hi.json` yourself. You do not need to read Gujarati or Hindi: the fixes are mechanical, and `docs/translator_notes.md` gives the text for the few that need it.
- Do **not** invent translations for **warnings**, and do not use a machine translator. List every warning in `reports/translation_requests.csv` for the volunteer translators. The app falls back to English for missing keys (I1), so nothing breaks while you wait.

---

## D. Screens and layout

- Every user-visible string in `src/screens/*.js` and `App.js` comes from `t()`. `test/hardcoded.test.js` finds most hard-coded text, but not text inside plain JavaScript objects or template strings. Switch to the pseudo-locale and look at every screen: any text **without** `[ ]` and accents is still hard-coded.
- Do not cut text. No fixed widths on buttons or labels that hold translated text, and no `numberOfLines={1}` on anything that can be longer in another language. Let rows wrap (`flexWrap: 'wrap'`) or stack.
- Check every screen at 360 dp width in English, Gujarati, Hindi and pseudo, with both digit settings.
