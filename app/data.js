// data.js — the seed household for Hearth & Ledger.
//
// A fictional two-earner household, the Riveras, with one full month of
// real-looking figures: income sources, category budgets in the 50/30/20
// shape, November 2026 transactions, recurring bills and savings goals.
// The store (store.js) loads this on first run and then persists whatever
// the family changes in localStorage, so the demo data is a starting
// point, never a cage.

export const HOUSEHOLD = {
  name: 'The Rivera Household',
  monthLabel: 'November 2026',
  members: ['Maya (salary)', 'Tomás (salary)', 'Freelance design'],
};

export const INCOME = [
  { id: 'inc-1', source: 'Maya — Northwind Studio salary', amount: 3420, day: 1 },
  { id: 'inc-2', source: 'Tomás — City Transit salary', amount: 2680, day: 15 },
  { id: 'inc-3', source: 'Freelance design (Maya)', amount: 540, day: 9 },
  { id: 'inc-4', source: 'Cashback & interest', amount: 38, day: 20 },
];

// kind: need | want | save — the 50/30/20 split the planner checks against.
export const CATEGORIES = [
  { id: 'housing', name: 'Housing & rent', kind: 'need', budget: 1650, color: '#b4552d' },
  { id: 'utilities', name: 'Utilities & bills', kind: 'need', budget: 320, color: '#c98a2b' },
  { id: 'groceries', name: 'Groceries', kind: 'need', budget: 720, color: '#5d7d3a' },
  { id: 'transport', name: 'Transport', kind: 'need', budget: 340, color: '#4a6fa5' },
  { id: 'health', name: 'Health & pharmacy', kind: 'need', budget: 210, color: '#7a5ba6' },
  { id: 'insurance', name: 'Insurance', kind: 'need', budget: 260, color: '#546e7a' },
  { id: 'dining', name: 'Dining out', kind: 'want', budget: 300, color: '#c2547a' },
  { id: 'fun', name: 'Fun & streaming', kind: 'want', budget: 190, color: '#d2691e' },
  { id: 'shopping', name: 'Shopping & home', kind: 'want', budget: 380, color: '#8d6e63' },
  { id: 'kids', name: 'Kids & school', kind: 'want', budget: 260, color: '#00838f' },
  { id: 'savings', name: 'Savings & goals', kind: 'save', budget: 900, color: '#2e7d52' },
  { id: 'debt', name: 'Debt payoff (extra)', kind: 'save', budget: 250, color: '#37474f' },
];

// date is a day of November 2026; amount is money out (positive).
export const TRANSACTIONS = [
  { id: 't01', date: 1, label: 'Rent — Maple Court flat', category: 'housing', amount: 1650 },
  { id: 't02', date: 1, label: 'Electricity — City Power', category: 'utilities', amount: 96.4 },
  { id: 't03', date: 2, label: 'Weekly shop — FreshMart', category: 'groceries', amount: 148.22 },
  { id: 't04', date: 2, label: 'Water & sewer', category: 'utilities', amount: 41.75 },
  { id: 't05', date: 3, label: 'Fuel — Route 9 petrol', category: 'transport', amount: 52.3 },
  { id: 't06', date: 4, label: 'Pharmacy — vitamins & refills', category: 'health', amount: 38.9 },
  { id: 't07', date: 5, label: 'Car insurance (monthly)', category: 'insurance', amount: 128 },
  { id: 't08', date: 5, label: 'Home insurance (monthly)', category: 'insurance', amount: 74 },
  { id: 't09', date: 6, label: 'Dinner — Casa Verde (family)', category: 'dining', amount: 86.5 },
  { id: 't10', date: 7, label: 'Weekly shop — FreshMart', category: 'groceries', amount: 162.84 },
  { id: 't11', date: 8, label: 'Streaming bundle', category: 'fun', amount: 27.99 },
  { id: 't12', date: 9, label: 'Transfer to Holiday Fund', category: 'savings', amount: 300 },
  { id: 't13', date: 9, label: 'Transfer to Emergency Fund', category: 'savings', amount: 350 },
  { id: 't14', date: 10, label: 'School lunch top-up', category: 'kids', amount: 45 },
  { id: 't15', date: 10, label: 'Extra card payment', category: 'debt', amount: 250 },
  { id: 't16', date: 11, label: 'Broadband — NorthLink', category: 'utilities', amount: 59.99 },
  { id: 't17', date: 12, label: 'Weekly shop — Market Basket', category: 'groceries', amount: 139.47 },
  { id: 't18', date: 13, label: 'Bus passes (2 monthly)', category: 'transport', amount: 98 },
  { id: 't19', date: 14, label: 'New winter boots — Ana', category: 'shopping', amount: 74.5 },
  { id: 't20', date: 15, label: 'Dentist — check-up copay', category: 'health', amount: 60 },
  { id: 't21', date: 16, label: 'Cinema — family matinee', category: 'fun', amount: 42 },
  { id: 't22', date: 17, label: 'Weekly shop — FreshMart', category: 'groceries', amount: 155.31 },
  { id: 't23', date: 18, label: 'Coffee & bakery treats', category: 'dining', amount: 23.6 },
  { id: 't24', date: 19, label: 'Kitchen shelf & storage boxes', category: 'shopping', amount: 61.25 },
  { id: 't25', date: 20, label: 'Mobile phones (2 lines)', category: 'utilities', amount: 68 },
  { id: 't26', date: 21, label: 'Kids — art class materials', category: 'kids', amount: 32.4 },
  { id: 't27', date: 22, label: 'Fuel — Route 9 petrol', category: 'transport', amount: 48.75 },
  { id: 't28', date: 24, label: 'Weekly shop — FreshMart', category: 'groceries', amount: 141.09 },
  { id: 't29', date: 25, label: 'Transfer to Car Replacement', category: 'savings', amount: 250 },
  { id: 't30', date: 25, label: 'Takeaway — noodle night', category: 'dining', amount: 39.8 },
];

