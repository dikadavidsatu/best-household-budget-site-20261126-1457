// main.js — hash router and page wiring for Hearth & Ledger.
//
// Routes: #/ dashboard · #/budget · #/transactions · #/bills · #/goals ·
// #/tools · #/guide. Unknown hashes fall back to the dashboard. Every
// navigation re-renders from live store state, and charts are drawn by
// the views themselves right after their canvas exists.

import { store } from './store.js';
import {
  viewDashboard, viewBudget, viewTransactions, viewBills, viewGoals,
  viewTools, viewGuide,
} from './views.js';

const ROUTES = {
  '': ['dashboard', viewDashboard],
  budget: ['budget', viewBudget],
  transactions: ['transactions', viewTransactions],
  bills: ['bills', viewBills],
  goals: ['goals', viewGoals],
  tools: ['tools', viewTools],
  guide: ['guide', viewGuide],
};

function render() {
  const key = location.hash.replace(/^#\//, '').split('?')[0];
  const [nav, view] = ROUTES[key] ?? ROUTES[''];
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === nav);
  });
  view(document.getElementById('app'));
  window.scrollTo({ top: 0 });
}

window.addEventListener('hashchange', render);

// Canvases size themselves from their layout box; a resize (or a phone
// rotating) deserves one clean redraw of the current page.
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(render, 180);
});

document.getElementById('reset-data').addEventListener('click', () => {
  store.reset();
  render();
});

render();
