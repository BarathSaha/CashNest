# AGENTS.md: LedgerLens

## 1. Project Purpose

LedgerLens is a frontend-only finance workspace for tracking income, expenses, invoices, and budgets, with clear reporting and analytics.

**Problem it solves:** Freelancers and small businesses cannot easily see where money goes, which invoices are overdue, or whether they are within budget.

## 2. Uses (What the App Is Used For)

- Freelancers: create and print invoices, watch cash flow, see overdue payments.
- Small business owners: control spending with category budgets and alerts.
- Bookkeepers: import bank CSVs, categorize transactions, export clean reports.

## 3. Scope Rules (Frontend Only)

- NO backend, NO REST API, NO database, NO paid API keys.
- Data comes from `src/data/*.json` through `src/services/mockApi.js`.
- Persistence: `localStorage` (transactions, invoices, budgets, settings).
- Currency conversion uses a static mock rate table in `src/data/rates.json`.
- CSV import is parsed fully in the browser.

## 4. Tech Stack

React 18/19, JavaScript (ES6+), Vite, Tailwind CSS v4, React Router DOM, Context API + `useReducer`, React Hook Form + Zod, Recharts, Lucide React, `papaparse`, `date-fns`, `sonner`, Vitest + React Testing Library.

## 5. Commands

```bash
npm install
npm run dev
npm run build
npm run preview
npm run test
npm run lint
npm run format
node scripts/generate-mock-data.js   # builds 5,000+ transactions
```

## 6. Folder Structure

```
LedgerLens/
├── public/
│   └── favicon.svg
├── scripts/
│   └── generate-mock-data.js
├── src/
│   ├── app/
│   │   ├── App.jsx
│   │   ├── router.jsx
│   │   └── providers.jsx
│   ├── components/
│   │   ├── ui/                   # Button, Input, Select, Badge, Modal, Tabs, Skeleton
│   │   ├── layout/               # AppShell, Sidebar, Topbar, MobileNav, PageHeader
│   │   ├── data/                 # DataTable, FilterChips, DateRangePicker, EmptyState, ErrorState
│   │   ├── charts/               # ChartCard, CashFlowChart, CategoryDonut, TrendLine
│   │   └── guards/               # ErrorBoundary
│   ├── features/
│   │   ├── overview/             # StatCard, OverdueList, TopCategories
│   │   ├── transactions/         # transactionsReducer, TransactionsTable, CsvImportDialog, CategoryCell
│   │   ├── invoices/             # invoiceReducer, LineItemEditor, InvoicePreview, InvoiceList, print.css
│   │   ├── budgets/              # budgetsReducer, BudgetProgress, BudgetForm
│   │   ├── reports/              # report selectors, ComparisonChart
│   │   └── settings/             # CurrencySelect, ThemeToggle, ResetData
│   ├── hooks/                    # useLocalStorage, useDebounce, useMediaQuery, usePagination, useUrlFilters
│   ├── pages/
│   │   ├── OverviewPage.jsx
│   │   ├── TransactionsPage.jsx
│   │   ├── InvoicesPage.jsx
│   │   ├── NewInvoicePage.jsx
│   │   ├── InvoiceDetailPage.jsx
│   │   ├── BudgetsPage.jsx
│   │   ├── ReportsPage.jsx
│   │   ├── SettingsPage.jsx
│   │   └── NotFoundPage.jsx
│   ├── services/
│   │   ├── mockApi.js
│   │   └── storage.js
│   ├── data/                     # transactions.json, invoices.json, budgets.json, categories.json, rates.json
│   ├── utils/                    # cn.js, money.js, calculations.js, csv.js, formatters.js
│   ├── styles/index.css
│   └── main.jsx
├── tests/
├── vite.config.js
├── eslint.config.js
├── .prettierrc
└── README.md
```

## 7. Routes

`/overview`, `/transactions`, `/invoices`, `/invoices/new`, `/invoices/:id`, `/budgets`, `/reports`, `/settings`, `*` (404)

## 8. Architecture Rules

- Feature-first folders; shared UI in `components/`.
- All money math lives in `utils/money.js` and `utils/calculations.js`. Never calculate totals inside JSX.
- Store amounts as integers (minor units, e.g. cents) to avoid floating-point errors. Format only at display time.
- Memoize heavy selectors with `useMemo`. Paginate or virtualize tables, since datasets exceed 5,000 rows.
- Use `useReducer` for the invoice builder (line items, tax, discount).
- Filters (date range, category, search, sort) sync to URL params.
- Components never import JSON directly; use `mockApi.js`.

## 9. Coding Conventions

- Function components and hooks only; PascalCase component files, camelCase utilities.
- Use `cn()` for class merging; Lucide React for icons.
- Use `Intl.NumberFormat` for currency; `tabular-nums` for all numbers.
- Validate every form with Zod schemas; show inline errors tied to inputs.
- Stable `key` props; no index keys for dynamic data.

## 10. Accessibility Requirements

- Visible focus, keyboard-operable tables and dialogs, focus trap in modals.
- Charts need a text summary or data table alternative.
- Do not rely on color alone for income/expense; add icons or +/- signs.
- Contrast 4.5:1 minimum; touch targets 44px minimum.

## 11. Responsive Rules

Test at 360, 390, 768, 1024, 1440px. Tables scroll within their own container or become cards on mobile. Charts resize with `ResponsiveContainer`. Invoice builder stacks form above preview on mobile.

## 12. Key Features Checklist

- [ ] Overview dashboard (cash flow, balance, top categories, overdue invoices)
- [ ] Transactions: search, filters, date range, inline category edit
- [ ] CSV import (validate columns, preview, error rows) and CSV export
- [ ] Invoice builder with live preview, tax, discount, print view
- [ ] Budgets with progress bars and threshold alerts (80% / 100%)
- [ ] Reports: monthly/quarterly comparison, category breakdown
- [ ] Multi-currency display with static rates
- [ ] Light/dark theme, reset demo data

## 13. Definition of Done (per feature)

- [ ] Responsive on all breakpoints
- [ ] Loading, empty, error states
- [ ] Calculations covered by unit tests (including rounding and edge cases)
- [ ] Keyboard accessible
- [ ] No lint warnings or console errors
- [ ] Persists after refresh; corrupt storage falls back to seed data

## 14. Do / Don't

**Do:** use integer money, memoize selectors, test calculation utilities, handle malformed CSV gracefully.
**Don't:** use floats for money, add a backend, call live exchange-rate APIs, or mix calculation logic into components.

## 15. Agent Workflow

1. Read this file before changing code.
2. Plan briefly, then implement.
3. Reuse existing `ui/` and `data/` components first.
4. Run `npm run lint` and `npm run test` before finishing.
5. Summarize changes and list touched files.
