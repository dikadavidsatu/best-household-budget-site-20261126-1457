/* Pantry & Purse — purse.js
 *
 * The whole application in one module:
 *   1. small helpers (money, dates, ids, escaping)
 *   2. the sample household used on first load
 *   3. the store — state kept in localStorage, saved on every change
 *   4. the sums — every figure on every page derives from the state
 *   5. the views — Overview, Budget, Bills, Goals, Activity
 *   6. the router — hash routes, one delegated event handler
 *
 * No framework, no build step, no network: open index.html and it runs.
 */

/* ------------------------------------------------------------------ */
/* 1. helpers                                                          */
/* ------------------------------------------------------------------ */

const $ = (sel, root = document) => root.querySelector(sel);

function esc(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function money(n) {
  const v = Math.round(Number(n) * 100) / 100;
  return "$" + v.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

function uid(prefix) {
  return prefix + "-" + Math.random().toString(36).slice(2, 9);
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function today() {
  const d = new Date();
  return { day: d.getDate(), month: d.getMonth(), year: d.getFullYear() };
}

function monthName(offset = 0) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + offset);
  return MONTHS[d.getMonth()] + " " + d.getFullYear();
}

/* Days from today until a bill that falls on `dueDay` each month.
   Negative when this month's date has already gone by unpaid. */
function daysUntilDue(dueDay) {
  const t = today();
  const thisMonth = new Date(t.year, t.month, Math.min(dueDay, 28));
  const diff = Math.round((thisMonth - new Date(t.year, t.month, t.day)) / 86400000);
  if (diff >= 0) return diff;
  const nextMonth = new Date(t.year, t.month + 1, Math.min(dueDay, 28));
  return Math.round((nextMonth - new Date(t.year, t.month, t.day)) / 86400000);
}

function clampPct(part, whole) {
  if (!whole || whole <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((part / whole) * 100)));
}

/* ------------------------------------------------------------------ */
/* 2. the sample household                                             */
/* ------------------------------------------------------------------ */

/* The Novaks: two earners, two kids, one creaky car. Figures are a
   plausible month, not a perfect one — groceries run a little hot and
   the streaming bundle is nobody's proudest line. */
