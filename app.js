'use strict';

import { authClient } from './auth.js';

// 1. DOM helpers, icons and date formatting
const $ = (id) => document.getElementById(id);
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const paths = {
  home: '<path d="m3 10 9-7 9 7v11H3z"/><path d="M9 21v-8h6v8"/>',
  activity: '<path d="M4 7h16m-4-4 4 4-4 4M20 17H4m4-4-4 4 4 4"/>',
  budget: '<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 10h18m-6 5h3"/>',
  goal: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  chart: '<path d="M3 21h18M6 17v-5m6 5V4m6 13V8"/>',
  more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  settings:
    '<path d="m9 3 1 3h4l1-3 4 3-2 3 2 3 3 1-2 5-3-1-3 2-1 3-5-1v-3l-3-2-3 1-1-5 3-1 2-3-1-3z"/><circle cx="12" cy="12" r="3"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  minus: '<path d="M4 12h16"/>',
  up: '<path d="m5 19 14-14m-9 0h9v9"/>',
  down: '<path d="m5 5 14 14m-9 0h9v-9"/>',
  wallet: '<rect x="3" y="6" width="18" height="15" rx="3"/><path d="M4 7V5l13-3v4m4 8h-6v4h6"/>',
  food: '<path d="M4 2v7c0 3 6 3 6 0V2M7 2v20M18 22V2c-4 2-5 8-5 12h5"/>',
  transport:
    '<rect x="4" y="3" width="16" height="16" rx="4"/><path d="M4 11h16M7 19v3m10-3v3M8 15h1m6 0h1"/>',
  rent: '<path d="m3 10 9-7 9 7v11H3z"/><path d="M9 21v-8h6v8"/>',
  bag: '<path d="M4 8h16l-1 13H5zM8 9V6a4 4 0 0 1 8 0v3"/>',
  health: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M9 5V3h6v2m-3 5v7m-4-3.5h8"/>',
  bill: '<path d="M5 3h14v19l-3-2-4 2-4-2-3 2zM8 8h8m-8 4h8m-8 4h5"/>',
  gift: '<rect x="3" y="9" width="18" height="4" rx="1"/><path d="M5 13v9h14v-9M12 9v13m0-13C2 9 6 0 10 4l2 5c10 0 6-9 2-5z"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M3 21c0-5 4-8 9-8s9 3 9 8z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 20h4"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
};
const icon = (n) => /* HTML */ `
  <svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${paths[n] || paths.bag}</svg>
`;
const dateKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => dateKey(new Date()),
  month = () => today().slice(0, 7);
const dateObj = (s) => new Date(s + 'T12:00:00');
const fmtDate = (s) =>
  dateObj(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtMonth = (s) =>
  dateObj(s + '-01').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
const uid = () =>
  globalThis.crypto?.randomUUID?.() ||
  Date.now().toString(36) + Math.random().toString(36).slice(2);
// 2. Workspace defaults and local data
const categories = [
  'Groceries',
  'Food & dining',
  'Rent',
  'Transport',
  'Utilities',
  'Health',
  'Shopping',
  'Entertainment',
  'Education',
  'Gifts & festivals',
  'EMI',
  'Salary',
  'Other',
];
const categoryIcons = {
  Groceries: 'bag',
  'Food & dining': 'food',
  Rent: 'rent',
  Transport: 'transport',
  Utilities: 'bill',
  Health: 'health',
  Shopping: 'bag',
  Entertainment: 'spark',
  Education: 'goal',
  'Gifts & festivals': 'gift',
  EMI: 'wallet',
  Salary: 'up',
  Other: 'more',
};
const methods = ['UPI', 'Cash', 'Card', 'Bank transfer', 'Other'];
const key = 'pocketplan-local-v1';
function sample() {
  let m = month(),
    d = new Date().getDate(),
    dt = (n) => `${m}-${String(Math.max(1, d - n)).padStart(2, '0')}`;
  let rows = [
    ['Monthly salary', 'Salary', 'income', 75000, 0, 'Bank transfer'],
    ['Kirana groceries', 'Groceries', 'expense', 3850, 1, 'UPI'],
    ['Metro recharge', 'Transport', 'expense', 1200, 2, 'UPI'],
    ['Dinner with family', 'Food & dining', 'expense', 1400, 3, 'UPI'],
    ['House rent', 'Rent', 'expense', 18000, 4, 'Bank transfer'],
    ['Electricity bill', 'Utilities', 'expense', 2500, 5, 'UPI'],
    ['Pharmacy', 'Health', 'expense', 850, 6, 'Cash'],
    ['Festival gifts', 'Gifts & festivals', 'expense', 650, 7, 'Card'],
  ];
  return {
    version: 1,
    name: 'Gwthm',
    currency: 'INR',
    opening: 0,
    example: true,
    settings: { mode: 'light' },
    categories: [...categories],
    transactions: rows.map(([name, category, type, amount, n, method]) => ({
      id: uid(),
      name,
      category,
      type,
      amount,
      date: dt(n),
      method,
    })),
    budgets: [
      { category: 'Groceries', limit: 12000 },
      { category: 'Food & dining', limit: 5000 },
      { category: 'Transport', limit: 4000 },
    ],
    goals: [
      { id: uid(), name: 'Emergency fund', target: 150000, saved: 35000 },
      { id: uid(), name: 'Festive travel', target: 60000, saved: 18000 },
    ],
    bills: [
      {
        id: uid(),
        name: 'Internet',
        category: 'Utilities',
        amount: 999,
        day: 12,
        method: 'UPI',
        paid: '',
      },
      {
        id: uid(),
        name: 'House rent',
        category: 'Rent',
        amount: 18000,
        day: 5,
        method: 'Bank transfer',
        paid: '',
      },
    ],
  };
}
function migrate(old) {
  let map = { Food: 'Food & dining', Medicine: 'Health', Gifts: 'Gifts & festivals' };
  let cat = (c) => map[c] || c,
    base = sample();
  return {
    ...base,
    name: old.name || 'Friend',
    currency: old.currency || 'INR',
    example: !!old.example,
    categories: [...new Set([...categories, ...(old.categories || []).map(cat)])],
    transactions: (old.transactions || []).map((t) => ({
      ...t,
      category: cat(t.category),
      method: 'Other',
    })),
    budgets: (old.budgets || []).map((b) => ({ ...b, category: cat(b.category) })),
    goals: old.goals || [],
    bills: [],
  };
}
function loadData(storageKey) {
  try {
    let saved = localStorage.getItem(storageKey),
      old = storageKey === key ? localStorage.getItem('finwise-local-v1') : null;
    let loaded = saved ? JSON.parse(saved) : old ? migrate(JSON.parse(old)) : sample();
    if (loaded.example && loaded.name === 'Aarav') loaded.name = 'Gwthm';
    return loaded;
  } catch {
    return sample();
  }
}
let storageKey = key,
  data = loadData(storageKey),
  authUser = null,
  authReady = false,
  authMode = 'sign-in';
let route = 'home',
  period = month(),
  query = '',
  filter = 'all',
  filterMonth = '',
  toastTimer,
  entered = false;
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    notify('Storage is unavailable. Export a backup to keep your records.');
  }
}
function notify(s) {
  $('toast').textContent = s;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('toast').hidden = true), 3000);
}
function authErrorMessage(error, fallback) {
  const message = error instanceof Error ? error.message : '';
  if (/fetch|network|dns|name_not_resolved/i.test(message))
    return 'Cannot reach Neon Auth. Check your internet connection or DNS settings, then try again.';
  return message || fallback;
}
// 3. Financial calculations and display formatting
const money = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: data.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n || 0);
const sum = (ts, type) => ts.filter((t) => t.type === type).reduce((a, t) => a + t.amount, 0);
const net = (ts) => sum(ts, 'income') - sum(ts, 'expense');
const monthly = () => data.transactions.filter((t) => t.date.startsWith(period));
const spent = (c) =>
  sum(
    monthly().filter((t) => t.category === c),
    'expense',
  );
