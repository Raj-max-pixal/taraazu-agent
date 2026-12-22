# Notes from the volunteer translators

Taraazu Dry Waste Co-operative (fictional). Volunteer translation team, sent to the app team on 5 Dec 2026. Names removed.

We translated the English file `en.json` in a shared spreadsheet and exported it to `gu.json` and `hi.json`. Please read these notes before you change the files.

## About the export

1. **Duplicate rows.** When we edit a row, the spreadsheet keeps the old row and the export adds it again at the **end** of the file. So if a key appears twice, the **first** one is our latest translation. Please delete the later copies.
2. **Removed features.** A few rows are left over from features that were dropped (photos of the waste, a weather line, a GST line on receipts). Delete any key that English no longer has.
3. **Spaces.** Some cells had a space before or after the text by mistake. Please trim them.
4. **Placeholders.** We know some `{...}` placeholders got damaged. Rules for us: never translate or retype the word inside `{ }`. Where a placeholder was damaged, put back the English placeholder name; the order of words in our sentence is correct. `%s` was the old app's style; the new name is in English.

## Corrections we can give you now

| Locale | Key | Correct value |
| --- | --- | --- |
| gu | `today.stops_count` | `one`: `{count} સ્ટોપ` and `other`: `{count} સ્ટોપ` |
| gu | `pickup.items_count` | `one`: `{count} વસ્તુ` and `other`: `{count} વસ્તુઓ` |
| gu | `today.done_count` | `other` should be `{count} પિકઅપ પૂરા` (the number was lost) |
| hi | `today.done_count` | `other`: `{count} पिकअप पूरे` (keep `one` as it is) |

## Things that are correct, please do not "fix"

- In Hindi, "yesterday" and "tomorrow" are both **कल**. Agents understand it from the date next to it.
- `UPI`, `PET` and the brand name `Taraazu` stay in Latin letters in every language.
- The Gujarati word for newspaper that households use is **છાપાં**. The glossary is the final word on such terms.

## What we need from you

We are not finished. Please send us one list (CSV) of everything that still needs a translator: keys that are missing, rows that are still in English, and rows that do not follow the glossary. For each one give us the locale, the key, the English text, the problem and the current value. We will reply within a week. Please do **not** fill the gaps with machine translation; agents read these screens while handling cash.
