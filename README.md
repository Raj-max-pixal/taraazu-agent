# Taraazu — Task 2 and Task 3 in one repo

This repository contains both Torodo app-development tasks, each in its
own folder (each folder is a complete Expo project from its own
`create-expo-app` scaffold):

```
taraazu-agent/
├── task2/   Task 2 — Taraazu Home deep-link router (src/links/parseLink.js, 61 tests)
└── task3/   Task 3 — Taraazu Agent Gujarati/Hindi localisation (87 tests, catalogue checker)
```

- **Task 2:** see [task2/README.md](task2/README.md) — rewritten link
  parser, 120-row audit (`task2/results/`), `[Home, target]` navigation,
  App Links config, and the screen-recording link.
- **Task 3:** see [task3/README.md](task3/README.md) — catalogue checker
  (0 errors), fixed `gu.json`/`hi.json`, reports in `task3/reports/`,
  and the screenshots in `task3/docs/screenshots/`.

## Run each app

Node.js 22 or newer. Tests for each task need no `npm install`:

```
cd task2 && npm test          # 61 tests
cd task2 && npm run audit     # rewrites task2/results/link_audit.csv
cd task3 && npm test          # 87 tests
cd task3 && npm run check     # catalogue checker, 0 errors
```

To run an app: `cd task2` (or `task3`), `npm install`, `npx expo start`,
then press `w` for the web build or scan the QR code with Expo Go.



> This is an internship project from [Torodo](https://torodo.in/dashboard#tasks). The internship was cracked for free through my previous hackathon.
