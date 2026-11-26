// views.js — one render function per page. Every view reads live state
// from the store, so a figure changed on one page (a new transaction, a
// paid bill, a goal contribution) is already correct on every other page.

import {
  store, fmt, fmt0, totalIncome, totalSpent, livingSpent, keptAside,
  spentByCategory, splitByKind, budgetByKind, billsDue, goalProgress,
  monthsToGoal, nextId,
} from './store.js';
import { TREND, GUIDE_ARTICLES } from './data.js';
import { drawDoughnut, drawTrend } from './charts.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const catName = (id) => store.state.categories.find((c) => c.id === id)?.name ?? id;
const catColor = (id) => store.state.categories.find((c) => c.id === id)?.color ?? '#888';

function barClass(pct) {
  if (pct > 100) return 'over';
  if (pct >= 80) return 'near';
  return '';
}

// ---- Dashboard ---------------------------------------------------------

export function viewDashboard(el) {
  const s = store.state;
  const income = totalIncome();
  const spent = totalSpent();
  const living = livingSpent();
  const kept = keptAside();
  const left = income - spent;
  const savingsRate = income ? Math.round((kept / income) * 100) : 0;
  const spentMap = spentByCategory();
  const { unpaid, unpaidTotal } = billsDue();
  const topCats = [...s.categories]
    .map((c) => ({ c, v: spentMap.get(c.id) ?? 0 }))
    .filter((x) => x.v > 0)
    .sort((a, b) => b.v - a.v)
    .slice(0, 5);
  const split = splitByKind();
  const splitTotal = split.need + split.want + split.save || 1;

  el.innerHTML = `
  <h1>${esc(s.household.name)} — ${esc(s.household.monthLabel)}</h1>
  <p class="lede">One page for the whole month: what came in, where it went, what is still
  due, and how the savings goals are doing. Every number below is live — add a transaction
  and this page already knows.</p>

  <div class="grid cols-3">
    <div class="card stat"><div class="stat-label">Income this month</div>
      <div class="stat-value">${fmt(income)}</div>
      <div class="stat-note">${s.income.map((i) => esc(i.source.split('—')[0].trim())).join(' · ')}</div></div>
    <div class="card stat"><div class="stat-label">Spent &amp; set aside</div>
      <div class="stat-value">${fmt(spent)}</div>
      <div class="stat-note">${fmt(living)} on living · ${fmt(kept)} moved to savings &amp; debt</div></div>
    <div class="card stat ${left >= 0 ? 'good' : 'warn'}"><div class="stat-label">Left to allocate</div>
      <div class="stat-value">${fmt(left)}</div>
      <div class="stat-note">Savings rate so far: <strong>${savingsRate}%</strong> of income kept aside</div></div>
  </div>

  <div class="grid cols-2" style="margin-top:16px">
    <section class="card">
      <h2>Where the money went</h2>
      <canvas class="chart doughnut" id="dash-doughnut" aria-label="Doughnut chart of spending by category"></canvas>
      <ul class="legend">
        ${topCats.map(({ c, v }) => `<li><span><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</span><strong>${fmt(v)}</strong></li>`).join('')}
      </ul>
      <p class="small">Top five categories. Full detail on the <a href="#/budget">Budget page</a>.</p>
    </section>
    <section class="card">
      <h2>Income vs spending — last 6 months</h2>
      <canvas class="chart trend" id="dash-trend" aria-label="Bar chart of income versus spending, June to November"></canvas>
      <ul class="legend">
        <li><span><span class="dot" style="background:#b9c8a9"></span>Income</span></li>
        <li><span><span class="dot" style="background:#b4552d"></span>Spent &amp; set aside</span></li>
      </ul>
      <p class="small">November's spending bar is this month's live total; earlier months are closed.</p>
    </section>
  </div>

  <div class="grid cols-2" style="margin-top:16px">
    <section class="card">
      <h2>Needs · wants · savings split</h2>
      <div class="split503020" role="img" aria-label="Split of money by kind">
        <div style="background:#b4552d;width:${(split.need / splitTotal) * 100}%">Needs ${Math.round((split.need / splitTotal) * 100)}%</div>
        <div style="background:#c2547a;width:${(split.want / splitTotal) * 100}%">Wants ${Math.round((split.want / splitTotal) * 100)}%</div>
        <div style="background:#2e7d52;width:${(split.save / splitTotal) * 100}%">Saved ${Math.round((split.save / splitTotal) * 100)}%</div>
      </div>
      <p class="small">The 50/30/20 rule suggests roughly 50% needs, 30% wants, 20% saved.
      See how the plan compares on the <a href="#/budget">Budget page</a>.</p>
      <h3 style="margin-top:14px">Bills still due: ${fmt(unpaidTotal)}</h3>
      ${unpaid.length
        ? `<table>${unpaid.map((b) => `<tr><td>${esc(b.name)}</td><td class="num">${fmt(b.amount)}</td><td><span class="pill due">due ${b.dueDay} Nov</span></td></tr>`).join('')}</table>
           <p style="margin:10px 0 0"><a class="btn ghost" href="#/bills">Open the bills calendar</a></p>`
        : '<p>Every bill this month is paid. Nicely done.</p>'}
    </section>
    <section class="card">
      <h2>Goals at a glance</h2>
      ${s.goals.map((g) => `
        <div style="margin-bottom:12px">
          <div class="rowline"><strong>${esc(g.name)}</strong><span class="small">${fmt0(g.saved)} of ${fmt0(g.target)} · ${goalProgress(g)}%</span></div>
          <div class="bar"><span style="width:${goalProgress(g)}%"></span></div>
        </div>`).join('')}
      <p style="margin:4px 0 0"><a class="btn ghost" href="#/goals">Feed a goal</a></p>
    </section>
  </div>`;

  const slices = [...spentMap.entries()]
    .filter(([, v]) => v > 0)
    .map(([id, v]) => ({ value: v, color: catColor(id) }));
  drawDoughnut(document.getElementById('dash-doughnut'), slices, 'spent & set aside', fmt0(spent));
  const trend = TREND.map((r) => (r.month === 'Nov' ? { ...r, spent } : r));
  drawTrend(document.getElementById('dash-trend'), trend);
}