function sampleHousehold() {
  return {
    income: [
      { id: "inc-marta", label: "Marta — nursing shifts", amount: 3850 },
      { id: "inc-dev", label: "Dev — teaching salary", amount: 2940 },
      { id: "inc-tutor", label: "Dev — weekend tutoring", amount: 260 },
    ],
    categories: [
      { id: "cat-home", name: "Rent & utilities", kind: "need", limit: 1950 },
      { id: "cat-food", name: "Groceries", kind: "need", limit: 780 },
      { id: "cat-move", name: "Transport & fuel", kind: "need", limit: 420 },
      { id: "cat-ins", name: "Insurance", kind: "need", limit: 310 },
      { id: "cat-kids", name: "Kids & school", kind: "need", limit: 260 },
      { id: "cat-health", name: "Health & pharmacy", kind: "need", limit: 180 },
      { id: "cat-dine", name: "Eating out", kind: "want", limit: 300 },
      { id: "cat-fun", name: "Fun & hobbies", kind: "want", limit: 220 },
      { id: "cat-subs", name: "Subscriptions", kind: "want", limit: 95 },
      { id: "cat-give", name: "Giving", kind: "want", limit: 120 },
      { id: "cat-emerg", name: "Emergency fund", kind: "save", limit: 400 },
      { id: "cat-trip", name: "Travel fund", kind: "save", limit: 250 },
    ],
    expenses: [
      { id: "exp-01", day: 1, label: "November rent", categoryId: "cat-home", amount: 1650 },
      { id: "exp-02", day: 2, label: "Weekly shop — Market Basket", categoryId: "cat-food", amount: 164 },
      { id: "exp-03", day: 3, label: "Fuel for the hatchback", categoryId: "cat-move", amount: 52 },
      { id: "exp-04", day: 4, label: "School lunch top-ups", categoryId: "cat-kids", amount: 60 },
      { id: "exp-05", day: 6, label: "Weekly shop — Aldi", categoryId: "cat-food", amount: 141 },
      { id: "exp-06", day: 7, label: "Pizza night with the cousins", categoryId: "cat-dine", amount: 58 },
      { id: "exp-07", day: 8, label: "Pharmacy — prescriptions", categoryId: "cat-health", amount: 43 },
      { id: "exp-08", day: 9, label: "Internet bill", categoryId: "cat-home", amount: 65 },
      { id: "exp-09", day: 10, label: "Bus passes for the kids", categoryId: "cat-move", amount: 74 },
      { id: "exp-10", day: 11, label: "Weekly shop — Market Basket", categoryId: "cat-food", amount: 172 },
      { id: "exp-11", day: 12, label: "Electricity bill", categoryId: "cat-home", amount: 118 },
      { id: "exp-12", day: 13, label: "Cinema — family matinee", categoryId: "cat-fun", amount: 46 },
      { id: "exp-13", day: 14, label: "New school shoes", categoryId: "cat-kids", amount: 69 },
      { id: "exp-14", day: 15, label: "Car insurance (monthly)", categoryId: "cat-ins", amount: 142 },
      { id: "exp-15", day: 16, label: "Weekly shop — farmers market", categoryId: "cat-food", amount: 128 },
      { id: "exp-16", day: 17, label: "Health insurance premium", categoryId: "cat-ins", amount: 168 },
      { id: "exp-17", day: 18, label: "Water bill", categoryId: "cat-home", amount: 46 },
      { id: "exp-18", day: 19, label: "Sushi Friday", categoryId: "cat-dine", amount: 64 },
      { id: "exp-19", day: 20, label: "Streaming bundle renews", categoryId: "cat-subs", amount: 24 },
      { id: "exp-20", day: 21, label: "Phone plans", categoryId: "cat-home", amount: 88 },
      { id: "exp-21", day: 22, label: "Food bank donation", categoryId: "cat-give", amount: 50 },
      { id: "exp-22", day: 23, label: "Weekly shop — Aldi", categoryId: "cat-food", amount: 149 },
      { id: "exp-23", day: 24, label: "Board-game night supplies", categoryId: "cat-fun", amount: 37 },
      { id: "exp-24", day: 25, label: "Car service — brakes check", categoryId: "cat-move", amount: 96 },
      { id: "exp-25", day: 26, label: "Transfer to emergency fund", categoryId: "cat-emerg", amount: 400 },
      { id: "exp-26", day: 26, label: "Transfer to travel fund", categoryId: "cat-trip", amount: 250 },
    ],
    bills: [
      { id: "bill-rent", name: "Rent", amount: 1650, dueDay: 1, paid: true },
      { id: "bill-gym", name: "Gym membership", amount: 54, dueDay: 5, paid: true },
      { id: "bill-net", name: "Internet", amount: 65, dueDay: 9, paid: true },
      { id: "bill-power", name: "Electricity", amount: 118, dueDay: 12, paid: true },
      { id: "bill-carins", name: "Car insurance", amount: 142, dueDay: 15, paid: true },
      { id: "bill-water", name: "Water", amount: 46, dueDay: 18, paid: false },
      { id: "bill-phones", name: "Phone plans", amount: 88, dueDay: 21, paid: false },
      { id: "bill-stream", name: "Streaming bundle", amount: 24, dueDay: 27, paid: false },
      { id: "bill-council", name: "Council tax instalment", amount: 156, dueDay: 28, paid: false },
    ],
    goals: [
      { id: "goal-emerg", name: "Emergency cushion", target: 12000, saved: 6450, monthly: 400 },
      { id: "goal-lisbon", name: "Lisbon in spring", target: 3400, saved: 1875, monthly: 250 },
      { id: "goal-laptop", name: "Replacement laptop", target: 1400, saved: 620, monthly: 120 },
      { id: "goal-camp", name: "Kids' summer camp", target: 900, saved: 900, monthly: 0 },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* 3. the store                                                        */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = "pantryAndPurse.v1";
let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.categories) && Array.isArray(parsed.expenses)) {
        return parsed;
      }
    }
  } catch {
    /* a corrupt save should never brick the page — fall through to sample */
  }
  return sampleHousehold();
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: the page still works for this visit */
  }
}

function resetHousehold() {
  state = sampleHousehold();
  persist();
  render();
}

/* ------------------------------------------------------------------ */
/* 4. the sums                                                         */
/* ------------------------------------------------------------------ */

function totalIncome() {
  return state.income.reduce((sum, row) => sum + Number(row.amount || 0), 0);
}

function spentIn(categoryId) {
  return state.expenses
    .filter((e) => e.categoryId === categoryId)
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
}

function totalSpent() {
  return state.expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
}

function totalPlanned() {
  return state.categories.reduce((sum, c) => sum + Number(c.limit || 0), 0);
}

function spentByKind(kind) {
  const ids = new Set(state.categories.filter((c) => c.kind === kind).map((c) => c.id));
  return state.expenses
    .filter((e) => ids.has(e.categoryId))
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
}

function categoryById(id) {
  return state.categories.find((c) => c.id === id) || null;
}

