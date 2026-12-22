# Support tickets about links (Nov 2026)

Taraazu Dry Waste Co-operative (fictional). Exported from the support inbox on 28 Nov 2026. Household names, phone numbers and addresses have been removed. The 120 links that came with these tickets are in `data/sms_links.csv`.

---

**ST-01 - "App closes as soon as I tap the link"** (14 reports)
Most were links copied from WhatsApp forwards. Some had a space or a full stop at the end. One household typed the link by hand without `https://`. The old code calls `new URL()` and crashes on anything unusual.
*Related rules: L1, L13.*

**ST-02 - "Payment page opened from a Taraazu-looking link"** (3 reports, priority: high)
A message forwarded in a society WhatsApp group had a link starting `https://taraazu.example...` that was actually another site. The old app opened our rate-card screen for it, so it looked trusted. The fraud page then asked households for their UPI PIN.
*Related rules: L2, LinkProblem screen. Never open, show as a button or load a foreign link.*

**ST-03 - "Old door sticker opens the wrong thing"** (9 reports)
Door stickers from 2024 use `http://` links. Stickers and SMS from the 2025 app use `taraazu://pickup?id=48213` style links with 5-digit IDs. Short links on `tzu.example` from the November SMS campaign land on Home.
*Related rules: L10, L11, L12.*

**ST-04 - "Nothing happens if the app is already open"** (11 reports)
If Taraazu Home is open in the background and the household taps a pickup link, the app comes to the front but stays on the old screen. It only works when the app was fully closed.
*Related rule: L14 (warm start).*

**ST-05 - "Back button closes the app"** (6 reports)
After opening a pickup from a link, pressing Back exits the app. Households expect to land on Home.
*Related rule: L14.*

**ST-06 - "Wrong ward rates shown"** (4 reports)
`/rates/w7` and `/rates/7` showed "ward w7" and "ward 7" instead of W07. One link for W20 (a ward we do not serve yet) showed an empty rate card instead of a clear message.
*Related rules: L7.*

**ST-07 - "Rating link shows 0 stars already chosen"** (2 reports)
Links with `s=0` or `s=6` from a broken SMS template preselected a star value that does not exist.
*Related rule: L6.*

**ST-08 - "Error screen just says Error: malformed"** (5 reports)
Households do not understand the codes. Support still needs the code on screenshots.
*Related: LinkProblem screen section.*