// ---- Budget planner ------------------------------------------------------

export function viewBudget(el) {
  const s = store.state;
  const spentMap = spentByCategory();
  const income = totalIncome();
  const plan = budgetByKind();
  const planTotal = plan.need + plan.want + plan.save || 1;
  const pct = (n) => Math.round((n / planTotal) * 100);
  const over = s.categories.filter((c) => (spentMap.get(c.id) ?? 0) > c.budget);

  el.innerHTML = `
  <h1>Budget planner</h1>
  <p class="lede">Every category has a monthly limit. Change a limit and the whole site —
  dashboard, split and warnings — updates at once. Bars turn amber at 80% and red when a
  category goes over.</p>
  ${over.length ? `<p class="notice bad"><strong>Over budget:</strong> ${over.map((c) => esc(c.name)).join(', ')}.
    The Guide's <a href="#/guide">weekly check-in</a> article has a calm way to fix that.</p>` : ''}

  <section class="card" style="margin-bottom:16px">
    <h2>The plan vs the 50/30/20 rule</h2>
    <div class="split503020" role="img" aria-label="Planned split by kind">
      <div style="background:#b4552d;width:${(plan.need / planTotal) * 100}%">Needs ${pct(plan.need)}%</div>
      <div style="background:#c2547a;width:${(plan.want / planTotal) * 100}%">Wants ${pct(plan.want)}%</div>
      <div style="background:#2e7d52;width:${(plan.save / planTotal) * 100}%">Save ${pct(plan.save)}%</div>
    </div>
    <p class="small">Planned: needs ${fmt(plan.need)} · wants ${fmt(plan.want)} · savings &amp; debt ${fmt(plan.save)}
    — total plan ${fmt(planTotal)} against income of ${fmt(income)}.
    ${planTotal <= income ? `That leaves ${fmt(income - planTotal)} unplanned — a buffer, not a mistake.` : `Careful: the plan is ${fmt(planTotal - income)} more than this month's income.`}</p>
  </section>

  <section class="card">
    <h2>Categories — November</h2>
    <table>
      <thead><tr><th>Category</th><th class="hide-phone">Type</th><th class="num">Spent</th><th class="num">Monthly limit ($)</th><th style="width:26%">Progress</th></tr></thead>
      <tbody>
      ${s.categories.map((c) => {
        const v = spentMap.get(c.id) ?? 0;
        const p = c.budget ? Math.min(100, Math.round((v / c.budget) * 100)) : 0;
        return `<tr>
          <td><span class="dot" style="background:${c.color}"></span><strong>${esc(c.name)}</strong></td>
          <td class="hide-phone"><span class="pill ${c.kind}">${c.kind === 'save' ? 'saving' : c.kind}</span></td>
          <td class="num">${fmt(v)}</td>
          <td class="num"><input class="budget-input" type="number" min="0" step="10" value="${c.budget}" data-budget="${c.id}" aria-label="Monthly limit for ${esc(c.name)}"></td>
          <td><div class="bar"><span class="${barClass(c.budget ? (v / c.budget) * 100 : 0)}" style="width:${p}%"></span></div>
              <span class="small">${p}% used${v > c.budget ? ` — ${fmt(v - c.budget)} over` : ''}</span></td>
        </tr>`;
      }).join('')}
      </tbody>
    </table>
    <p class="small">Limits are saved on this device as you type. Try lowering Groceries to 600 and
    watch the dashboard split move.</p>
  </section>`;

  el.querySelectorAll('[data-budget]').forEach((input) => {
    input.addEventListener('change', () => {
      const cat = store.state.categories.find((c) => c.id === input.dataset.budget);
      const value = Math.max(0, Math.round(Number(input.value) || 0));
      if (cat) {
        cat.budget = value;
        store.save();
        viewBudget(el);
      }
    });
  });
}

// ---- Transactions --------------------------------------------------------

export function viewTransactions(el, query = {}) {
  const s = store.state;
  const filterCat = query.cat ?? 'all';
  const search = (query.q ?? '').toLowerCase();
  const rows = s.transactions
    .filter((t) => filterCat === 'all' || t.category === filterCat)
    .filter((t) => !search || t.label.toLowerCase().includes(search))
    .sort((a, b) => a.date - b.date);
  const shownTotal = rows.reduce((sum, t) => sum + t.amount, 0);

  el.innerHTML = `
  <h1>Transactions</h1>
  <p class="lede">Everything the household spent or set aside in November, newest rules first:
  it all counts. Filter by category, search by name, add your own — the budget bars and the
  dashboard totals follow immediately.</p>

  <div class="toolbar">
    <div class="grow"><label for="tx-search">Search</label>
      <input id="tx-search" type="search" placeholder="Try “FreshMart” or “insurance”" value="${esc(query.q ?? '')}"></div>
    <div><label for="tx-filter">Category</label>
      <select id="tx-filter">
        <option value="all">All categories</option>
        ${s.categories.map((c) => `<option value="${c.id}" ${filterCat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
      </select></div>
  </div>

  <section class="card" style="margin-bottom:16px">
    <div class="rowline"><h2 style="margin:0">${rows.length} transaction${rows.length === 1 ? '' : 's'}</h2><strong>Total: ${fmt(shownTotal)}</strong></div>
    ${rows.length ? `<table>
      <thead><tr><th>Nov</th><th>What</th><th class="hide-phone">Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${rows.map((t) => `<tr>
        <td>${t.date}</td><td>${esc(t.label)}</td>
        <td class="hide-phone"><span class="dot" style="background:${catColor(t.category)}"></span>${esc(catName(t.category))}</td>
        <td class="num">${fmt(t.amount)}</td>
        <td class="num"><button class="tiny ghost" data-del="${t.id}" type="button">Delete</button></td>
      </tr>`).join('')}</tbody></table>`
    : '<p>No transactions match. Clear the search or pick another category.</p>'}
  </section>

  <section class="card">
    <h2>Add a transaction</h2>
    <form id="tx-form" class="formgrid">
      <div><label for="tx-label">What was it?</label><input id="tx-label" required placeholder="Weekly shop — FreshMart"></div>
      <div><label for="tx-amount">Amount ($)</label><input id="tx-amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
      <div><label for="tx-cat">Category</label>
        <select id="tx-cat">${s.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
      <div><label for="tx-date">Day of November</label><input id="tx-date" type="number" min="1" max="30" value="26" required></div>
      <div><button type="submit">Add transaction</button></div>
    </form>
  </section>`;

  const rerun = () => viewTransactions(el, {
    cat: document.getElementById('tx-filter').value,
    q: document.getElementById('tx-search').value,
  });
  document.getElementById('tx-filter').addEventListener('change', rerun);
  document.getElementById('tx-search').addEventListener('input', rerun);
  el.querySelectorAll('[data-del]').forEach((btn) => btn.addEventListener('click', () => {
    store.state.transactions = store.state.transactions.filter((t) => t.id !== btn.dataset.del);
    store.save();
    rerun();
  }));
  document.getElementById('tx-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    store.state.transactions.push({
      id: nextId('t'),
      date: Math.min(30, Math.max(1, Number(document.getElementById('tx-date').value) || 1)),
      label: document.getElementById('tx-label').value.trim(),
      category: document.getElementById('tx-cat').value,
      amount: Math.round(Number(document.getElementById('tx-amount').value) * 100) / 100,
    });
    store.save();
    viewTransactions(el, {});
  });
}

