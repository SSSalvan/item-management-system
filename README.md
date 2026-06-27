# StockFlow — Enterprise Item Management System

A modern, responsive inventory management system built with React, TypeScript, Tailwind CSS, and shadcn-style UI components. Inspired by ERPNext, Odoo, and Zoho Inventory.

## Features

- **Dashboard** — Summary cards, charts (bar/line/pie), recent transactions, stock alerts
- **Items** — Full CRUD with search, filtering, sorting, pagination, bulk actions, CSV export
- **Stock Control** — Stock In / Stock Out / Adjustment operations with live preview
- **Transactions** — Complete transaction history with filtering and CSV export
- **Categories** — Color-coded category management
- **Suppliers** — Supplier directory with contact details
- **Reports** — Analytics with inventory valuation, category breakdown, supplier stats
- **Users** — Role-based access control (Admin / Manager / Staff)
- **Settings** — Company info, currency, theme, data backup
- **Dark/Light Mode** — Toggle theme with persistence
- **Notifications** — Low stock and out-of-stock alerts
- **Responsive** — Works on mobile, tablet, and desktop

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS 3
- Radix UI primitives
- Zustand (state management)
- Recharts (charts)
- React Router DOM
- lucide-react (icons)

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Demo Accounts

| Role | Email | Access |
|------|-------|--------|
| Admin | admin@stockflow.io | Full access |
| Manager | sarah@stockflow.io | Items, stock, reports |
| Staff | steve@stockflow.io | View, stock operations |

Password is irrelevant for the demo — just click a role badge.

## Architecture

```
src/
├── components/
│   ├── ui/           # Reusable shadcn-style primitives (button, card, dialog, etc.)
│   ├── layout/       # Sidebar, Header, AppLayout
│   ├── common/       # StatCard, PageHeader, EmptyState, ErrorState, ConfirmDialog
│   └── ...
├── pages/            # Route pages (Dashboard, Items, Inventory, etc.)
├── store/            # Zustand stores (data, auth, UI)
├── types/            # TypeScript domain types
├── data/             # Mock seed data
├── lib/              # Utilities (formatting, helpers)
└── App.tsx           # Router + providers
```

## Build

```bash
npm run build
```

## License

MIT
