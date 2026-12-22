# Taraazu Home - link rules (v2.1)

Taraazu Dry Waste Co-operative (fictional), Surat. Owner: app team. Agreed with support on 20 Nov 2026.

These rules decide which screen opens for a link. `parseLink(raw)` must follow them exactly. Rule numbers (L1 to L15) are used in the tests, the golden file and the support tickets.

## Output

`parseLink(raw)` returns a route object and **never throws**:

```js
{ screen: 'RatePickup', params: { pickupId: 'TZ-104382', stars: 4, lang: null } }
{ screen: 'LinkProblem', params: { reason: 'foreign_host' } }
```

The keys inside `params` for each screen are fixed (see `PARAM_KEYS` in `src/links/screens.js`). A value that is missing or invalid is `null`. Never use `undefined` or an empty string.

| Screen | params |
| --- | --- |
| Home | lang |
| PickupStatus | pickupId, lang |
| RatePickup | pickupId, stars, lang |
| Reschedule | pickupId, date, lang |
| RateCard | ward, lang |
| AgentProfile | agentCode, lang |
| Referral | refCode, lang |
| BookPickup | ward, slot, lang |
| LinkProblem | reason |

## Order of checks

Work through the link in this order and stop at the first problem:

1. clean the text (L1) → `empty`, `too_long`
2. read the scheme (L12) → `unsupported_scheme`
3. read the structure: `scheme://host/path?query#fragment` → `malformed` if it cannot be read
4. check the host (L2) → `foreign_host`
5. decode the path (L3) → `malformed` if a part cannot be decoded
6. match the route (L3, L10, L11) → `unknown_path`
7. check required parts (L5, L7, L11) → `bad_pickup_id`, `unknown_ward`, `bad_agent_code`

---

## L1 Clean the raw text first

Links are copied out of SMS, WhatsApp and email, so they arrive dirty.

- If the input is not a string, or is `null` / `undefined`, the reason is `empty`.
- Remove every zero-width space (U+200B) and byte-order mark (U+FEFF), wherever they are.
- Trim whitespace at both ends (spaces, tabs, new lines, non-breaking spaces). JavaScript `trim()` does this.
- If the whole text is wrapped in `<` and `>`, remove them (email clients do this) and trim again.
- Remove any `(` characters at the start.
- Remove these characters from the end, again and again, until none is left: `. , ; : ! ) ' "` (SMS punctuation sticks to the link).
- Trim again. If nothing is left, the reason is `empty`.
- If the cleaned text is longer than 512 characters, the reason is `too_long`.
- If there is no scheme (no `something:` at the start), but the text starts with one of our hosts (`taraazu.example`, `www.taraazu.example`, `tzu.example`, any case) followed by `/`, `?`, `#` or the end of the text, treat it as `https://` + the text. Any other text without a scheme is `malformed`.

## L2 Trust only our exact hosts

The host part is compared in lower case and must be **exactly** one of:

- `taraazu.example` and `www.taraazu.example` (main links, L3 to L9)
- `tzu.example` (short links, L10)

Anything else is `foreign_host`, including:

- look-alikes such as `taraazu.example.pay-now.test` or `taraazuu.example`
- other sub-domains such as `pay.taraazu.example`
- links with text before an `@`: in `https://taraazu.example@pay-now.test/p/...` the real host is `pay-now.test`

Do **not** check the host with `includes()` or `endsWith()`. Use a real URL parser or split the text yourself. Text inside the host that cannot be part of a host name (a space, for example) makes the link `malformed`.

## L3 Path

- Route words (`p`, `rate`, `reschedule`, `rates`, `agent`, `join`, `book`) are case-insensitive.
- Empty parts are ignored, so `//p//TZ-104382/` is the same as `/p/TZ-104382`.
- Percent-decode each part once (`TZ%2D104382` becomes `TZ-104382`). If a part cannot be decoded (JavaScript `decodeURIComponent` throws), the link is `malformed`.
- A path that does not match any route in L5 to L10 is `unknown_path`. This includes extra parts (`/rates/W07/history`) and unknown actions (`/p/TZ-104382/cancel`).
- The fragment (`#...`) is ignored.