// ---- Bills ---------------------------------------------------------------

export function viewBills(el) {
  const s = store.state;
  const { unpaid, unpaidTotal, paidTotal } = billsDue();
  const sorted = [...s.bills].sort((a, b) => a.dueDay - b.dueDay);
  const nextDue = unpaid[0];

  el.innerHTML = `
  <h1>Bills calendar</h1>
  <p class="lede">The month's fixed bills in due-date order. Mark one paid and the dashboard's
  "still due" figure drops by exactly that amount — no bill is ever a surprise twice.</p>
  ${nextDue
    ? `<p class="notice">Next up: <strong>${esc(nextDue.name)}</strong> — ${fmt(nextDue.amount)} due ${nextDue.dueDay} November${nextDue.autopay ? ' (autopay is on)' : ' (no autopay — pay it by hand)'}.</p>`
    : '<p class="notice good">All of November\'s bills are paid.</p>'}

  <div class="grid cols-3" style="margin-bottom:16px">
    <div class="card stat"><div class="stat-label">Bills paid</div><div class="stat-value">${fmt(paidTotal)}</div><div class="stat-note">${s.bills.filter((b) => b.paid).length} of ${s.bills.length} bills settled</div></div>
    <div class="card stat warn"><div class="stat-label">Still due</div><div class="stat-value">${fmt(unpaidTotal)}</div><div class="stat-note">${unpaid.length} bill${unpaid.length === 1 ? '' : 's'} left this month</div></div>
    <div class="card stat"><div class="stat-label">Autopay covers</div><div class="stat-value">${fmt(s.bills.filter((b) => b.autopay).reduce((sum, b) => sum + b.amount, 0))}</div><div class="stat-note">of ${fmt(s.bills.reduce((sum, b) => sum + b.amount, 0))} in monthly bills</div></div>
  </div>

  <section class="card">
    <table>
      <thead><tr><th>Due</th><th>Bill</th><th class="hide-phone">Autopay</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
      <tbody>${sorted.map((b) => `<tr>
        <td>${b.dueDay} Nov</td><td><strong>${esc(b.name)}</strong></td>
        <td class="hide-phone">${b.autopay ? 'Yes' : 'No — manual'}</td>
        <td class="num">${fmt(b.amount)}</td>
        <td>${b.paid ? '<span class="pill paid">paid</span>' : '<span class="pill due">due</span>'}</td>
        <td class="num"><button class="tiny ${b.paid ? 'ghost' : ''}" data-toggle-bill="${b.id}" type="button">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></td>
      </tr>`).join('')}</tbody>
    </table>
    <p class="small">Tip from the Guide: keep one month of bills money in the current account as a
    buffer, so a bill landing two days before payday is boring instead of expensive.</p>
  </section>`;

  el.querySelectorAll('[data-toggle-bill]').forEach((btn) => btn.addEventListener('click', () => {
    const bill = store.state.bills.find((b) => b.id === btn.dataset.toggleBill);
    if (bill) {
      bill.paid = !bill.paid;
      store.save();
      viewBills(el);
    }
  }));
}