function billsTotal(paidWanted) {
  return state.bills
    .filter((b) => b.paid === paidWanted)
    .reduce((sum, b) => sum + Number(b.amount || 0), 0);
}

function billStatus(bill) {
  if (bill.paid) return { key: "done", label: "Paid", pill: "done" };
  const days = daysUntilDue(bill.dueDay);
  const t = today();
  if (bill.dueDay < t.day && days > 20) return { key: "late", label: "Overdue", pill: "late" };
  if (days === 0) return { key: "today", label: "Due today", pill: "late" };
  if (days <= 5) return { key: "soon", label: "Due in " + days + (days === 1 ? " day" : " days"), pill: "due" };
  return { key: "later", label: "Due in " + days + " days", pill: "" };
}

function goalEta(goal) {
  const remaining = goal.target - goal.saved;
  if (remaining <= 0) return "Fully funded";
  if (!goal.monthly || goal.monthly <= 0) return "No monthly amount set";
  const months = Math.ceil(remaining / goal.monthly);
  return months + (months === 1 ? " month" : " months") + " · around " + monthName(months);
}

/* ------------------------------------------------------------------ */
/* 5. the views                                                        */
/* ------------------------------------------------------------------ */

const KIND_LABEL = { need: "Need", want: "Want", save: "Savings" };
const KIND_COLOR = { need: "#2e6b34", want: "#b98a1c", save: "#33658a" };

function meterHtml(spent, limit) {
  const pct = clampPct(spent, limit);
  const cls = spent > limit ? "over" : pct >= 85 ? "mid" : "";
  return `<div class="meter" role="img" aria-label="${pct}% of plan used"><i class="${cls}" style="width:${pct}%"></i></div>`;
}

function viewOverview() {
  const income = totalIncome();
  const spent = totalSpent();
  const left = income - spent;
  const needs = spentByKind("need");
  const wants = spentByKind("want");
  const saved = spentByKind("save");
  const splitTotal = needs + wants + saved || 1;

  const upcoming = state.bills
    .filter((b) => !b.paid)
    .map((b) => ({ bill: b, days: daysUntilDue(b.dueDay) }))
    .sort((a, b) => a.days - b.days)
    .slice(0, 3);

  const goalCards = state.goals
    .map((g) => {
      const pct = clampPct(g.saved, g.target);
      return `
        <div class="rowline">
          <div class="grow">
            <strong>${esc(g.name)}</strong>
            <div class="muted">${money(g.saved)} of ${money(g.target)} · ${esc(goalEta(g))}</div>
            ${meterHtml(g.saved, g.target)}
          </div>
          <span class="amount">${pct}%</span>
        </div>`;
    })
    .join("");

  const billRows = upcoming.length
    ? upcoming
        .map(({ bill }) => {
          const st = billStatus(bill);
          return `
            <div class="rowline">
              <div class="grow"><strong>${esc(bill.name)}</strong>
                <div class="muted">Due on the ${bill.dueDay}${ordinalSuffix(bill.dueDay)}</div></div>
              <span class="pill ${st.pill}">${st.label}</span>
              <span class="amount">${money(bill.amount)}</span>
            </div>`;
        })
        .join("")
    : `<p class="empty-note">Every bill is settled. Enjoy the quiet.</p>`;

  return `
    <h2 class="view-title">${esc(monthName())} at a glance</h2>
    <p class="view-sub">The Novak household's month so far — income in, spending out,
    and what's still unspoken-for. Every number below is live: change anything in the
    Budget and this page follows.</p>

    <div class="grid cols-4">
      <div class="card stat"><div class="stat-label">Income</div>
        <div class="stat-value">${money(income)}</div>
        <div class="stat-hint">${state.income.length} sources this month</div></div>
      <div class="card stat"><div class="stat-label">Spent &amp; set aside</div>
        <div class="stat-value">${money(spent)}</div>
        <div class="stat-hint">${state.expenses.length} entries recorded</div></div>
      <div class="card stat ${left < 0 ? "warn" : "good"}"><div class="stat-label">Left unallocated</div>
        <div class="stat-value">${money(left)}</div>
        <div class="stat-hint">${income ? clampPct(spent, income) : 0}% of income assigned</div></div>
      <div class="card stat"><div class="stat-label">Bills still to pay</div>
        <div class="stat-value">${money(billsTotal(false))}</div>
        <div class="stat-hint">${state.bills.filter((b) => !b.paid).length} bills outstanding</div></div>
    </div>

    <div class="spacer"></div>

    <div class="grid cols-2">
      <section class="card">
        <h3>Spending by category</h3>
        <canvas class="chart" id="cat-chart" height="300" aria-label="Bar chart of spending against plan for each category"></canvas>
        <p class="muted">Dark bar: spent so far. Pale bar: the month's plan. Red means over plan.</p>
      </section>
      <section class="card">
        <h3>Needs · wants · savings</h3>
        <div class="splitbar" role="img" aria-label="Spending split">
          <span style="width:${(needs / splitTotal) * 100}%;background:${KIND_COLOR.need}"></span>
          <span style="width:${(wants / splitTotal) * 100}%;background:${KIND_COLOR.want}"></span>
          <span style="width:${(saved / splitTotal) * 100}%;background:${KIND_COLOR.save}"></span>
        </div>
        <div class="legend">
          <span><i class="swatch" style="background:${KIND_COLOR.need}"></i>Needs <b>${money(needs)}</b></span>
          <span><i class="swatch" style="background:${KIND_COLOR.want}"></i>Wants <b>${money(wants)}</b></span>
          <span><i class="swatch" style="background:${KIND_COLOR.save}"></i>Savings <b>${money(saved)}</b></span>
        </div>
        <p class="muted">A common yardstick is roughly 50% needs, 30% wants, 20% savings.
        This month's recorded split is ${clampPct(needs, splitTotal)} / ${clampPct(wants, splitTotal)} / ${clampPct(saved, splitTotal)}.</p>
        <h3 style="margin-top:18px">Coming out of the account</h3>
        ${billRows}
        <p><a href="#/bills">See all bills →</a></p>
      </section>
    </div>

    <div class="spacer"></div>

    <section class="card">
      <h3>Savings goals</h3>
      ${goalCards || `<p class="empty-note">No goals yet — add one on the Goals page.</p>`}
      <p><a href="#/goals">Open the goals page →</a></p>
    </section>

    <div class="spacer"></div>

    <section class="card">
      <h3>Can we afford it?</h3>
      <p class="muted">An honest answer, not a hopeful one: this checks a price against the
      month's unallocated money <em>after</em> the bills still outstanding are covered.</p>
      <form class="panel" data-form="afford-check">
        <div class="fields">
          <label class="field">What is it?<input name="label" required placeholder="e.g. A second-hand bike"></label>
          <label class="field">Price<input name="amount" type="number" min="0" step="0.01" required placeholder="180"></label>
        </div>
        <div><button type="submit">Check against this month</button></div>
      </form>
      <div id="afford-result" style="margin-top:12px"></div>
    </section>`;
}

