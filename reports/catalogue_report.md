# Catalogue checker report

Checker: `src/i18n/checkCatalogues.js`, run with `npm run check`
(`node scripts/check-catalogues.js`). The "before" run was made on the
untouched volunteer export and saved in full in
`catalogue_findings_before.csv` (48 findings, 19 errors).

## Before fixes (untouched gu.json / hi.json)

| Locale | Code | Count |
| --- | --- | --- |
| gu | DUPLICATE_KEY | 2 |
| gu | MISSING_KEY | 12 |
| gu | STALE_KEY | 3 |
| gu | PLURAL_SHAPE | 2 |
| gu | WHITESPACE | 2 |
| gu | PLACEHOLDER_MISMATCH | 3 |
| gu | UNTRANSLATED | 3 |
| gu | GLOSSARY_VIOLATION | 4 |
| hi | DUPLICATE_KEY | 1 |
| hi | MISSING_KEY | 5 |
| hi | STALE_KEY | 2 |
| hi | PLURAL_SHAPE | 1 |
| hi | WHITESPACE | 1 |
| hi | PLACEHOLDER_MISMATCH | 2 |
| hi | UNTRANSLATED | 2 |
| hi | GLOSSARY_VIOLATION | 3 |

Totals before: gu 31 findings (12 errors), hi 17 findings (7 errors).

## What was fixed, and the duplicate-key question

For every duplicated key I kept the **first** copy in the raw file and
deleted the later copies (gu `nav.rates`, gu `receipt.total_paid`, hi
`nav.settings`). That is the opposite of what `JSON.parse` does: it
silently keeps the **last** copy of a key, and the last copy here is the
old spreadsheet row, because the export appends superseded rows at the
end of the file (see `docs/translator_notes.md`). The checker therefore
scans the raw text lines (top-level keys start with exactly two spaces
and a quote) to count duplicates and build a first-copy catalogue for
every other check; `JSON.parse` alone could never even see them.

Mechanical error fixes, following the translator notes: trimmed stray
leading/trailing spaces (gu `nav.today`, gu `receipt.col_amount`, hi
`pickup.add_item`); deleted stale keys from dropped features
(gu `today.weather_note`, `pickup.photo_button`, `receipt.gst_line`;
hi `pickup.photo_button`, `receipt.gst_line`); restored damaged
placeholders without changing word order (gu `pickup.confirm`
`{amout}` → `{amount}`, gu `receipt.number` `%s` → `{number}`, gu
`today.done_count` other form regained its `{count}`, hi
`today.greeting` `{नाम}` → `{name}`, hi `today.total_weight`
`{wieght}` → `{weight}`); and completed the broken plural shapes using
the corrections in the translator notes (gu `today.stops_count`,
gu `pickup.items_count`, hi `today.done_count`). No missing key was
filled in and no warning value was changed.

## After fixes

| Locale | Code | Count |
| --- | --- | --- |
| gu | DUPLICATE_KEY | 0 |
| gu | MISSING_KEY | 12 |
| gu | STALE_KEY | 0 |
| gu | PLURAL_SHAPE | 0 |
| gu | WHITESPACE | 0 |
| gu | PLACEHOLDER_MISMATCH | 0 |
| gu | UNTRANSLATED | 3 |
| gu | GLOSSARY_VIOLATION | 4 |
| hi | DUPLICATE_KEY | 0 |
| hi | MISSING_KEY | 5 |
| hi | STALE_KEY | 0 |
| hi | PLURAL_SHAPE | 0 |
| hi | WHITESPACE | 0 |
| hi | PLACEHOLDER_MISMATCH | 0 |
| hi | UNTRANSLATED | 2 |
| hi | GLOSSARY_VIOLATION | 3 |

Totals after: gu 19 warnings (0 errors), hi 10 warnings (0 errors).
The 29 remaining warnings are listed one per row in
`translation_requests.csv` for the volunteer translators; the app falls
back to English for missing keys (rule I1), so nothing breaks meanwhile.