// ---- Savings goals ---------------------------------------------------------

const MONTH_NAMES = ['Dec 2026', 'Jan 2027', 'Feb 2027', 'Mar 2027', 'Apr 2027', 'May 2027', 'Jun 2027', 'Jul 2027', 'Aug 2027', 'Sep 2027', 'Oct 2027', 'Nov 2027', 'Dec 2027', 'Jan 2028', 'Feb 2028', 'Mar 2028', 'Apr 2028', 'May 2028', 'Jun 2028', 'Jul 2028', 'Aug 2028'];

export function viewGoals(el) {
  const s = store.state;
  el.innerHTML = `
  <h1>Savings goals</h1>
  <p class="lede">Named pots of money, each with a target, a monthly amount and a finish line.
  Add a contribution and the bar, the percentage and the ETA all move. Goals are sinking funds:
  money waiting for a bill you already know is coming.</p>

  <div class="grid cols-2">
  ${s.goals.map((g) => {
    const months = monthsToGoal(g);
    const eta = months === 0 ? 'Fully funded — well done' : months === Infinity ? 'Add a monthly amount to get an ETA' : `On track for ${MONTH_NAMES[Math.min(months - 1, MONTH_NAMES.length - 1)]} at ${fmt0(g.monthly)}/month`;
    return `<section class="card">
      <div class="rowline"><h2 style="margin:0">${esc(g.name)}</h2><span class="pill save">${goalProgress(g)}%</span></div>
      <p class="small">${esc(g.note)}</p>
      <div class="bar"><span style="width:${goalProgress(g)}%"></span></div>
      <div class="rowline" style="margin-top:8px"><span><strong>${fmt(g.saved)}</strong> saved of ${fmt(g.target)}</span><span class="small">${fmt(g.target - g.saved)} to go</span></div>
      <p class="small">${eta}</p>
      <form class="formgrid" data-goal-form="${g.id}">
        <div><label for="add-${g.id}">Add a contribution ($)</label>
        <input id="add-${g.id}" type="number" min="1" step="1" placeholder="50"></div>
        <div><button type="submit" class="tiny">Add to goal</button></div>
      </form>
    </section>`;
  }).join('')}
  </div>

  <section class="card" style="margin-top:16px">
    <h2>Start a new goal</h2>
    <form id="new-goal" class="formgrid">
      <div><label for="ng-name">Goal name</label><input id="ng-name" required placeholder="Boiler replacement"></div>
      <div><label for="ng-target">Target ($)</label><input id="ng-target" type="number" min="1" step="1" required placeholder="1800"></div>
      <div><label for="ng-monthly">Per month ($)</label><input id="ng-monthly" type="number" min="0" step="1" required placeholder="150"></div>
      <div><button type="submit">Create goal</button></div>
    </form>
  </section>`;

  el.querySelectorAll('[data-goal-form]').forEach((form) => form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const goal = store.state.goals.find((g) => g.id === form.dataset.goalForm);
    const input = form.querySelector('input');
    const amount = Number(input.value);
    if (goal && amount > 0) {
      goal.saved = Math.min(goal.target, goal.saved + amount);
      store.save();
      viewGoals(el);
    }
  }));
  document.getElementById('new-goal').addEventListener('submit', (ev) => {
    ev.preventDefault();
    store.state.goals.push({
      id: nextId('g'),
      name: document.getElementById('ng-name').value.trim(),
      target: Number(document.getElementById('ng-target').value) || 1,
      saved: 0,
      monthly: Number(document.getElementById('ng-monthly').value) || 0,
      note: 'A new sinking fund — small monthly amounts, no surprises.',
    });
    store.save();
    viewGoals(el);
  });
}