function ordinalSuffix(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}

/* Horizontal bars: spent vs plan per category, drawn on canvas so the
   page needs no chart library and no network. */
function drawCategoryChart() {
  const canvas = $("#cat-chart");
  if (!canvas) return;
  const rows = state.categories
    .map((c) => ({ name: c.name, spent: spentIn(c.id), limit: Number(c.limit || 0) }))
    .sort((a, b) => b.spent - a.spent);
  const rowH = 25;
  const height = Math.max(120, rows.length * rowH + 8);
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 480;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.height = height + "px";
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.font = "12px sans-serif";

  const labelW = 128;
  const maxV = Math.max(1, ...rows.map((r) => Math.max(r.spent, r.limit)));
  const barW = width - labelW - 64;

  rows.forEach((r, i) => {
    const y = i * rowH + 4;
    ctx.fillStyle = "#5a6655";
    ctx.textAlign = "right";
    ctx.fillText(truncate(r.name, 17), labelW - 8, y + 13);
    ctx.textAlign = "left";
    ctx.fillStyle = "#e7dfc9";
    ctx.fillRect(labelW, y + 2, (r.limit / maxV) * barW, 14);
    ctx.fillStyle = r.spent > r.limit ? "#c2502e" : "#2e6b34";
    ctx.fillRect(labelW, y + 2, Math.max(2, (r.spent / maxV) * barW), 14);
    ctx.fillStyle = "#22301f";
    ctx.fillText(money(r.spent), labelW + (r.spent / maxV) * barW + 6, y + 13);
  });
}

function truncate(text, max) {
  return text.length > max ? text.slice(0, max - 1) + "…" : text;
}

/* ---------------- Budget ---------------- */