## L4 Query parameters

- Ignore `utm_*`, `fbclid`, `gclid`, `wa_src` and any parameter this spec does not use.
- Parameter names are case-sensitive: `lang` counts, `LANG` and `Lang` do not.
- If a parameter appears twice, the **first** value wins.
- **Path parts are required; query values are hints.** An invalid value in the path is a LinkProblem. An invalid value in the query becomes `null` and the screen still opens. (Legacy links are the one exception, see L11.)

## L5 Pickup links

| Path | Screen |
| --- | --- |
| `/p/{pickupId}` | PickupStatus |
| `/p/{pickupId}/rate` | RatePickup (L6) |
| `/p/{pickupId}/reschedule` | Reschedule (L6) |

A pickup ID is `TZ-` followed by exactly 6 digits. Accept `TZ-104382`, `tz-104382`, `TZ104382` and `104382`, and always return `TZ-104382`. Anything else (5 digits, 7 digits, letters) is `bad_pickup_id`. `/p` with no ID is also `bad_pickup_id`.

## L6 Rating and rescheduling

- RatePickup: `stars` comes from the query parameter `s`. Only `1`, `2`, `3`, `4` or `5` (a single digit, nothing else) is valid, returned as a **number**. Anything else is `null`.
- Reschedule: `date` comes from the query parameter `d`. It must be `YYYY-MM-DD` and a real calendar date (30 November exists, 31 November does not; 29 February exists only in leap years). Return the same text. Anything else is `null`.

## L7 Ward rate cards and agent profiles

| Path | Screen |
| --- | --- |
| `/rates` | RateCard, `ward` from the query parameter `ward` (a hint) |
| `/rates/{ward}` | RateCard, `ward` from the path (required) |
| `/agent/{agentCode}` | AgentProfile |

- Wards are W01 to W19. Accept `W07`, `w07`, `W7`, `w7`, `07` and `7`, and always return `W07`. `W0`, `W00`, `W20`, `W007` are not valid. In the path that is `unknown_ward`; in a query it becomes `null`.
- Agent codes are `AG-` followed by exactly 4 digits. Accept `AG-0417`, `ag-0417` and `AG0417`; return `AG-0417`. Anything else, or `/agent` with no code, is `bad_agent_code`.

## L8 Referral and booking

| Path | Screen | params |
| --- | --- | --- |
| `/join` | Referral | `refCode` from query `ref` |
| `/book` | BookPickup | `ward` from query `ward`, `slot` from query `slot` |

- A referral code is 6 characters from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (no 0, O, 1 or I). Compare in upper case and return it in upper case. Invalid codes become `null`.
- `slot` is `morning`, `afternoon` or `evening` in any case; return it in lower case. Anything else is `null`.
- `ward` follows the ward rule in L7 (invalid becomes `null` because it is a query value).
- `/join/...` or `/book/...` with extra parts is `unknown_path`.

## L9 Language

Every screen except LinkProblem gets `lang` from the query parameter `lang`. Only `en`, `gu` or `hi` (any case) are valid; return lower case. Anything else is `null`.

## L10 Short links (`tzu.example`)

| Path | Screen |
| --- | --- |
| `/` (or nothing) | Home |
| `/{6 digits}` | PickupStatus, pickupId `TZ-` + the digits |
| `/r{6 digits}` (r in any case) | RatePickup, `stars` from query `s` |

A short path made of digits (with or without the `r`) but not exactly 6 digits is `bad_pickup_id`. Every other path on the short host is `unknown_path`.

## L11 Legacy links from the 2025 app

The old app used its own scheme. Printed stickers and old SMS still carry these links.