// ---- Tools -----------------------------------------------------------------

export function viewTools(el) {
  const income = totalIncome();
  el.innerHTML = `
  <h1>Money tools</h1>
  <p class="lede">Three small calculators that answer the questions households actually ask.
  They run entirely on this page — type, and the answer updates as you go.</p>

  <div class="grid cols-2">
    <section class="card">
      <h2>50/30/20 split for your income</h2>
      <p class="small">Enter monthly take-home pay and see the classic split — then compare it
      with the Rivera plan on the Budget page.</p>
      <label for="tool-income">Monthly take-home pay ($)</label>
      <input id="tool-income" type="number" min="0" step="50" value="${Math.round(income)}">
      <div id="tool-split" style="margin-top:12px"></div>
    </section>

    <section class="card">
      <h2>Emergency fund builder</h2>
      <label for="tool-essentials">Essential spending per month ($)</label>
      <input id="tool-essentials" type="number" min="0" step="50" value="3850">
      <label for="tool-months">Months of cover</label>
      <select id="tool-months"><option>1</option><option>3</option><option selected>6</option><option>9</option><option>12</option></select>
      <label for="tool-have">Already saved ($)</label>
      <input id="tool-have" type="number" min="0" step="50" value="6850">
      <div id="tool-fund" style="margin-top:12px"></div>
    </section>
  </div>

  <section class="card" style="margin-top:16px">
    <h2>“Can we afford it?” — the honest check</h2>
    <p class="small">A purchase is affordable when paying for it leaves the month intact:
    income minus spending minus bills still due, with a $150 cushion kept back.</p>
    <div class="formgrid">
      <div><label for="tool-price">Price of the thing ($)</label><input id="tool-price" type="number" min="0" step="10" value="420"></div>
      <div><label for="tool-label">What is it?</label><input id="tool-label" value="a replacement washing machine"></div>
    </div>
    <div id="tool-afford" style="margin-top:12px"></div>
  </section>`;

  const splitOut = document.getElementById('tool-split');
  const renderSplit = () => {
    const v = Number(document.getElementById('tool-income').value) || 0;
    splitOut.innerHTML = `
      <div class="split503020">
        <div style="background:#b4552d;width:50%">Needs ${fmt0(v * 0.5)}</div>
        <div style="background:#c2547a;width:30%">Wants ${fmt0(v * 0.3)}</div>
        <div style="background:#2e7d52;width:20%">Save ${fmt0(v * 0.2)}</div>
      </div>
      <p class="small">Needs ${fmt(v * 0.5)} · wants ${fmt(v * 0.3)} · savings &amp; extra debt ${fmt(v * 0.2)}.</p>`;
  };
  document.getElementById('tool-income').addEventListener('input', renderSplit);
  renderSplit();

  const fundOut = document.getElementById('tool-fund');
  const renderFund = () => {
    const essentials = Number(document.getElementById('tool-essentials').value) || 0;
    const months = Number(document.getElementById('tool-months').value) || 0;
    const have = Number(document.getElementById('tool-have').value) || 0;
    const target = essentials * months;
    const leftAmt = Math.max(0, target - have);
    fundOut.innerHTML = `<p style="margin:0">Target: <strong>${fmt(target)}</strong> · still to build: <strong>${fmt(leftAmt)}</strong><br>
    <span class="small">Saving ${fmt(leftAmt / 12)} a month gets there in a year; ${fmt(leftAmt / 24)} a month takes two.
    The Riveras' own emergency fund is on the <a href="#/goals">Goals page</a>.</span></p>`;
  };
  ['tool-essentials', 'tool-months', 'tool-have'].forEach((id) => document.getElementById(id).addEventListener('input', renderFund));
  renderFund();

  const affordOut = document.getElementById('tool-afford');
  const renderAfford = () => {
    const price = Number(document.getElementById('tool-price').value) || 0;
    const label = document.getElementById('tool-label').value.trim() || 'it';
    const free = totalIncome() - totalSpent() - billsDue().unpaidTotal - 150;
    const ok = price <= free;
    affordOut.innerHTML = `<p class="notice ${ok ? 'good' : 'bad'}" style="margin:0">
      ${ok
        ? `<strong>Yes — the month can carry it.</strong> After all spending and bills due, ${fmt(free)} is free with the cushion kept; ${esc(label)} at ${fmt(price)} leaves ${fmt(free - price)}.`
        : `<strong>Not yet.</strong> Only ${fmt(Math.max(0, free))} is free this month after spending, bills due and the $150 cushion. ${esc(label)} at ${fmt(price)} is ${fmt(price - Math.max(0, free))} past that — a sinking fund on the Goals page gets there without the squeeze.`}
    </p>`;
  };
  ['tool-price', 'tool-label'].forEach((id) => document.getElementById(id).addEventListener('input', renderAfford));
  renderAfford();
}

// ---- Guide -------------------------------------------------------------------

export function viewGuide(el) {
  el.innerHTML = `
  <h1>The Hearth &amp; Ledger guide</h1>
  <p class="lede">Short, plain-English articles written for this site — the ideas behind the
  numbers, each one tied to a page where you can act on it.</p>
  <div class="grid cols-2">
  ${GUIDE_ARTICLES.map((a) => `
    <article class="card guide" id="${a.id}">
      <h2>${esc(a.title)}</h2>
      ${a.body.map((p) => `<p>${esc(p)}</p>`).join('')}
    </article>`).join('')}
  </div>
  <section class="card" style="margin-top:16px">
    <h2>Where to start, in five minutes</h2>
    <p>Open the <a href="#/">Dashboard</a> and read the three figures at the top. Check the
    <a href="#/budget">Budget</a> bars for anything amber or red. Look at the
    <a href="#/bills">Bills</a> still due. Add one contribution to a <a href="#/goals">goal</a>.
    That is the whole weekly check-in — the rest of the site is there when you need it.</p>
    <div class="kbd-row">
      <a class="btn" href="#/budget">Plan the month</a>
      <a class="btn ghost" href="#/tools">Try the tools</a>
    </div>
  </section>`;
}