export const BILLS = [
  { id: 'b1', name: 'Rent — Maple Court', amount: 1650, dueDay: 1, autopay: true, paid: true },
  { id: 'b2', name: 'Electricity — City Power', amount: 96.4, dueDay: 3, autopay: true, paid: true },
  { id: 'b3', name: 'Water & sewer', amount: 41.75, dueDay: 5, autopay: false, paid: true },
  { id: 'b4', name: 'Car insurance', amount: 128, dueDay: 5, autopay: true, paid: true },
  { id: 'b5', name: 'Broadband — NorthLink', amount: 59.99, dueDay: 11, autopay: true, paid: true },
  { id: 'b6', name: 'Mobile phones (2 lines)', amount: 68, dueDay: 20, autopay: true, paid: true },
  { id: 'b7', name: 'Gym — Riverside Fitness', amount: 44, dueDay: 27, autopay: false, paid: false },
  { id: 'b8', name: 'Renters contents cover', amount: 18.5, dueDay: 28, autopay: true, paid: false },
  { id: 'b9', name: 'Council services charge', amount: 57, dueDay: 30, autopay: false, paid: false },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 10000, saved: 6850, monthly: 350, note: 'Six months of essentials — the family safety net.' },
  { id: 'g2', name: 'Holiday fund — Lisbon, July', target: 2400, saved: 1380, monthly: 300, note: 'Flights, a small apartment near Alfama, and plenty of pastéis.' },
  { id: 'g3', name: 'Car replacement', target: 6000, saved: 2150, monthly: 250, note: 'The hatchback is 11 years old; a reliable used estate by next winter.' },
  { id: 'g4', name: 'New laptop for Maya', target: 1200, saved: 940, monthly: 130, note: 'Freelance work pays for the tools it needs.' },
];

// Six months of totals for the dashboard trend chart (Jun → Nov 2026).
export const TREND = [
  { month: 'Jun', income: 6310, spent: 5985 },
  { month: 'Jul', income: 6480, spent: 6210 },
  { month: 'Aug', income: 6590, spent: 6048 },
  { month: 'Sep', income: 6415, spent: 5892 },
  { month: 'Oct', income: 6620, spent: 6104 },
  { month: 'Nov', income: 6678, spent: 0 }, // November spent is computed live
];

export const GUIDE_ARTICLES = [
  {
    id: 'fifty-thirty-twenty',
    title: 'The 50/30/20 rule, in plain words',
    body: [
      'Split your take-home pay three ways: about 50% for needs (rent, bills, groceries, transport), 30% for wants (eating out, fun, treats), and 20% for savings and extra debt payoff. It is a compass, not a law — a household in an expensive city may run 60/25/15 for a while and still be on track.',
      'Hearth & Ledger colours every category as a need, a want or saving, and the Budget page shows your live split against the rule. If needs creep past 60%, the fix is rarely the coffee — it is the big three: housing, transport and food. Change one big number and the whole split moves.',
    ],
  },
  {
    id: 'emergency-fund',
    title: 'An emergency fund that actually gets built',
    body: [
      'Aim first for $1,000, then one month of essentials, then three to six months. The Riveras keep theirs in a separate savings account so a bad week cannot quietly spend it.',
      'Use the Tools page calculator: tell it your essential monthly spending and how many months you want covered, and it works out the target and the monthly amount to get there in a year. Small automatic transfers on payday beat large heroic ones in a good month.',
    ],
  },
  {
    id: 'weekly-check-in',
    title: 'The 15-minute weekly money check-in',
    body: [
      'Once a week — the Riveras do it Sunday after lunch — open the Dashboard, glance at the category bars, and check the bills due in the next seven days. Fifteen minutes, no blame, coffee allowed.',
      'Three questions only: Did anything surprise us? Is any category past 80% with more than a week left? What is one small change for next week? Households that check in weekly catch the leaking tap subscriptions and the grocery drift while they are still small.',
    ],
  },
  {
    id: 'sinking-funds',
    title: 'Sinking funds: no more "unexpected" bills',
    body: [
      'Car insurance, holidays, school shoes and the boiler service are not surprises — they are irregular, which is different. A sinking fund puts a little aside every month for each one, so the bill lands on money that was already waiting for it.',
      'That is exactly what the Goals page is for: give the bill a name, a target and a monthly amount, and watch the bar fill before the bill arrives.',
    ],
  },
];