const sorted = (ts) => [...ts].sort((a, b) => b.date.localeCompare(a.date));
function due(b) {
  let now = new Date(),
    y = now.getFullYear(),
    m = now.getMonth();
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(b.paid) && b.paid >= month()) {
    let [py, pm] = b.paid.split('-').map(Number);
    y = py;
    m = pm;
  }
  let last = new Date(y, m + 1, 0).getDate();
  return dateKey(new Date(y, m, Math.min(b.day, last)));
}
const nextBills = () => [...data.bills].sort((a, b) => due(a).localeCompare(due(b)));
const catIcon = (c) => icon(categoryIcons[c] || 'bag');
const pct = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0);
const meter = (a, b) => /* HTML */ `
  <div class="progress">
    <i class="${a > b ? 'over' : ''}" style="width:${Math.min(100, Math.max(0, pct(a, b)))}%"></i>
  </div>
`;
// 4. Shared interface components and navigation
const brand = () => /* HTML */ `
  <div class="brand">
    <img src="./assets/logo.svg" alt="" />
    <div>
      <div class="brand-name">PocketPlan</div>
      <div class="brand-sub">A budget that's always with you.</div>
    </div>
  </div>
`;
const navItems = [
  ['home', 'Home', 'home'],
  ['activity', 'Activity', 'activity'],
  ['budgets', 'Budgets', 'budget'],
  ['goals', 'Goals', 'goal'],
  ['insights', 'Insights', 'chart'],
  ['bills', 'Bills', 'bill'],
  ['settings', 'Settings', 'settings'],
];
function navButton([r, label, ic], mobile = false) {
  let active =
    route === r ||
    (r === 'more' && ['insights', 'bills', 'settings', 'categories'].includes(route));
  return /* HTML */ `
    <button
      data-route="${r}"
      class="${active ? 'active' : ''}"
      ${active ? 'aria-current="page"' : ''}
    >
      ${
        mobile
          ? /* HTML */ `
              <span>${icon(ic)}</span>
            `
          : icon(ic)
      }${label}
    </button>
  `;
}
function shell(content) {
  return /* HTML */ `
    <div class="shell">
      <aside class="sidebar">
        ${brand()}
        <div class="nav-caption">Workspace</div>
        <nav class="side-nav">${navItems.map((n) => navButton(n)).join('')}</nav>
        <button class="side-profile" data-route="settings">
          <span class="avatar">${esc(data.name.slice(0, 1).toUpperCase())}</span>
          <span>
            <b>${esc(data.name)}</b>
            <br />
            <span class="small">Personal profile</span>
          </span>
        </button>
      </aside>
      <main class="main">
        <div class="mobile-brand">
          ${brand()}
          <button class="icon-btn" data-route="settings" aria-label="Settings">
            ${icon('settings')}
          </button>
        </div>
        ${content}
      </main>
      <nav class="bottom-nav" aria-label="Main navigation">
        ${[...navItems.slice(0, 4), ['more', 'More', 'more']].map((n) => navButton(n, true)).join('')}
      </nav>
    </div>
  `;
}
const button = (label, action, ic = 'plus', cls = 'primary', id = '') => /* HTML */ `
  <button type="button" class="btn ${cls}" data-action="${action}" data-id="${esc(id)}">
    ${icon(ic)}${label}
  </button>
`;
function head(kicker, title, sub, actions = '') {
  return /* HTML */ `
    <header class="page-head">
      <div>
        <div class="eyebrow">${kicker}</div>
        <h1>${title}</h1>
        <p class="sub">${sub}</p>
      </div>
      <div class="head-actions">${actions}</div>
    </header>
  `;
}
const section = (title, sub = '', action = '') => /* HTML */ `
  <div class="section-head">
    <div>
      <h2>${title}</h2>
      ${
        sub
          ? /* HTML */ `
              <p>${sub}</p>
            `
          : ''
      }
    </div>
    ${action}
  </div>
`;
const link = (label, r) => /* HTML */ `
  <button class="link" data-route="${r}">${label} →</button>
`;
function txRow(t) {
  return /* HTML */ `
    <button class="tx-row" data-action="edit-tx" data-id="${esc(t.id)}">
      <span class="category-icon">${catIcon(t.category)}</span>
      <span>
        <div class="tx-title">${esc(t.name)}</div>
        <div class="tx-meta">${esc(t.category)} · ${fmtDate(t.date)} · ${esc(t.method)}</div>
      </span>
      <span class="tx-value ${t.type === 'income' ? 'income-value' : 'expense-value'}">
        ${t.type === 'income' ? '+' : '−'}${money(t.amount)}
      </span>
    </button>
  `;
}
function budgetItem(b) {
  let used = spent(b.category);
  return /* HTML */ `
    <div class="budget-item">
      <div class="row-between">
        <strong>${esc(b.category)}</strong>
        <span class="small">${pct(used, b.limit)}%</span>
      </div>
      ${meter(used, b.limit)}
      <div class="small">${money(used)} of ${money(b.limit)}</div>
    </div>
  `;
}
function goalCard(g) {
  return /* HTML */ `
    <section class="card goal-card">
      <div class="goal-top">
        <span class="category-icon">${icon('goal')}</span>
        <h3>${esc(g.name)}</h3>
      </div>
      <strong>${money(g.saved)}</strong>
      <div class="small">of ${money(g.target)} target</div>
      ${meter(g.saved, g.target)}
      <div class="row-between">
        <span class="small">${pct(g.saved, g.target)}% complete</span>
        <button class="link" data-action="contribute" data-id="${esc(g.id)}">Add savings</button>
      </div>
      <button class="link" data-action="edit-goal" data-id="${esc(g.id)}">Edit goal</button>
    </section>
  `;
}
function monthPicker() {
  return /* HTML */ `
    <input class="field" id="period" type="month" aria-label="Reporting month" value="${period}" />
  `;
}
// 5. Application screens
function home() {
  let ts = monthly(),
    inc = sum(ts, 'income'),
    out = sum(ts, 'expense'),
    available = data.opening + net(data.transactions);
  let budget = data.budgets.reduce((a, b) => a + b.limit, 0),
    used = data.budgets.reduce((a, b) => a + spent(b.category), 0);
  let greeting = data.name ? `Hi ${esc(data.name)}` : 'Welcome back';
  return (
    head(
      'Personal workspace',
      greeting,
      `Your financial overview for ${fmtMonth(period)}.`,
      monthPicker() + button('Add transaction', 'add-tx'),
    ) +
    (data.example
      ? /* HTML */ `
          <div class="notice">
            <span>Example workspace · Explore freely or start fresh in Settings.</span>
            ${link('Settings', 'settings')}
          </div>
        `
      : '') +
    /* HTML */ `
      <div class="dashboard-grid">
        <div class="stack">
          <section class="balance-card">
            <div class="hero-art"></div>
            <div class="balance-label">${icon('wallet')} Available balance</div>
            <div class="balance-amount">${money(available)}</div>
            <p class="balance-note">Across all recorded activity</p>
            <div class="balance-metrics">
              <div class="metric">
                <span class="metric-icon">${icon('down')}</span>
                <span>
                  <small>Income · this view</small>
                  <strong>${money(inc)}</strong>
                </span>
              </div>
              <div class="metric">
                <span class="metric-icon">${icon('up')}</span>
                <span>
                  <small>Expenses · this view</small>
                  <strong>${money(out)}</strong>
                </span>
              </div>
            </div>
          </section>
          <div class="quick-actions">
            ${[
              ['add-expense', 'Expense', 'up'],
              ['add-income', 'Income', 'down'],
              ['add-bill', 'Plan a bill', 'bill'],
            ]
              .map(
                ([a, l, i]) => /* HTML */ `
                  <button class="quick" data-action="${a}">
                    <span class="quick-icon">${icon(i)}</span>
                    ${l}
                  </button>
                `,
              )
              .join('')}
          </div>
          <section class="card">
            ${section('Recent activity', 'Latest recorded transactions', link('View all', 'activity'))}
            ${sorted(data.transactions).slice(0, 5).map(txRow).join('') || '<p class="empty">Add your first transaction.</p>'}
          </section>
        </div>
        <div class="stack">
          <section class="card">
            ${section('Budget overview', fmtMonth(period), link('Manage', 'budgets'))}
            <div class="budget-total">${money(used)}</div>
            <div class="small">of ${money(budget)} planned</div>
            ${meter(used, budget)}
            ${data.budgets.slice(0, 3).map(budgetItem).join('') || '<p class="empty">Set a category budget.</p>'}
          </section>
          <section class="card">
            ${section('Savings goals', 'Your progress', link('View', 'goals'))}
            ${
              data.goals
                .slice(0, 2)
                .map(
                  (g) => /* HTML */ `
                    <div class="budget-item">
                      <div class="row-between">
                        <b>${esc(g.name)}</b>
                        <span class="small">${pct(g.saved, g.target)}%</span>
                      </div>
                      ${meter(g.saved, g.target)}
                      <div class="small">${money(g.saved)} of ${money(g.target)}</div>
                    </div>
                  `,
                )
                .join('') || '<p class="empty">Create a savings goal.</p>'
            }
          </section>
          <section class="card">
            ${section('Upcoming bills', 'Monthly plans', link('View', 'bills'))}
            ${
              nextBills()
                .slice(0, 2)
                .map(
                  (b) => /* HTML */ `
                    <div class="budget-item row-between">
                      <span>
                        <b>${esc(b.name)}</b>
                        <br />
                        <span class="small">${fmtDate(due(b))}</span>
                      </span>
                      <b>${money(b.amount)}</b>
                    </div>
                  `,
                )
                .join('') || '<p class="empty">No planned bills.</p>'
            }
          </section>
        </div>
      </div>
    `
  );
}
function activity() {
  let ts = sorted(data.transactions).filter(
    (t) =>
      (filter === 'all' || t.type === filter) &&
      (!filterMonth || t.date.startsWith(filterMonth)) &&
      `${t.name} ${t.category} ${t.method}`.toLowerCase().includes(query.toLowerCase()),
  );
  let groups = {};
  for (let t of ts) (groups[t.date.slice(0, 7)] ??= []).push(t);
  return (
    head(
      'Ledger',
      'Activity',
      'Review your income and expenses.',
      button('Add transaction', 'add-tx'),
    ) +
    /* HTML */ `
      <div class="filters">
        <input
          class="field"
          id="search"
          placeholder="Search activity"
          aria-label="Search activity"
          value="${esc(query)}"
        />
        <select class="field" id="filter" aria-label="Transaction type">
          ${[
            ['all', 'All types'],
            ['income', 'Income'],
            ['expense', 'Expenses'],
          ]
            .map(
              ([v, l]) => /* HTML */ `
                <option value="${v}" ${v === filter ? 'selected' : ''}>${l}</option>
              `,
            )
            .join('')}
        </select>
        <input
          class="field"
          id="filterMonth"
          type="month"
          aria-label="Filter month"
          value="${filterMonth}"
        />
      </div>
      <div id="activityGroups" class="stack">
        ${
          Object.entries(groups)
            .map(
              ([m, rows]) => /* HTML */ `
                <section class="card">
                  ${section(fmtMonth(m), `${rows.length} transactions`)}${rows.map(txRow).join('')}
                </section>
              `,
            )
            .join('') || '<div class="card empty">No matching activity.</div>'
        }
      </div>
    `
  );
}
function budgets() {
  return (
    head(
      'Monthly planning',
      'Budgets',
      'Set spending limits for your categories.',
      button('Add budget', 'add-budget'),
    ) +
    /* HTML */ `
      <div class="filters">${monthPicker()}</div>
      <div class="cards-grid">
        ${
          data.budgets
            .map(
              (b) => /* HTML */ `
                <section class="card">
                  ${section(
                    esc(b.category),
                    'Monthly limit',
                    /* HTML */ `
                      <button class="link" data-action="edit-budget" data-id="${esc(b.category)}">
                        Edit
                      </button>
                    `,
                  )}
                  <div class="budget-total">${money(b.limit)}</div>
                  ${budgetItem(b)}
                </section>
              `,
            )
            .join('') || '<div class="card empty">No budgets yet.</div>'
        }
      </div>
    `
  );
}
function goals() {
  return (
    head(
      'Savings',
      'Goals',
      'Track progress toward what matters.',
      button('New goal', 'add-goal'),
    ) +
    /* HTML */ `
      <div class="cards-grid">
        ${data.goals.map(goalCard).join('') || '<div class="card empty">Create your first savings goal.</div>'}
      </div>
    `
  );
}
function insights() {
  let ts = monthly(),
    inc = sum(ts, 'income'),
    out = sum(ts, 'expense');
  let weeks = Array.from({ length: 5 }, (_, i) =>
    ts.filter((t) => Math.min(4, Math.floor((+t.date.slice(-2) - 1) / 7)) === i),
  );
  let vals = weeks.map((w) => [sum(w, 'income'), sum(w, 'expense')]),
    max = Math.max(1, ...vals.flat());
  let breakdown = data.categories
    .map((c) => [c, spent(c)])
    .filter((x) => x[1] > 0)
    .sort((a, b) => b[1] - a[1]);
  return (
    head('Analytics', 'Insights', 'Understand your monthly spending patterns.') +
    /* HTML */ `
      <div class="filters">
        ${monthPicker()}
        <span class="tag">FY ${financialYear(period)}</span>
      </div>
      <div class="cards-grid" style="margin-bottom:var(--gap)">
        ${[
          ['Income', inc],
          ['Expenses', out],
          ['Net flow', inc - out],
        ]
          .map(
            ([l, v]) => /* HTML */ `
              <section class="card">
                <div class="small">${l}</div>
                <div class="budget-total">${money(v)}</div>
              </section>
            `,
          )
          .join('')}
      </div>
      <div class="dashboard-grid">
        <section class="card">
          ${section('Cash flow', 'Weekly totals for the selected month')}
          <div class="bars" role="img" aria-label="Weekly income and expenses">
            ${vals
              .map(
                ([a, b]) => /* HTML */ `
                  <span class="bar-pair">
                    <i style="height:${(a / max) * 96}%;background:var(--accent)"></i>
                    <i style="height:${(b / max) * 96}%;background:#c4a3ff"></i>
                  </span>
                `,
              )
              .join('')}
          </div>
          <div class="bar-labels">
            ${vals
              .map(
                (_, i) => /* HTML */ `
                  <span>W${i + 1}</span>
                `,
              )
              .join('')}
          </div>
          <div class="legend">
            <span>
              <i class="dot" style="background:var(--accent)"></i>
              Income
            </span>
            <span>
              <i class="dot" style="background:#c4a3ff"></i>
              Expenses
            </span>
          </div>
        </section>
        <section class="card">
          ${section('Spending breakdown', 'By category')}${
            breakdown
              .map(
                ([c, v]) => /* HTML */ `
                  <div class="budget-item">
                    <div class="row-between">
                      <b>${esc(c)}</b>
                      <span>${money(v)}</span>
                    </div>
                    ${meter(v, out)}
                  </div>
                `,
              )
              .join('') || '<p class="empty">No expenses for this month.</p>'
          }
        </section>
      </div>
    `
  );
}
function financialYear(m) {
  let [y, n] = m.split('-').map(Number),
    start = n < 4 ? y - 1 : y;
  return start + '–' + String(start + 1).slice(-2);
}
function bills() {
  return (
    head(
      'Recurring plans',
      'Bills',
      'Plan monthly bills and record payments you have made.',
      button('Plan a bill', 'add-bill'),
    ) +
    /* HTML */ `
      <div class="cards-grid">
        ${
          nextBills()
            .map(
              (b) => /* HTML */ `
                <section class="card">
                  ${section(
                    esc(b.name),
                    `Next due · ${fmtDate(due(b))}`,
                    /* HTML */ `
                      <button class="link" data-action="edit-bill" data-id="${esc(b.id)}">
                        Edit
                      </button>
                    `,
                  )}
                  <div class="budget-total">${money(b.amount)}</div>
                  <p class="small">Monthly · ${esc(b.method)}</p>
                  <button
                    class="btn soft"
                    style="margin-top:14px"
                    data-action="pay-bill"
                    data-id="${esc(b.id)}"
                  >
                    ${icon('check')} Record payment
                  </button>
                </section>
              `,
            )
            .join('') || '<div class="card empty">No planned bills yet.</div>'
        }
      </div>
      <p class="sub" style="margin-top:15px">
        Recording a payment adds an expense to your ledger. PocketPlan does not transfer money.
      </p>
    `
  );
}
function more() {
  return (
    head('Workspace', 'More', 'Explore your tools and preferences.') +
    /* HTML */ `
      <div class="cards-grid">
        ${[
          ['insights', 'Insights', 'chart', 'Monthly reports and spending patterns'],
          ['bills', 'Bills', 'bill', 'Track upcoming monthly payments'],
          ['categories', 'Categories', 'bag', 'Manage spending categories'],
          ['settings', 'Settings', 'settings', 'Personalise your app and data'],
        ]
          .map(
            ([r, l, i, d]) => /* HTML */ `
              <button
                class="card quick"
                data-route="${r}"
                style="justify-items:start;text-align:left"
              >
                <span class="quick-icon">${icon(i)}</span>
                <h3>${l}</h3>
                <span class="small">${d}</span>
              </button>
            `,
          )
          .join('')}
      </div>
    `
  );
}
function categoryPage() {
  return (
    head(
      'Organisation',
      'Categories',
      'Manage the categories used in your ledger.',
      button('Add category', 'add-category'),
    ) +
    /* HTML */ `
      <section class="card">
        ${data.categories
          .map(
            (c) => /* HTML */ `
              <div class="settings-row">
                <span>${icon(categoryIcons[c] || 'bag')} &nbsp; ${esc(c)}</span>
                <span class="small">
                  ${data.transactions.filter((t) => t.category === c).length} entries
                </span>
              </div>
            `,
          )
          .join('')}
      </section>
    `
  );
}
function settings() {
  let s = data.settings;
  const opts = (items, v) =>
    items
      .map(
        ([k, l]) => /* HTML */ `
          <option value="${k}" ${k === v ? 'selected' : ''}>${l}</option>
        `,
      )
      .join('');
  return (
    head('Your workspace', 'Settings', 'Manage your PocketPlan workspace.') +
    /* HTML */ `
      <div class="dashboard-grid">
        <div class="stack">
          <section class="card">
            ${section('Display', 'Choose light or dark mode')}
            <label class="settings-row">
              Display mode
              <select id="mode">
                ${opts(
                  [
                    ['light', 'Light'],
                    ['dark', 'Dark'],
                  ],
                  s.mode,
                )}
              </select>
            </label>
          </section>
          <section class="card">
            ${section('Personal profile', 'Preferences for your workspace')}
            <div class="settings-row">
              <span>
                Name
                <br />
                <b>${esc(data.name)}</b>
              </span>
              ${button('Edit', 'edit-profile', 'user', 'secondary')}
            </div>
            <div class="settings-row">
              <span>
                Opening balance
                <br />
                <b>${money(data.opening)}</b>
              </span>
              ${button('Edit', 'opening', 'wallet', 'secondary')}
            </div>
            <label class="settings-row">
              Currency
              <select id="currency">
                ${opts(
                  ['INR', 'USD', 'GBP', 'EUR', 'CAD', 'AUD', 'JPY'].map((c) => [c, c]),
                  data.currency,
                )}
              </select>
            </label>
            <p class="small">
              Currency changes formatting only. Existing amounts are not converted.
            </p>
          </section>
        </div>
        <div class="stack">
          <section class="card">
            ${section('Your data', 'Stored on this device')}
            <p class="small">Export a backup before clearing browser storage.</p>
            <div class="actions" style="margin-top:12px">
              ${button('Backup', 'backup', 'wallet', 'secondary')}${button('Import', 'restore', 'down', 'secondary')}${button('CSV', 'csv', 'bill', 'secondary')}
            </div>
            <input id="restoreFile" type="file" accept=".json,application/json" hidden />
          </section>
          <section class="card">${section('Starting data')}</section>
        </div>
      </div>
    ` +
    /* HTML */ `<div class="actions">${button('Clear records', 'clear', 'minus', 'danger')}${button('Load examples', 'demo', 'activity', 'secondary')}</div></section>
  <section class="card">${section(
    authUser ? 'Google account' : 'Local workspace',
    authUser
      ? `Signed in as ${esc(authUser.email || 'Google user')}. Records stay on this device.`
      : 'Return to login without clearing your records.',
  )}
  ${button(authUser ? 'Sign out' : 'Return to login', 'return-login', 'back', 'secondary')}</section></div></div>`
  );
}
// 6. Routing, rendering and display preferences
const pages = {
  home,
  activity,
  budgets,
  goals,
  insights,
  bills,
  more,
  categories: categoryPage,
  settings,
};
function applyTheme() {
  let mode = data.settings.mode === 'dark' ? 'dark' : 'light';
  document.body.dataset.mode = mode;
  document.querySelector('meta[name="theme-color"]').content =
    mode === 'dark' ? '#161020' : '#ffffff';
}
function login() {
  const isSigningUp = authMode === 'sign-up';
  return /* HTML */ `
    <main class="login-screen">
      <section class="login-card">
        <div class="login-brand">
          <img src="./assets/logo.svg" alt="" />
          <span>PocketPlan</span>
        </div>
        <p class="login-tagline">A budget that's always with you.</p>
        <div class="login-divider"></div>
        <div class="eyebrow">Personal workspace</div>
        <h1>${isSigningUp ? 'Create your account' : 'Welcome back'}</h1>
        <p class="sub">
          ${isSigningUp ? 'Sign up with your email and password.' : 'Log in to your PocketPlan account.'}
        </p>
        <div class="form login-form">
          <form id="emailAuthForm" class="form">
            ${
              isSigningUp
                ? /* HTML */ `
                    <label>
                      Your name
                      <input
                        class="field"
                        name="name"
                        type="text"
                        autocomplete="name"
                        maxlength="80"
                        required
                      />
                    </label>
                  `
                : ''
            }
            <label>
              Email address
              <input
                class="field"
                id="loginEmail"
                name="email"
                type="email"
                autocomplete="email"
                placeholder="you@example.com"
                required
              />
            </label>
            <label>
              Password
              <input
                class="field"
                name="password"
                type="password"
                autocomplete="${isSigningUp ? 'new-password' : 'current-password'}"
                ${isSigningUp ? 'minlength="8"' : ''}
                required
              />
            </label>
            <button class="btn primary" type="submit" ${authReady ? '' : 'disabled'}>
              ${isSigningUp ? 'Create account' : 'Sign in with email'}
            </button>
            <button
              class="auth-mode-toggle"
              type="button"
              data-action="toggle-auth-mode"
              ${authReady ? '' : 'disabled'}
            >
              ${isSigningUp ? 'Already have an account? Sign in' : 'New here? Create an account'}
            </button>
          </form>
          <div class="auth-divider"><span>or continue with</span></div>
          <button
            class="btn secondary google-sign-in"
            type="button"
            data-action="google-sign-in"
            ${authReady ? '' : 'disabled'}
          >
            <svg class="google-mark" viewBox="0 0 48 48" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.27 5.48-4.78 7.18l7.73 6C44.4 38.05 46.98 31.9 46.98 24.55z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.54 2.56 10.78l7.97-6.19z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.14 1.45-4.89 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
              />
            </svg>
            ${authReady ? 'Continue with Google' : 'Checking sign-in…'}
          </button>
        </div>
        <button class="btn secondary local-entry" type="button" data-action="local-entry">
          Continue without signing in
        </button>
        <p class="small login-note">
          Local records stay on this device and are not synced to your Google account.
        </p>
      </section>
    </main>
  `;
}
async function signInWithGoogle(button) {
  const label = button.innerHTML;
  button.disabled = true;
  button.textContent = 'Opening Google…';
  try {
    const result = await authClient.signIn.social({
      provider: 'google',
      callbackURL: window.location.origin,
    });
    if (result.error) throw new Error(result.error.message || 'Google sign-in failed.');
  } catch (error) {
    notify(authErrorMessage(error, 'Google sign-in failed. Please try again.'));
    if (button.isConnected) {
      button.innerHTML = label;
      button.disabled = false;
    }
  }
}
function setAuthenticatedUser(user) {
  authUser = user;
  storageKey = `${key}:${user.id}`;
  data = loadData(storageKey);
  entered = true;
}
async function authenticateWithEmail(form) {
  const formData = new FormData(form);
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');
  const name = String(formData.get('name') || '').trim();
  const mode = authMode;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const result =
      mode === 'sign-up'
        ? await authClient.signUp.email({ name, email, password })
        : await authClient.signIn.email({ email, password });
    if (result.error) throw new Error(result.error.message || 'Email sign-in failed.');

    const sessionResult = await authClient.getSession();
    if (sessionResult.error)
      throw new Error(sessionResult.error.message || 'Could not load your account.');
    const user = sessionResult.data?.user;
    if (!user?.id) {
      if (mode === 'sign-up') {
        authMode = 'sign-in';
        render();
        notify('Account created. Sign in with your email and password.');
        return;
      }
      throw new Error('Sign-in completed without an active session. Please try again.');
    }

    setAuthenticatedUser(user);
    authMode = 'sign-in';
    save();
    go('home');
  } catch (error) {
    notify(authErrorMessage(error, 'Email sign-in failed. Please try again.'));
  } finally {
    if (submit.isConnected) submit.disabled = false;
  }
}
async function returnToLogin() {
  if (authUser) {
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error(result.error.message || 'Sign-out failed.');
    } catch (error) {
      notify(authErrorMessage(error, 'Could not sign out. Please try again.'));
      return;
    }
  }
  authUser = null;
  storageKey = key;
  data = loadData(storageKey);
  entered = false;
  go('home');
}
async function restoreSession() {
  try {
    const result = await authClient.getSession();
    if (result.error) throw new Error(result.error.message || 'Could not check your session.');
    const user = result.data?.user;
    if (user?.id) {
      setAuthenticatedUser(user);
    }
  } catch (error) {
    notify(authErrorMessage(error, 'Could not check your sign-in.'));
  } finally {
    authReady = true;
    readRoute();
  }
}
function render() {
  applyTheme();
  if (!entered) {
    $('app').innerHTML = login();
    return;
  }
  $('app').innerHTML = shell((pages[route] || home)());
}
function go(r) {
  if (!pages[r]) r = 'home';
  route = r;
  location.hash = r;
  render();
  window.scrollTo(0, 0);
}
function readRoute() {
  let r = location.hash.slice(1);
  route = pages[r] ? r : 'home';
  render();
  window.scrollTo(0, 0);
}
// 7. Forms and record editing
const field = (label, name, type, value = '', attrs = '') => /* HTML */ `
  <label>
    ${label}
    <input class="field" name="${name}" type="${type}" value="${esc(value)}" ${attrs} required />
  </label>
`;
const selectField = (label, name, values, value) => /* HTML */ `
  <label>
    ${label}
    <select class="field" name="${name}">
      ${values
        .map(
          (v) => /* HTML */ `
            <option value="${esc(v)}" ${v === value ? 'selected' : ''}>${esc(v)}</option>
          `,
        )
        .join('')}
    </select>
  </label>
`;
const amountField = (label, name, v = '') =>
  field(label, name, 'number', v, 'min="0.01" step="0.01" max="999999999"');
