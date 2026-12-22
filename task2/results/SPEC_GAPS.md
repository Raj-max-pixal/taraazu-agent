# Spec gaps — links the spec does not clearly decide

Three links in `data/sms_links.csv` are not unambiguously decided by
`docs/link_spec.md` (v2.1). For each one: what the rewritten parser does
now, why, and a question for the app lead. My parser follows the most
literal reading of the written rules in each case.

## 1. L020 — missing colon after the scheme

- **Raw link:** `https//taraazu.example/p/TZ-104913`
- **What the parser does now:** `LinkProblem` with reason `malformed`.
- **Why:** There is no `scheme:` at the start, and the text does not begin
  with one of our hosts followed by `/`, `?`, `#` or the end of the text
  (it begins `https//`), so L1's "typed without `https://`" fallback does
  not apply and any other text without a scheme is `malformed`. The spec
  never says to repair an obvious missing-colon typo.
- **Question for the app lead:** Should `https//taraazu.example/...`
  (missing colon) be repaired and treated as `https://`, or stay
  `malformed`?

## 2. L041 — ward in both the path and the query

- **Raw link:** `https://taraazu.example/rates/W07?ward=W09`
- **What the parser does now:** `RateCard` with `ward = W07` — the path
  ward wins and the query ward is ignored.
- **Why:** L7 lists `/rates/{ward}` (ward from the path, required) and
  `/rates` (ward from the query, a hint), but never states a precedence
  when both are present. I read the tables as "the path form uses the
  path value", so the path wins; the query value is a hint for the
  bare `/rates` form only.
- **Question for the app lead:** When path and query wards disagree,
  should the path ward always win, or should the conflict be a
  `LinkProblem`?

## 3. L090 — trailing dot on the host name

- **Raw link:** `https://taraazu.example./p/TZ-127573`
- **What the parser does now:** `LinkProblem` with reason `foreign_host`.
- **Why:** L2 trusts only the exact hosts `taraazu.example`,
  `www.taraazu.example` and `tzu.example`. The URL parser reports this
  hostname as `taraazu.example.` (with a trailing dot), which is not
  exactly one of the listed hosts, so it is `foreign_host`. The spec does
  not mention trailing-dot (fully-qualified) host names at all — in DNS
  terms the trailing dot is the same host, which is why this is a gap
  rather than a clear fraud case like L050.
- **Question for the app lead:** Should a trailing dot on our host name
  (`taraazu.example.`) be treated as our host and open the link, or stay
  `foreign_host`?
