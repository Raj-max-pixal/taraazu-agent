# Link audit — results of `npm run audit`

Ran all 120 links from `data/sms_links.csv` through the rewritten
`src/links/parseLink.js` with `npm run audit`, which wrote
`results/link_audit.csv` (120 rows). All 61 logic tests pass
(`npm test`: 61 pass, 0 fail).

## Crashes

- Before the rewrite (untouched starter parser): **13 links crashed**
  (the audit script recorded them as `CRASH`).
- After the rewrite: **0 crashes**. `parseLink` never throws (L13);
  anything it cannot handle becomes a `LinkProblem` with a reason code.

## Counts per screen (120 links)

| Screen | Count |
| --- | --- |
| PickupStatus | 34 |
| RatePickup | 12 |
| Reschedule | 6 |
| RateCard | 13 |
| AgentProfile | 3 |
| Referral | 5 |
| BookPickup | 5 |
| Home | 4 |
| LinkProblem | 38 |
| **Total** | **120** |

## Counts per LinkProblem reason (38 links)

| Reason | Count |
| --- | --- |
| foreign_host | 7 |
| bad_pickup_id | 7 |
| unknown_path | 6 |
| malformed | 5 |
| unsupported_scheme | 5 |
| unknown_ward | 3 |
| empty | 2 |
| bad_agent_code | 2 |
| too_long | 1 |
| **Total** | **38** |

## Five interesting links

1. **L050** — `https://taraazu.example@pay-now.test/p/TZ-132593` →
   `LinkProblem / foreign_host`. The text before `@` is userinfo, not the
   host; the real host is `pay-now.test`, so the link must never open
   PickupStatus (ST-02, L2).
2. **L025** — `taraazu://pickup?id=48213` → `PickupStatus / TZ-048213`.
   Legacy 2025 links used 5-digit ids, which are zero-padded to six
   digits (L11).
3. **L073** — a pickup link carrying 785 characters of `utm_*` tracking
   parameters → `LinkProblem / too_long`. Cleaning and the 512-character
   limit run before anything is parsed (L1).
4. **L026** — `https://taraazu.example//p//TZ%2D121122/` →
   `PickupStatus / TZ-121122`. Empty path parts are ignored and each part
   is percent-decoded once (L3).
5. **L080** — `https://taraazu.example/p/TZ-144941/rate?s=2&s=5` →
   `RatePickup` with `stars = 2`. When a parameter repeats, the first
   value wins (L4).