| Link | Screen |
| --- | --- |
| `taraazu://home` | Home |
| `taraazu://pickup?id={5 or 6 digits}` | PickupStatus |
| `taraazu://rate?id={5 or 6 digits}&stars={1-5}` | RatePickup |
| `taraazu://rates` or `taraazu://rates?ward={ward}` | RateCard |

- The action word (`home`, `pickup`, `rate`, `rates`) sits where a host would be. It is case-insensitive.
- Old IDs had 5 or 6 digits. Pad 5-digit IDs with a leading zero: `48213` becomes `TZ-048213`.
- In legacy links `id` and `ward` are **required** even though they are query parameters. A missing or invalid `id` is `bad_pickup_id`. An invalid `ward` is `unknown_ward`. `stars` and `lang` are still hints.
- Any other action, or any path after the action, is `unknown_path`.
- A legacy link must have `//` after `taraazu:`. `taraazu:pickup?id=48213` is `malformed`.

## L12 Schemes

Only `https`, `http` (2024 door stickers were printed with `http`) and `taraazu` are accepted. The scheme is case-insensitive. Every other scheme is `unsupported_scheme`: for example `javascript:`, `intent:`, `file:`, `data:`, `ftp:`, `mailto:` and `tel:`.

## L13 Robustness

`parseLink` must never throw, whatever it is given. Every route has exactly the params listed for its screen. `reason` is always one of: `empty`, `too_long`, `unsupported_scheme`, `malformed`, `foreign_host`, `unknown_path`, `bad_pickup_id`, `unknown_ward`, `bad_agent_code`.

---

## L14 Opening links inside the app

- A link that comes from **outside** the app replaces the stack with `[Home, target]`, so Back always lands on Home and never closes the app straight away. This applies when the app is started by the link (cold start) **and** when the app is already open in the background (warm start).
- A link opened from the **Link tester** is pushed on top of the current stack, so Back returns to the tester.
- The Android hardware Back button pops one screen. On Home it does nothing special (the system closes the app).
- Listen for warm-start links with `Linking.addEventListener('url', ...)` and remove the listener when the component unmounts.
- On the web build, ignore the page address at start-up (already done in the starter).

## LinkProblem screen

- Show the message for the reason from `PROBLEM_MESSAGES` in `src/links/screens.js`, in normal text size.
- For `foreign_host`, also show this line in bold: "Taraazu links always start with taraazu.example or tzu.example."
- Never show the foreign link as a button or a tappable link, and never open it in a WebView or the browser.
- Show the reason code (for example `foreign_host`) in small grey text so support staff can read it on a screenshot.
- Show one button: "Go to Home".

`docs/link-problem-screen.svg` is the agreed wireframe.

## L15 App configuration (`app.json` and `assetlinks.json`)

- Expo `scheme`: `taraazu` (keeps legacy links working).
- Android package and iOS bundle identifier: `example.taraazu.home`.
- Android intent filter with `autoVerify: true`, `action` `VIEW`, categories `BROWSABLE` and `DEFAULT`, for schemes `https` and `http`, claiming:
  - hosts `taraazu.example` and `www.taraazu.example`, path prefixes `/p`, `/rates`, `/agent`, `/join`, `/book`
  - host `tzu.example`, every path
- Do **not** claim `/` or any other path on the main hosts. The website and blog must stay in the browser.
- iOS `associatedDomains`: `applinks:taraazu.example`, `applinks:www.taraazu.example`, `applinks:tzu.example`.
- `assetlinks.json` (one file, served later by the web team at `https://<host>/.well-known/assetlinks.json` on all three hosts) uses the package name above. Until the release key exists, keep the fingerprint placeholder text and say so in your README.

---

### Known gaps

The support team found a few links that this version of the spec does not decide. If you find one, do not guess silently: choose a behaviour, explain it in `results/SPEC_GAPS.md` and write it as a question for the app lead.
