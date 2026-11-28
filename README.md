# LedgerLens

LedgerLens is a frontend-only finance workspace for freelancers and small businesses. Track
transactions, invoices, and monthly budgets, and review cash flow with local reports. All data stays
in the browser; this demo has no backend, account system, or paid API dependency.

## Screenshots

| Overview · desktop                                                             | Overview · mobile                                                            |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| ![LedgerLens overview at desktop width](docs/screenshots/overview-desktop.png) | ![LedgerLens overview at mobile width](docs/screenshots/overview-mobile.png) |

## Run locally

```bash
npm install
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173`.

## Features

- Overview dashboard with cash-flow chart, category breakdown, top spending, and overdue invoices.
- Searchable, filterable transaction ledger with category edits, CSV import preview/validation, and
  CSV export.
- Invoice register, validated invoice builder, live preview, detail view, and print stylesheet.
- Monthly category budgets with accessible progress bars and 80% / 100% threshold alerts.
- Monthly and quarterly reports with chart alternatives and CSV export.
- Light, dark, and system themes; static-rate currency display; resettable demo data.

## Checks

```bash
npm run test
npm run lint
npm run build
```

The unit and component suite covers money rounding/conversion, calculations, reducers, storage,
forms, settings, and accessible UI primitives. The seven main routes were smoke-checked at 360, 390,
768, 1024, and 1440 pixel viewports with no horizontal document overflow or browser exceptions.
Screenshots above show representative mobile and desktop layouts.

## Tech decisions

- **React + Vite + Tailwind CSS v4:** small client-rendered app, with route-level lazy loading and a
  shared token-based design system.
- **Local-first data:** `src/data/*.json` seed files are loaded through `src/services/mockApi.js`.
  Changes such as invoices, edited budgets, category overrides, imported transactions, theme, and
  currency preference persist in namespaced browser `localStorage`.
- **Integer money:** monetary values are stored as integer minor units. Formatting and conversion
  happen at display time; conversion uses only the bundled static rate table.
- **Client-side reporting and CSV:** selectors aggregate in-browser data; PapaParse handles CSV
  input and output without sending ledger data to a service.
- **Charts and forms:** Recharts provides visual summaries with text/table alternatives; React Hook
  Form and Zod provide inline form validation.

## Demo-data note

This project uses synthetic demo data, including thousands of generated transactions. The rates in
`src/data/rates.json` are static sample values, not live exchange rates or financial advice. Do not
use this demo as an accounting system or enter confidential financial information.

To regenerate transaction fixtures:

```bash
node scripts/generate-mock-data.js
```

## Deploy to Vercel

Import the repository into Vercel and use the default Vite build settings (`npm run build`, output
directory `dist`). `vercel.json` rewrites client-side routes to `index.html` so direct navigation to
pages such as `/transactions` and `/invoices/new` works.
