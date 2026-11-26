# Hearth & Ledger — the household budget planner

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/dikadavidsatu/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/dikadavidsatu/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth & Ledger is a complete, working household budget site for a fictional two-earner family, the Riveras, with a full month of real figures. It has seven linked pages: a **Dashboard** (income, spending, what's left, a spending doughnut, a six-month income-vs-spending chart, the needs/wants/savings split, bills still due and goals at a glance), a **Budget planner** (editable monthly limits for twelve categories with live progress bars and a plan-vs-50/30/20 check), **Transactions** (30 seeded entries with search, category filter, add and delete), a **Bills calendar** (nine recurring bills in due order — mark them paid and every total follows), **Savings goals** (four sinking funds with progress, ETAs and contributions, plus creating new goals), **Money tools** (a 50/30/20 splitter, an emergency-fund builder, and an honest "can we afford it?" check that reads the live month), and a **Guide** of four plain-English articles tied to the pages where you act on them. Every edit persists in the browser's localStorage, the layout works on a phone, and the whole site runs from its own static files with no network requests and no build step.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in a desktop or phone browser
```

Any static HTTP server works just as well with `app/` at its root (for example `python3 -m http.server 8080 --directory app`). The entry program `main.ts` (Node 22) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` there: `MAKEFUN_OUTPUT_DIR=out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=vyqgkf3p&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
