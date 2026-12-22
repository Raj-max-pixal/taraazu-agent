# Taraazu Agent — Gujarati and Hindi readiness (Torodo Task 3)

Taraazu Agent is a fictional Expo app for collection agents. This repo
adds a catalogue checker that blocks broken translations, fixes the
Gujarati/Hindi catalogues, rewrites `t()` with plurals and a
pseudo-locale, formats money/weights/dates with integer arithmetic
only, removes hard-coded English, and proves the screens at phone
width in four language settings. All data is synthetic.

## How to run

You need Node.js 22 or newer.

**Tests, checker and hard-coded scan (no `npm install` needed):**

```
npm test            # 87 tests, all passing
npm run check       # catalogue checker on src/i18n/catalogues (0 errors)
npm run hardcoded   # scans screens for hard-coded English
```

`npm run check -- --csv` also writes the findings to
`reports/catalogue_findings.csv` (the untouched-export run is saved as
`reports/catalogue_findings_before.csv`). The checker exits non-zero
when it finds an error, so a damaged placeholder such as `{amout}`
instead of `{amount}` (`PLACEHOLDER_MISMATCH`) fails CI before it can
reach an agent's phone.

**The app:**

```
npm install
npx expo start   # then press w for the web build, or scan the QR code with Expo Go
```

In **Settings** (bottom tab) choose English / ગુજરાતી / हिन्दी /
Pseudo (testing) and Latin or local digits. The pseudo-locale wraps
every translated string in `[accents~~]`, so anything still hard-coded
stands out immediately.

## Catalogue findings: before / after

Counts per locale and code (`npm run check`). Full detail:
`reports/catalogue_report.md` and `reports/catalogue_findings_before.csv`.

| Locale | Code | Before | After |
| --- | --- | --- | --- |
| gu | DUPLICATE_KEY | 2 | 0 |
| gu | MISSING_KEY | 12 | 12 |
| gu | STALE_KEY | 3 | 0 |
| gu | PLURAL_SHAPE | 2 | 0 |
| gu | WHITESPACE | 2 | 0 |
| gu | PLACEHOLDER_MISMATCH | 3 | 0 |
| gu | UNTRANSLATED | 3 | 3 |
| gu | GLOSSARY_VIOLATION | 4 | 4 |
| hi | DUPLICATE_KEY | 1 | 0 |
| hi | MISSING_KEY | 5 | 5 |
| hi | STALE_KEY | 2 | 0 |
| hi | PLURAL_SHAPE | 1 | 0 |
| hi | WHITESPACE | 1 | 0 |
| hi | PLACEHOLDER_MISMATCH | 2 | 0 |
| hi | UNTRANSLATED | 2 | 2 |
| hi | GLOSSARY_VIOLATION | 3 | 3 |

Totals: before 48
findings / 19 errors; after 29 warnings / **0 errors**. The 29 remaining
warnings are listed in `reports/translation_requests.csv` for the
volunteer translators — no missing key was filled in or guessed.

## Screenshots (360 dp wide)

Today, Pickup and Receipt in English, Gujarati with local digits,
Hindi and pseudo:

| Screen | English | Gujarati (native digits) | Hindi | Pseudo |
| --- | --- | --- | --- | --- |
| Today | [today_en.png](docs/screenshots/today_en.png) | [today_gu_native.png](docs/screenshots/today_gu_native.png) | [today_hi.png](docs/screenshots/today_hi.png) | [today_xx.png](docs/screenshots/today_xx.png) |
| Pickup | [pickup_en.png](docs/screenshots/pickup_en.png) | [pickup_gu_native.png](docs/screenshots/pickup_gu_native.png) | [pickup_hi.png](docs/screenshots/pickup_hi.png) | [pickup_xx.png](docs/screenshots/pickup_xx.png) |
| Receipt | [receipt_en.png](docs/screenshots/receipt_en.png) | [receipt_gu_native.png](docs/screenshots/receipt_gu_native.png) | [receipt_hi.png](docs/screenshots/receipt_hi.png) | [receipt_xx.png](docs/screenshots/receipt_xx.png) |

Settings screens (language chips wrap instead of running off-screen):
[settings_en.png](docs/screenshots/settings_en.png),
[settings_gu_native.png](docs/screenshots/settings_gu_native.png),
[settings_hi.png](docs/screenshots/settings_hi.png),
[settings_xx.png](docs/screenshots/settings_xx.png)

Before/after layout pairs in the pseudo-locale (clipped → fixed):
[pickup_xx_before.png](docs/screenshots/pickup_xx_before.png) →
[pickup_xx_after.png](docs/screenshots/pickup_xx_after.png),
[receipt_xx_before.png](docs/screenshots/receipt_xx_before.png) →
[receipt_xx_after.png](docs/screenshots/receipt_xx_after.png),
[settings_xx_before.png](docs/screenshots/settings_xx_before.png) →
[settings_xx_after.png](docs/screenshots/settings_xx_after.png)

## What changed

- **Catalogue checker** (`src/i18n/checkCatalogues.js`): scans the raw
  files for duplicate keys (keeping the **first** copy, because the
  spreadsheet export appends old rows at the end — `JSON.parse` alone
  keeps the last copy and can never see duplicates), then checks every
  key against English for stale/missing keys, plural shapes, stray
  whitespace, placeholder sets (`{...}` plus `%s`/`%d`), untranslated
  values and approved-glossary terms. One finding per (locale, key, code).
- **Fixed every error** in `gu.json`/`hi.json` mechanically (trimmed
  spaces, deleted stale dropped-feature keys and later duplicates,
  restored `{amount}`/`{number}`/`{name}`/`{weight}` and the lost
  `{count}`, completed plural shapes per the translator notes). Warnings
  were left untouched and written to `reports/translation_requests.csv`.
- **`t()` / `pluralForm()` / `pseudo()`** (`src/i18n/index.js`,
  `pseudo.js`): English fallback, then `⟦key⟧` when missing everywhere;
  missing parameters show `[name]` instead of crashing; number
  parameters get Gujarati/Devanagari digits when `native` is set;
  Gujarati/Hindi use the `one` plural form for 0 and 0.5 as well as 1
  (so `t('today.stops_count', {count: 0})` is "0 stops" in English but
  the `one` form "0 સ્ટોપ" in Gujarati). The `xx` pseudo-locale maps
  letters outside placeholders and pads with ~40% `~`.
- **Formatters** (`src/format/index.js`): whole-paise/whole-gram inputs
  only, Indian grouping by hand, half-up rounding with integer
  arithmetic — `formatWeight(1950)` is `2.0 kg`, where the old
  fractional rounding gave `1.9`. No `Intl`/`toLocale*` anywhere (F0).
- **Removed hard-coded English** from all screens, including the two
  the scanner cannot see: the Today status labels (plain object →
  `today.status.*` keys) and the Pickup payment confirmation
  (template string → `pickup.confirm` key).
- **Layout fixes at 360 dp:** removed fixed button widths and
  `numberOfLines={1}` on translatable text (Save-and-pay button,
  receipt total, tab labels), wrapping Settings chips, and roomier
  receipt table columns, so nothing is clipped in pseudo or Indic text.

## Self-check notes

- Duplicate keys: first copy kept (latest translation); `JSON.parse`
  keeps the last (oldest) copy instead, which is why the checker scans
  raw lines.
- Missing translations were left missing for the translators; the app
  falls back to English (I1), visible in a few screenshots.
- In pseudo screenshots the only unbracketed text is data (household
  addresses, agent/ward codes, entered numerals) and the Settings
  language names, which rule I6 requires in their own script.