function viewBudget() {
  const income = totalIncome();
  const planned = totalPlanned();
  const unplanned = income - planned;

  const incomeRows = state.income
    .map(
      (row) => `
      <form class="rowline" data-form="income-edit" data-id="${row.id}">
        <div class="grow"><strong>${esc(row.label)}</strong>
          <div class="muted">Monthly income source</div></div>
        <span class="inline-edit">
          <input type="number" name="amount" min="0" step="1" value="${row.amount}" aria-label="Amount for ${esc(row.label)}">
          <button type="submit" class="small ghost">Save</button>
          <button type="button" class="small danger" data-act="del-income" data-id="${row.id}">Remove</button>
        </span>
      </form>`
    )
    .join("");

  const catRows = state.categories
    .map((c) => {
      const spent = spentIn(c.id);
      const leftInCat = Number(c.limit || 0) - spent;
      return `
      <tr>
        <td><strong>${esc(c.name)}</strong><div class="muted">${KIND_LABEL[c.kind] || "Need"}</div></td>
        <td class="num">${money(c.limit)}</td>
        <td class="num">${money(spent)}</td>
        <td class="num" style="color:${leftInCat < 0 ? "var(--terra)" : "var(--green)"}">${money(leftInCat)}</td>
        <td style="min-width:130px">${meterHtml(spent, Number(c.limit || 0))}</td>
        <td class="num">
          <button type="button" class="small ghost" data-act="edit-category" data-id="${c.id}">Edit</button>
          <button type="button" class="small danger" data-act="del-category" data-id="${c.id}">Remove</button>
        </td>
      </tr>`;
    })
    .join("");

  return `
    <h2 class="view-title">The ${esc(monthName())} budget</h2>
    <p class="view-sub">Give every dollar a job before the month spends it for you.
    Plans are monthly limits per category; spending recorded on the Activity page counts against them.</p>

    ${
      unplanned < 0
        ? `<div class="notice bad">The plan promises <strong>${money(-unplanned)}</strong> more than the household earns.
           Trim a category limit or add income before the month finds out.</div>`
        : `<div class="notice good">The plan covers <strong>${money(planned)}</strong> of <strong>${money(income)}</strong> income,
           leaving <strong>${money(unplanned)}</strong> unassigned — a buffer, or a nudge to save more.</div>`
    }

    <div class="spacer"></div>

    <section class="card">
      <h3>Income</h3>
      ${incomeRows || `<p class="empty-note">No income sources yet.</p>`}
      <form class="panel" data-form="income-add" style="margin-top:12px">
        <div class="fields">
          <label class="field">New source<input name="label" required placeholder="e.g. Sam — weekend shifts"></label>
          <label class="field">Amount / month<input name="amount" type="number" min="0" step="1" required placeholder="1200"></label>
        </div>
        <div><button type="submit">Add income source</button></div>
      </form>
    </section>

    <div class="spacer"></div>

    <section class="card">
      <h3>Categories &amp; monthly plans</h3>
      <div style="overflow-x:auto">
      <table class="ledger">
        <thead><tr><th>Category</th><th class="num">Plan</th><th class="num">Spent</th><th class="num">Left</th><th>Progress</th><th></th></tr></thead>
        <tbody>${catRows || ""}</tbody>
      </table>
      </div>
      <div id="category-editor"></div>
      <form class="panel" data-form="category-add" style="margin-top:14px">
        <div class="fields">
          <label class="field">New category<input name="name" required placeholder="e.g. Pet care"></label>
          <label class="field">Type
            <select name="kind">
              <option value="need">Need</option>
              <option value="want">Want</option>
              <option value="save">Savings</option>
            </select></label>
          <label class="field">Monthly plan<input name="limit" type="number" min="0" step="1" required placeholder="150"></label>
        </div>
        <div><button type="submit">Add category</button></div>
      </form>
      <p class="muted">Removing a category keeps its past spending on the Activity page, shown under its old name.</p>
      <p><button type="button" class="ghost small" data-act="export-data">Download a backup of all figures (.json)</button></p>
    </section>`;
}

/* The category editor is a small inline form swapped into the Budget
   view so name, type and plan can all change without a dialog. */
