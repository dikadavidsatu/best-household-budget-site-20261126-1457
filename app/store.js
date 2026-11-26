// store.js — household state: load, save, and every sum the site shows.
//
// State lives in memory as one object and is persisted to localStorage
// under a versioned key after every change, so a family can edit budgets,
// add transactions, mark bills paid and feed their goals, then close the
// tab and find it all still there. "Reset demo data" in the footer throws
// the saved copy away and reseeds from data.js.

import { HOUSEHOLD, INCOME, CATEGORIES, TRANSACTIONS, BILLS, GOALS } from './data.js';

const KEY = 'hearth-ledger-v1';

function seed() {
  return {
    household: structuredClone(HOUSEHOLD),
    income: structuredClone(INCOME),
    categories: structuredClone(CATEGORIES),
    transactions: structuredClone(TRANSACTIONS),
    bills: structuredClone(BILLS),
    goals: structuredClone(GOALS),
  };
}

export const store = {
  state: load(),
  save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.state));
    } catch {
      /* private mode: the site still works for the session */
    }
  },
  reset() {
    this.state = seed();
    try {
      localStorage.removeItem(KEY);
    } catch { /* ignore */ }
    this.save();
  },
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.categories)) return parsed;
    }
  } catch { /* fall through to seed */ }
  return seed();
}

// ---- derived figures -------------------------------------------------

export const fmt = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmt0 = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export function totalIncome(state = store.state) {
  return state.income.reduce((s, i) => s + i.amount, 0);
}

export function spentByCategory(state = store.state) {
  const map = new Map(state.categories.map((c) => [c.id, 0]));
  for (const t of state.transactions) {
    if (map.has(t.category)) map.set(t.category, map.get(t.category) + t.amount);
  }
  return map;
}

export function totalSpent(state = store.state) {
  return state.transactions.reduce((s, t) => s + t.amount, 0);
}

export function totalBudget(state = store.state) {
  return state.categories.reduce((s, c) => s + c.budget, 0);
}

// Money actually moved into savings/debt categories counts as "kept",
// not as spent on living — the dashboard separates the two.
export function keptAside(state = store.state) {
  const spent = spentByCategory(state);
  let kept = 0;
  for (const c of state.categories) if (c.kind === 'save') kept += spent.get(c.id) ?? 0;
  return kept;
}

export function livingSpent(state = store.state) {
  return totalSpent(state) - keptAside(state);
}

export function splitByKind(state = store.state) {
  const spent = spentByCategory(state);
  const out = { need: 0, want: 0, save: 0 };
  for (const c of state.categories) out[c.kind] += spent.get(c.id) ?? 0;
  return out;
}

export function budgetByKind(state = store.state) {
  const out = { need: 0, want: 0, save: 0 };
  for (const c of state.categories) out[c.kind] += c.budget;
  return out;
}

export function billsDue(state = store.state) {
  const unpaid = state.bills.filter((b) => !b.paid);
  return {
    unpaid,
    unpaidTotal: unpaid.reduce((s, b) => s + b.amount, 0),
    paidTotal: state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0),
  };
}

export function goalProgress(goal) {
  return Math.min(100, Math.round((goal.saved / goal.target) * 100));
}

export function monthsToGoal(goal) {
  const left = goal.target - goal.saved;
  if (left <= 0) return 0;
  if (!goal.monthly) return Infinity;
  return Math.ceil(left / goal.monthly);
}

let counter = 1000;
export function nextId(prefix) {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
}
