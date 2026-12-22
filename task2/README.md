# Taraazu Home — deep-link router (Torodo Task 2)

Taraazu Home is a fictional Expo app. This repo contains the rewritten
link parser (`src/links/parseLink.js`, spec `docs/link_spec.md` L1–L15),
proof on 120 ticket links (`results/`), the fixed in-app link opening
(L14), and the App Links configuration (L15). All hosts use the reserved
`.example` / `.test` names and never load.

## Screen recording (94 seconds)

Watch it here (public repo file, no sign-in needed):
<https://github.com/Raj-max-pixal/taraazu-home/blob/main/recording/taraazu-link-tester-recording.mp4>

It opens the link tester, taps the 6 sample links from the brief
(`https://taraazu.example/p/TZ-204517`, `taraazu.example/p/tz204517.`,
`https://tzu.example/r204517?s=4`, `taraazu://pickup?id=31876`,
`https://taraazu.example/rates/w7?lang=gu`, and the fraud look-alike
`https://taraazu.example@pay-later.test/p/TZ-204517`), presses Back to
the tester after each, then pastes one broken link
(`https://taraazu.example/rates/W20`) and shows the friendly
LinkProblem screen.

## How to run

You need Node.js 22 or newer.

**Tests and audit (no `npm install` needed):**

```
npm test         # 61 tests, all passing
npm run audit    # writes results/link_audit.csv for the 120 ticket links
```

**The app:**

```
npm install
npx expo start   # then press w for the web build, or scan the QR code with Expo Go
```

On Home, tap **Open the link tester**, then tap a sample link or paste
your own and tap **Open this link**. Use the `< Back` button (or the
Android hardware Back button) to return to the tester.

## What changed

- **Rewrote `src/links/parseLink.js`** to follow L1–L13 in the spec's
  order of checks: cleaning (zero-width/BOM removal, trimming, SMS
  punctuation, `<...>` wrapping, 512-char limit), scheme check with the
  no-scheme Taraazu-host fallback, exact-host trust (L2 — the real host
  after `@` is used, never `includes()`), percent-decoding of path parts,
  route matching, then required-part checks. Query values are hints that
  become `null` when invalid (L4); path parts are required. First value
  wins for repeated parameters; parameter names are case-sensitive.
- **Normalisation helpers** for pickup ids (also 5-digit legacy ids,
  zero-padded), wards W01–W19, agent codes, stars (1–5 only), real
  calendar dates, referral codes, slots and languages `en`/`gu`/`hi`.
  Short links on `tzu.example` (L10) and legacy `taraazu://` links
  (L11, required `id`/`ward`) are handled. `parseLink` never throws.
- **Ran the audit:** `results/link_audit.csv` has all 120 rows; the old
  parser crashed on 13 links, the new one crashes on 0. Counts and five
  interesting links are in `results/AUDIT.md`.
- **Documented spec gaps** in `results/SPEC_GAPS.md` (missing scheme
  colon L020, path-vs-query ward L041, trailing-dot host L090), each
  with current behaviour, reasoning and a question for the app lead.
- **Fixed `App.js` (L14):** external links open as `[Home, target]` so
  Back lands on Home; warm-start links are handled with
  `Linking.addEventListener('url', ...)` and the subscription is removed
  on unmount (`subscription.remove()`); the Android hardware Back button
  (`BackHandler` + `hardwareBackPress`) pops one screen and does nothing
  special on Home.
- **Finished `src/screens/LinkProblemScreen.js`** to match the
  wireframe: friendly `PROBLEM_MESSAGES` text, the bold safety line for
  `foreign_host`, the reason code in small grey text (`Code: ...`), one
  **Go to Home** button, and the foreign link is never shown or opened.
- **App Links config (L15) in `app.json`:** scheme `taraazu`, Android
  package and iOS bundle id `example.taraazu.home`, `autoVerify` intent
  filters for `https`/`http` claiming `/p`, `/rates`, `/agent`, `/join`,
  `/book` on `taraazu.example` and `www.taraazu.example` (no claim on
  `/`), all paths on `tzu.example`, and iOS `associatedDomains` for the
  three hosts.
- **Created `android-links/assetlinks.json`** with the same package
  name. The SHA-256 fingerprint is still the template placeholder
  (`REPLACE_WITH_THE_SHA256_OF_THE_SIGNING_CERTIFICATE`) because the
  release signing key does not exist yet; the web team must replace it
  before serving the file at `/.well-known/assetlinks.json`.
- Added `react-native-web`, `@expo/metro-runtime` and `react-dom` (the
  versions Expo expects for this SDK) plus `package-lock.json`, so the
  web build used for the recording runs with `npx expo start --web`.

## Notes for the reviewer (spec self-check)

- `https://taraazu.example.evil.test/p/TZ-204517` → `LinkProblem` /
  `foreign_host`. The hostname is not exactly one of ours, so it must
  never be `PickupStatus` (that was the ST-02 fraud bug).
- `s=4&s=1` → `4`: the first value wins (L4).
- A bad ward in `/rates/W20` is `unknown_ward` because the ward is a
  required path part (L7), while `/book?ward=W20` still opens
  BookPickup with `ward: null` because query values are hints (L4).
- A link arriving while the app is open is handled by the
  `Linking.addEventListener('url', ...)` subscription in `App.js`; the
  listener is removed by that subscription's `remove()` in the effect
  cleanup on unmount.