function openCategoryEditor(id) {
  const host = $("#category-editor");
  const c = categoryById(id);
  if (!host || !c) return;
  host.innerHTML = `
    <form class="panel" data-form="category-edit" data-id="${c.id}"
          style="margin-top:14px;border-top:1px dashed var(--line);padding-top:14px">
      <strong>Editing “${esc(c.name)}”</strong>
      <div class="fields">
        <label class="field">Name<input name="name" required value="${esc(c.name)}"></label>
        <label class="field">Type
          <select name="kind">
            <option value="need" ${c.kind === "need" ? "selected" : ""}>Need</option>
            <option value="want" ${c.kind === "want" ? "selected" : ""}>Want</option>
            <option value="save" ${c.kind === "save" ? "selected" : ""}>Savings</option>
          </select></label>
        <label class="field">Monthly plan<input name="limit" type="number" min="0" step="1" required value="${c.limit}"></label>
      </div>
      <div>
        <button type="submit">Save changes</button>
        <button type="button" class="ghost" data-act="close-editor">Cancel</button>
      </div>
    </form>`;
  host.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* ---------------- Bills ---------------- */

function viewBills() {
  const sorted = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  const rows = sorted
    .map((b) => {
      const st = billStatus(b);
      return `
      <div class="rowline">
        <div class="grow">
          <strong>${esc(b.name)}</strong>
          <div class="muted">Due on the ${b.dueDay}${ordinalSuffix(b.dueDay)} of each month</div>
        </div>
        <span class="pill ${st.pill}">${st.label}</span>
        <span class="amount">${money(b.amount)}</span>
        <button type="button" class="small ${b.paid ? "ghost" : ""}" data-act="toggle-bill" data-id="${b.id}">
          ${b.paid ? "Mark unpaid" : "Mark paid"}</button>
        <button type="button" class="small danger" data-act="del-bill" data-id="${b.id}">Remove</button>
      </div>`;
    })
    .join("");

  return `
    <h2 class="view-title">Bills &amp; due dates</h2>
    <p class="view-sub">The fixed rhythm of the month. Marking a bill paid here updates the
    Overview totals straight away; the matching spending entry lives on the Activity page.</p>

    <div class="grid cols-3">
      <div class="card stat"><div class="stat-label">Bills this month</div>
        <div class="stat-value">${money(billsTotal(true) + billsTotal(false))}</div>
        <div class="stat-hint">${state.bills.length} recurring bills</div></div>
      <div class="card stat good"><div class="stat-label">Already paid</div>
        <div class="stat-value">${money(billsTotal(true))}</div>
        <div class="stat-hint">${state.bills.filter((b) => b.paid).length} settled</div></div>
      <div class="card stat ${billsTotal(false) ? "warn" : "good"}"><div class="stat-label">Still to pay</div>
        <div class="stat-value">${money(billsTotal(false))}</div>
        <div class="stat-hint">${state.bills.filter((b) => !b.paid).length} outstanding</div></div>
    </div>

    <div class="spacer"></div>

    <section class="card">
      <h3>In due order</h3>
      ${rows || `<p class="empty-note">No bills tracked yet.</p>`}
      <form class="panel" data-form="bill-add" style="margin-top:14px">
        <div class="fields">
          <label class="field">Bill name<input name="name" required placeholder="e.g. Home insurance"></label>
          <label class="field">Amount<input name="amount" type="number" min="0" step="0.01" required placeholder="96"></label>
          <label class="field">Due day (1–31)<input name="dueDay" type="number" min="1" max="31" required placeholder="14"></label>
        </div>
        <div><button type="submit">Add bill</button></div>
      </form>
    </section>`;
}

/* ---------------- Goals ---------------- */

function viewGoals() {
  const cards = state.goals
    .map((g) => {
      const pct = clampPct(g.saved, g.target);
      return `
      <section class="card">
        <div class="goal-head">
          <h4>${esc(g.name)}</h4>
          <span class="pill ${pct >= 100 ? "done" : ""}">${pct}%</span>
        </div>
        <div class="goal-figures">${money(g.saved)} <small>of ${money(g.target)}</small></div>
        ${meterHtml(g.saved, g.target)}
        <p class="muted">${esc(goalEta(g))}${g.monthly ? ` · putting aside ${money(g.monthly)} a month` : ""}</p>
        <form class="panel" data-form="goal-contribute" data-id="${g.id}">
          <div class="fields">
            <label class="field">Add a contribution<input name="amount" type="number" min="0" step="0.01" required placeholder="50"></label>
            <label class="field">Monthly amount<input name="monthly" type="number" min="0" step="1" value="${g.monthly}"></label>
          </div>
          <div>
            <button type="submit" class="small">Save</button>
            <button type="button" class="small danger" data-act="del-goal" data-id="${g.id}">Remove goal</button>
          </div>
        </form>
      </section>`;
    })
    .join("");

  const totalSaved = state.goals.reduce((s, g) => s + Number(g.saved || 0), 0);
  const totalTarget = state.goals.reduce((s, g) => s + Number(g.target || 0), 0);

  return `
    <h2 class="view-title">Savings goals</h2>
    <p class="view-sub">Sinking funds with a finish line. Contributions update the pot at once;
    the estimate counts whole months at the goal's monthly amount.</p>

    <div class="notice">Across all goals: <strong>${money(totalSaved)}</strong> saved toward
    <strong>${money(totalTarget)}</strong> of targets (${clampPct(totalSaved, totalTarget)}%).</div>

    <div class="spacer"></div>

    <div class="grid cols-2">${cards || `<p class="empty-note">No goals yet — your first one can be small.</p>`}</div>

    <div class="spacer"></div>

    <section class="card">
      <h3>Start a new goal</h3>
      <form class="panel" data-form="goal-add">
        <div class="fields">
          <label class="field">Goal name<input name="name" required placeholder="e.g. Boiler replacement"></label>
          <label class="field">Target<input name="target" type="number" min="1" step="1" required placeholder="1800"></label>
          <label class="field">Already saved<input name="saved" type="number" min="0" step="0.01" value="0"></label>
          <label class="field">Per month<input name="monthly" type="number" min="0" step="1" value="100"></label>
        </div>
        <div><button type="submit">Add goal</button></div>
      </form>
    </section>`;
}

/* ---------------- Activity ---------------- */

function viewActivity(filterCategory) {
  const options = state.categories
    .map((c) => `<option value="${c.id}" ${filterCategory === c.id ? "selected" : ""}>${esc(c.name)}</option>`)
    .join("");

  const list = state.expenses
    .filter((e) => !filterCategory || e.categoryId === filterCategory)
    .slice()
    .sort((a, b) => a.day - b.day || a.label.localeCompare(b.label));

  const rows = list
    .map((e) => {
      const cat = categoryById(e.categoryId);
      return `
      <tr>
        <td class="num">${e.day}</td>
        <td><strong>${esc(e.label)}</strong></td>
        <td>${esc(cat ? cat.name : "Former category")}</td>
        <td class="num">${money(e.amount)}</td>
        <td class="num"><button type="button" class="small danger" data-act="del-expense" data-id="${e.id}">Delete</button></td>
      </tr>`;
    })
    .join("");

  const shownTotal = list.reduce((s, e) => s + Number(e.amount || 0), 0);

  return `
    <h2 class="view-title">Activity</h2>
    <p class="view-sub">Every entry that counts against this month's plans — including the two
    transfers into savings, which count as "spending" with a purpose.</p>

    <div class="toolbar">
      <label class="field">Show category
        <select id="activity-filter">
          <option value="">All categories</option>
          ${options}
        </select></label>
      <span class="muted">${list.length} entries · ${money(shownTotal)} shown</span>
    </div>

    <section class="card">
      <div style="overflow-x:auto">
      <table class="ledger">
        <thead><tr><th class="num">Day</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>${rows || ""}</tbody>
      </table>
      </div>
      ${list.length ? "" : `<p class="empty-note">Nothing here yet for that filter.</p>`}
      <form class="panel" data-form="expense-add" style="margin-top:14px">
        <div class="fields">
          <label class="field">What was it?<input name="label" required placeholder="e.g. Weekly shop — Tesco"></label>
          <label class="field">Category
            <select name="categoryId">${options}</select></label>
          <label class="field">Day of month<input name="day" type="number" min="1" max="31" required value="${today().day}"></label>
          <label class="field">Amount<input name="amount" type="number" min="0" step="0.01" required placeholder="42.50"></label>
        </div>
        <div><button type="submit">Add entry</button></div>
      </form>
    </section>`;
}

/* ------------------------------------------------------------------ */
/* 6. the router + events                                              */
/* ------------------------------------------------------------------ */

let activityFilter = "";

const ROUTES = {
  "": { nav: "overview", view: viewOverview, after: drawCategoryChart },
  budget: { nav: "budget", view: viewBudget },
  bills: { nav: "bills", view: viewBills },
  goals: { nav: "goals", view: viewGoals },
  activity: { nav: "activity", view: () => viewActivity(activityFilter) },
};

function currentRoute() {
  const raw = location.hash.replace(/^#\/?/, "").split("?")[0];
  return Object.prototype.hasOwnProperty.call(ROUTES, raw) ? raw : "";
}

function render() {
  const route = currentRoute();
  const entry = ROUTES[route];
  document.querySelectorAll(".tabbar a").forEach((a) => {
    if (a.dataset.route === entry.nav) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  $("#stage").innerHTML = entry.view();
  if (entry.after) entry.after();
  const filter = $("#activity-filter");
  if (filter) {
    filter.addEventListener("change", () => {
      activityFilter = filter.value;
      render();
    });
  }
}

function formNumber(form, name) {
  const v = Number(new FormData(form).get(name));
  return Number.isFinite(v) ? v : 0;
}

function formText(form, name) {
  return String(new FormData(form).get(name) || "").trim();
}

const FORM_HANDLERS = {
  "income-add"(form) {
    state.income.push({ id: uid("inc"), label: formText(form, "label"), amount: formNumber(form, "amount") });
  },
  "income-edit"(form, id) {
    const row = state.income.find((r) => r.id === id);
    if (row) row.amount = formNumber(form, "amount");
  },
  "category-add"(form) {
    state.categories.push({
      id: uid("cat"),
      name: formText(form, "name"),
      kind: formText(form, "kind") || "need",
      limit: formNumber(form, "limit"),
    });
  },
  "category-edit"(form, id) {
    const c = categoryById(id);
    if (!c) return;
    c.name = formText(form, "name");
    c.kind = formText(form, "kind") || c.kind;
    c.limit = formNumber(form, "limit");
  },
  "expense-add"(form) {
    state.expenses.push({
      id: uid("exp"),
      day: Math.min(31, Math.max(1, formNumber(form, "day") || today().day)),
      label: formText(form, "label"),
      categoryId: formText(form, "categoryId"),
      amount: formNumber(form, "amount"),
    });
  },
  "bill-add"(form) {
    state.bills.push({
      id: uid("bill"),
      name: formText(form, "name"),
      amount: formNumber(form, "amount"),
      dueDay: Math.min(31, Math.max(1, formNumber(form, "dueDay") || 1)),
      paid: false,
    });
  },
  "goal-add"(form) {
    state.goals.push({
      id: uid("goal"),
      name: formText(form, "name"),
      target: Math.max(1, formNumber(form, "target")),
      saved: formNumber(form, "saved"),
      monthly: formNumber(form, "monthly"),
    });
  },
  "goal-contribute"(form, id) {
    const g = state.goals.find((x) => x.id === id);
    if (!g) return;
    g.saved = Math.round((Number(g.saved || 0) + formNumber(form, "amount")) * 100) / 100;
    g.monthly = formNumber(form, "monthly");
  },
  /* Answers in place on the Overview instead of re-rendering, so the
     verdict stays on screen next to the form that asked for it. */
  "afford-check"(form) {
    const host = $("#afford-result");
    if (!host) return;
    const label = formText(form, "label") || "That purchase";
    const price = formNumber(form, "amount");
    const headroom = totalIncome() - totalSpent() - billsTotal(false);
    if (price <= 0) {
      host.innerHTML = `<div class="notice">Give the price first — hope is not a number.</div>`;
    } else if (price <= headroom) {
      host.innerHTML = `<div class="notice good"><strong>Yes — ${esc(label)} fits.</strong>
        After every recorded entry and every unpaid bill, the month still has ${money(headroom)} unallocated;
        this would leave ${money(headroom - price)}.</div>`;
    } else {
      host.innerHTML = `<div class="notice bad"><strong>Not this month — ${esc(label)} is ${money(price - headroom)} too far.</strong>
        Unallocated money after unpaid bills is ${money(headroom)}. It fits in about
        ${Math.max(1, Math.ceil((price - headroom) / Math.max(1, totalIncome() - totalPlanned() || 1)))} month(s)
        of the current buffer, or sooner if a category gives something back.</div>`;
    }
    return "stay";
  },
};

const CLICK_ACTIONS = {
  "del-income"(id) {
    state.income = state.income.filter((r) => r.id !== id);
  },
  "del-category"(id) {
    state.categories = state.categories.filter((c) => c.id !== id);
  },
  "edit-category"(id) {
    openCategoryEditor(id);
    return "stay"; // no re-render: the editor was just injected
  },
  "close-editor"() {
    const host = $("#category-editor");
    if (host) host.innerHTML = "";
    return "stay";
  },
  "del-expense"(id) {
    state.expenses = state.expenses.filter((e) => e.id !== id);
  },
  "del-bill"(id) {
    state.bills = state.bills.filter((b) => b.id !== id);
  },
  "toggle-bill"(id) {
    const b = state.bills.find((x) => x.id === id);
    if (b) b.paid = !b.paid;
  },
  "del-goal"(id) {
    state.goals = state.goals.filter((g) => g.id !== id);
  },
  /* A plain JSON download of the whole household — the escape hatch
     that makes local-only storage feel safe rather than fragile. */
  "export-data"() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pantry-and-purse-backup.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return "stay";
  },
};

document.addEventListener("submit", (event) => {
  const form = event.target.closest("form[data-form]");
  if (!form) return;
  event.preventDefault();
  const handler = FORM_HANDLERS[form.dataset.form];
  if (!handler) return;
  const outcome = handler(form, form.dataset.id);
  persist();
  if (outcome !== "stay") render();
});

document.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-act]");
  if (!btn) return;
  const action = CLICK_ACTIONS[btn.dataset.act];
  if (!action) return;
  const outcome = action(btn.dataset.id);
  persist();
  if (outcome !== "stay") render();
});

$("#wipe").addEventListener("click", () => {
  if (window.confirm("Replace your saved figures with the sample household?")) {
    resetHousehold();
  }
});

window.addEventListener("hashchange", render);
render();