function modal(title, body, submit, remove = null, saveLabel = 'Save') {
  let d = $('dialog');
  $('dialogContent').innerHTML = /* HTML */ `
    <div class="modal-head">
      <h2>${esc(title)}</h2>
      <button class="icon-btn" data-action="close" aria-label="Close">${icon('close')}</button>
    </div>
    <form id="form" class="form">
      ${body}
      <div class="actions">
        ${remove ? button('Delete', 'delete', 'minus', 'danger') : ''}
        <button class="btn secondary" type="button" data-action="close">Cancel</button>
        <button class="btn primary" type="submit">${esc(saveLabel)}</button>
      </div>
    </form>
  `;
  d._remove = remove;
  $('form').onsubmit = (e) => {
    e.preventDefault();
    let f = Object.fromEntries(new FormData(e.currentTarget));
    if (submit(f) === false) return;
    d.close();
    save();
    render();
    notify('Saved successfully.');
  };
  d.showModal();
}
const remove = (list, item) => () => {
  data[list] = data[list].filter((x) => x !== item);
};
function editTx(id, type = 'expense') {
  let t = data.transactions.find((x) => x.id === id),
    v = t || {
      name: '',
      type,
      category: type === 'income' ? 'Salary' : 'Groceries',
      amount: '',
      date: today(),
      method: 'UPI',
    };
  modal(
    t ? 'Edit transaction' : 'Add transaction',
    field('Description', 'name', 'text', v.name, 'maxlength="100"') +
      selectField('Type', 'type', ['expense', 'income'], v.type) +
      selectField('Category', 'category', data.categories, v.category) +
      amountField('Amount', 'amount', v.amount) +
      field('Date', 'date', 'date', v.date, 'min="1900-01-01" max="2100-12-31"') +
      selectField('Payment method', 'method', methods, v.method),
    (f) => {
      if (!f.name.trim()) return false;
      f.name = f.name.trim();
      f.amount = Number(f.amount);
      if (t) Object.assign(t, f);
      else data.transactions.push({ id: uid(), ...f });
    },
    t ? remove('transactions', t) : null,
  );
}
function editBudget(id) {
  let b = data.budgets.find((x) => x.category === id),
    available = data.categories.filter(
      (c) => !data.budgets.some((x) => x.category === c) || c === id,
    );
  if (!available.length) {
    notify('Every category already has a budget.');
    return;
  }
  modal(
    b ? 'Edit budget' : 'New budget',
    selectField('Category', 'category', available, b?.category || available[0]) +
      amountField('Monthly limit', 'limit', b?.limit || ''),
    (f) => {
      f.limit = Number(f.limit);
      if (b) Object.assign(b, f);
      else data.budgets.push(f);
    },
    b ? remove('budgets', b) : null,
  );
}
function editGoal(id) {
  let g = data.goals.find((x) => x.id === id);
  modal(
    g ? 'Edit goal' : 'New savings goal',
    field('Goal name', 'name', 'text', g?.name || '', 'maxlength="100"') +
      amountField('Target amount', 'target', g?.target || '') +
      field(
        'Already saved',
        'saved',
        'number',
        g?.saved || 0,
        'min="0" step="0.01" max="999999999"',
      ),
    (f) => {
      if (!f.name.trim()) return false;
      f.name = f.name.trim();
      f.target = Number(f.target);
      f.saved = Number(f.saved);
      if (g) Object.assign(g, f);
      else data.goals.push({ id: uid(), ...f });
    },
    g ? remove('goals', g) : null,
  );
}
function contribute(id) {
  let g = data.goals.find((x) => x.id === id);
  if (!g) return;
  modal(
    'Add savings',
    amountField('Contribution', 'amount') +
      '<p class="small">Updates goal progress separately from your ledger.</p>',
    (f) => {
      g.saved = Math.round((g.saved + Number(f.amount)) * 100) / 100;
    },
  );
}
function editBill(id) {
  let b = data.bills.find((x) => x.id === id),
    v = b || { name: '', category: 'Utilities', amount: '', day: 1, method: 'UPI' };
  modal(
    b ? 'Edit bill' : 'Plan a monthly bill',
    field('Bill name', 'name', 'text', v.name, 'maxlength="100"') +
      selectField('Category', 'category', data.categories, v.category) +
      amountField('Expected amount', 'amount', v.amount) +
      field('Due day of month', 'day', 'number', v.day, 'min="1" max="31" step="1"') +
      selectField('Payment method', 'method', methods, v.method),
    (f) => {
      if (!f.name.trim()) return false;
      f.name = f.name.trim();
      f.amount = Number(f.amount);
      f.day = Number(f.day);
      if (b) Object.assign(b, f);
      else data.bills.push({ id: uid(), paid: '', ...f });
    },
    b ? remove('bills', b) : null,
  );
}
function recordBill(id) {
  let b = data.bills.find((x) => x.id === id);
  if (!b) return;
  let dueDate = due(b);
  modal(
    'Record bill payment',
    /* HTML */ `<p class="small">${esc(b.name)} · Due ${fmtDate(dueDate)}</p>` +
      amountField('Amount paid', 'amount', b.amount) +
      field('Payment date', 'date', 'date', today(), 'max="' + today() + '"') +
      selectField('Payment method', 'method', methods, b.method),
    (f) => {
      data.transactions.push({
        id: uid(),
        name: b.name,
        category: b.category,
        type: 'expense',
        amount: Number(f.amount),
        date: f.date,
        method: f.method,
      });
      b.paid = dueDate.slice(0, 7);
    },
    null,
    'Record payment',
  );
}
// 8. Exports and backup validation
function download(name, content, mime) {
  let u = URL.createObjectURL(new Blob([content], { type: mime })),
    a = document.createElement('a');
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1500);
}
function csv() {
  let cell = (v) => {
    let s = String(v ?? '');
    if (/^[=+@\-\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  };
  let rows = [
    ['Date', 'Description', 'Category', 'Type', 'Amount', 'Currency', 'Method'],
    ...sorted(data.transactions).map((t) => [
      t.date,
      t.name,
      t.category,
      t.type,
      t.amount,
      data.currency,
      t.method,
    ]),
  ];
  download(
    'pocketplan-activity.csv',
    rows.map((r) => r.map(cell).join(',')).join('\r\n'),
    'text/csv;charset=utf-8',
  );
}
function validBackup(d) {
  let str = (s) => typeof s === 'string' && s.length > 0 && s.length <= 200,
    num = (n) => Number.isFinite(n) && n >= 0 && n <= 999999999;
  return (
    d &&
    d.version === 1 &&
    str(d.name) &&
    ['INR', 'USD', 'GBP', 'EUR', 'CAD', 'AUD', 'JPY'].includes(d.currency) &&
    Number.isFinite(d.opening) &&
    d.settings &&
    ['light', 'dark'].includes(d.settings.mode) &&
    Array.isArray(d.categories) &&
    d.categories.every(str) &&
    new Set(d.categories).size === d.categories.length &&
    Array.isArray(d.transactions) &&
    d.transactions.every(
      (t) =>
        t &&
        str(t.id) &&
        str(t.name) &&
        d.categories.includes(t.category) &&
        ['income', 'expense'].includes(t.type) &&
        num(t.amount) &&
        /^\d{4}-\d{2}-\d{2}$/.test(t.date) &&
        !Number.isNaN(dateObj(t.date).getTime()) &&
        methods.includes(t.method),
    ) &&
    Array.isArray(d.budgets) &&
    d.budgets.every((b) => b && d.categories.includes(b.category) && num(b.limit) && b.limit > 0) &&
    Array.isArray(d.goals) &&
    d.goals.every(
      (g) => g && str(g.id) && str(g.name) && num(g.target) && g.target > 0 && num(g.saved),
    ) &&
    Array.isArray(d.bills) &&
    d.bills.every(
      (b) =>
        b &&
        str(b.id) &&
        str(b.name) &&
        d.categories.includes(b.category) &&
        num(b.amount) &&
        b.amount > 0 &&
        Number.isInteger(b.day) &&
        b.day >= 1 &&
        b.day <= 31 &&
        methods.includes(b.method) &&
        (b.paid === '' || /^\d{4}-(0[1-9]|1[0-2])$/.test(b.paid)),
    )
  );
}
// 9. User interactions
document.addEventListener('click', (e) => {
  let b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.route) {
    go(b.dataset.route);
    return;
  }
  let a = b.dataset.action,
    id = b.dataset.id;
  if (a === 'local-entry') {
    authUser = null;
    storageKey = key;
    data = loadData(storageKey);
    entered = true;
    go('home');
    return;
  }
  if (a === 'google-sign-in') {
    signInWithGoogle(b);
    return;
  }
  if (a === 'toggle-auth-mode') {
    const email = $('loginEmail')?.value || '';
    authMode = authMode === 'sign-in' ? 'sign-up' : 'sign-in';
    render();
    $('loginEmail').value = email;
    return;
  }
  if (a === 'close') {
    $('dialog').close();
    return;
  }
  if (a === 'delete') {
    let fn = $('dialog')._remove;
    if (fn && confirm('Delete this record?')) {
      fn();
      $('dialog').close();
      save();
      render();
      notify('Deleted.');
    }
    return;
  }
  if (a === 'add-tx' || a === 'edit-tx' || a === 'add-expense' || a === 'add-income') {
    editTx(id, a === 'add-income' ? 'income' : 'expense');
    return;
  }
  if (a === 'add-budget' || a === 'edit-budget') {
    editBudget(id);
    return;
  }
  if (a === 'add-goal' || a === 'edit-goal') {
    editGoal(id);
    return;
  }
  if (a === 'contribute') {
    contribute(id);
    return;
  }
  if (a === 'add-bill' || a === 'edit-bill') {
    editBill(id);
    return;
  }
  if (a === 'pay-bill') {
    recordBill(id);
    return;
  }
  if (a === 'edit-profile') {
    modal(
      'Edit profile',
      field('Display name', 'name', 'text', data.name, 'maxlength="80"'),
      (f) => {
        if (!f.name.trim()) return false;
        data.name = f.name.trim();
      },
    );
    return;
  }
  if (a === 'opening') {
    modal(
      'Opening balance',
      field(
        'Balance before recorded activity',
        'opening',
        'number',
        data.opening,
        'step="0.01" min="-999999999" max="999999999"',
      ),
      (f) => {
        data.opening = Number(f.opening);
      },
    );
    return;
  }
  if (a === 'add-category') {
    modal('New category', field('Category name', 'name', 'text', '', 'maxlength="60"'), (f) => {
      let c = f.name.trim();
      if (!c || data.categories.some((x) => x.toLowerCase() === c.toLowerCase())) {
        notify('Choose a different category name.');
        return false;
      }
      data.categories.push(c);
    });
    return;
  }
  if (a === 'return-login') {
    returnToLogin();
    return;
  }
  if (a === 'backup') {
    download('pocketplan-backup.json', JSON.stringify(data, null, 2), 'application/json');
    notify('Backup exported.');
    return;
  }
  if (a === 'csv') {
    csv();
    notify('CSV exported.');
    return;
  }
  if (a === 'restore') {
    $('restoreFile').click();
    return;
  }
  if (
    a === 'clear' &&
    confirm('Clear all transactions, budgets, goals and bills? Export a backup first.')
  ) {
    data = {
      ...data,
      opening: 0,
      example: false,
      transactions: [],
      budgets: [],
      goals: [],
      bills: [],
      categories: [...categories],
    };
    save();
    render();
    notify('Records cleared.');
    return;
  }
  if (a === 'demo' && confirm('Replace current records with examples?')) {
    data = sample();
    save();
    render();
    notify('Examples loaded.');
    return;
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'search') {
    query = e.target.value;
    let doc = new DOMParser().parseFromString(activity(), 'text/html');
    $('activityGroups').innerHTML = doc.getElementById('activityGroups').innerHTML;
  }
});
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'emailAuthForm') return;
  e.preventDefault();
  authenticateWithEmail(e.target);
});
document.addEventListener('change', async (e) => {
  let t = e.target;
  if (t.id === 'period' && t.value) {
    period = t.value;
    render();
    return;
  }
  if (t.id === 'filter') {
    filter = t.value;
    render();
    return;
  }
  if (t.id === 'filterMonth') {
    filterMonth = t.value;
    render();
    return;
  }
  if (t.id === 'mode') {
    data.settings.mode = t.value;
    save();
    render();
    return;
  }
  if (t.id === 'currency') {
    data.currency = t.value;
    save();
    render();
    notify('Display currency updated.');
    return;
  }
  if (t.id === 'restoreFile' && t.files[0]) {
    try {
      if (t.files[0].size > 10000000) throw Error();
      let d = JSON.parse(await t.files[0].text());
      if (!validBackup(d)) throw Error();
      if (confirm('Replace current records with this backup?')) {
        data = d;
        save();
        render();
        notify('Backup imported.');
      }
    } catch {
      notify('Choose a valid PocketPlan backup.');
    } finally {
      t.value = '';
    }
  }
});
// 10. Application startup
window.addEventListener('hashchange', readRoute);
function hideSplash() {
  let s = $('splash');
  if (s.hidden) return;
  s.classList.add('leaving');
  setTimeout(() => (s.hidden = true), 360);
}
$('skipSplash').onclick = hideSplash;
restoreSession();
setTimeout(hideSplash, matchMedia('(prefers-reduced-motion: reduce)').matches ? 250 : 1650);
if ('serviceWorker' in navigator && location.protocol !== 'file:')
  navigator.serviceWorker.register('./sw.js').catch(() => {});
