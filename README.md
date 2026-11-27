# Pantry & Purse — the home budget studio

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/dikadavidsatu/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/dikadavidsatu/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Pantry & Purse is a complete household budget site that runs from three static files — no build step, no account, no network. It opens on a fictional two-earner household, the Novaks, with a realistic month already filled in, and every figure on every page is live: edit anything and the totals follow.

**What's inside**

- **Overview** — income, spending, what's left unallocated and bills outstanding as headline tiles; a canvas bar chart of spending vs plan for every category; the needs / wants / savings split measured against the familiar 50/30/20 yardstick; the next bills coming out of the account; every savings goal's progress; and a "Can we afford it?" check that answers against unallocated money *after* unpaid bills.
- **Budget** — monthly income sources with inline editing, and twelve spending categories (needs, wants, savings) with monthly plans, spent-so-far, what's left and progress meters. Categories and income sources can be added, edited and removed; a warning appears the moment the plan promises more than the household earns. A one-click backup downloads all figures as JSON.
- **Bills** — nine recurring bills in due order with paid / due-soon / overdue status worked out from the real calendar; mark them paid and the month's totals update everywhere. Bills can be added and removed.
- **Goals** — four sinking funds (emergency cushion, a spring trip, a laptop, summer camp) with progress, monthly amounts, contributions and a finish-date estimate that counts whole months forward.
- **Activity** — the month's 26 entries with a category filter, per-filter totals, and add/delete; savings transfers are recorded here too, as spending with a purpose.

Everything persists in the browser's localStorage, the layout adapts to a phone, and a footer button restores the sample household at any time.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Any static file server works too — just serve the `app/` folder. The entry program `main.ts` (Node 22) copies `app/` and `screenshots/` into the output directory and writes the hand-in `dossier.json`: `MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Layout

- `app/index.html` — the page shell and navigation
- `app/theme.css` — the whole visual design
- `app/purse.js` — the application: sample data, localStorage store, sums, five views, hash router
- `main.ts` — the make.fun hand-in program (program/v1)
- `serve.ts` — a tiny local preview server
- `vendor/makefun-frontend.ts` — the kit's dossier helper, shipped unchanged

---

<sub>Entered on [make.fun](https://make.fun/?ref=vyqgkf3p&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
