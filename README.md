# Retail — Inventory & Sales Management System

A modern, full-stack retail management platform built for small businesses. Manage products, track inventory in real time, run a POS-style billing flow, view customers, and analyze sales — all from one clean dashboard.

Built to feel like a real SaaS product, not a tutorial CRUD app.

## Tech Stack

**Frontend**
- React 18 + Vite
- Tailwind CSS (light + dark mode)
- Framer Motion (animations)
- Recharts (charts)
- React Router v6
- Lucide React (icons)
- React Hot Toast (notifications)
- Axios

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- JWT auth + bcryptjs
- Role-based access (Admin / Staff)
- Centralized error handling

## Features

- **Auth** — signup, login, JWT sessions, protected routes, Admin/Staff roles
- **Dashboard** — revenue, sales today/month, growth %, sales trend chart, top products, recent orders
- **Products** — create, edit, delete, search, filter by category/stock status, low-stock thresholds
- **Inventory** — automatic stock decrement on sales, restock flow, full stock-movement log
- **Billing (POS)** — fast product search, cart with quantity controls, discounts, tax, payment method, invoice modal, print
- **Customers** — manage customers, loyalty points, purchase history per customer
- **Orders** — list with status filters (completed / pending / cancelled / returned), detail page with reverse-stock cancel/return
- **Reports** — date-ranged sales report, 6-month revenue chart, full inventory snapshot, CSV export
- **Settings** — categories management, team members list (Admin only)
- **UX** — dark mode, responsive layouts, skeleton loading, toast notifications, confirmation dialogs

## Folder Structure

```
reatial-project/
├── backend/
│   ├── config/db.js
│   ├── controllers/        (auth, product, customer, sale, order, inventory, dashboard, report, category)
│   ├── middleware/         (authMiddleware, errorHandler)
│   ├── models/             (User, Product, Category, Customer, Sale, InventoryLog)
│   ├── routes/             (one router per resource)
│   ├── utils/              (generateToken, generateInvoice)
│   ├── server.js
│   ├── seed.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/     (Sidebar, Topbar, Modal, StatCard, Badge, ConfirmDialog, ...)
    │   ├── context/        (AuthContext, ThemeContext)
    │   ├── layouts/        (DashboardLayout)
    │   ├── pages/          (Login, Register, Dashboard, Products, Inventory, Billing, Customers, Orders, Reports, Settings)
    │   ├── services/       (api.js axios instance)
    │   ├── utils/          (format)
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

## Getting Started

### 1. Prerequisites
- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas URI)

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env: set MONGO_URI and JWT_SECRET
npm run seed     # creates sample products, customers, sales, and 2 demo users
npm run dev      # starts on http://localhost:5000
```

### 3. Frontend setup

```bash
cd frontend
npm install
npm run dev      # starts on http://localhost:5173
```

The Vite dev server proxies `/api/*` to the backend on port 5000, so no extra config is needed.

### 4. Demo credentials (after running seed)

| Role  | Email             | Password   |
|-------|-------------------|------------|
| Admin | admin@retail.com  | admin123   |
| Staff | staff@retail.com  | staff123   |

Admin has full access. Staff can do billing, view dashboards, manage customers, and adjust stock, but cannot delete products/customers or manage settings.

## Environment Variables (backend)

```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/retail_db
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

For the frontend, you can optionally set `VITE_API_URL` to override the default `/api` base.

## API Overview

All endpoints (except `/api/auth/register` and `/api/auth/login`) require a `Authorization: Bearer <token>` header.

| Resource     | Endpoints                                                     |
|--------------|---------------------------------------------------------------|
| Auth         | `POST /register`, `POST /login`, `GET /me`, `GET /users`      |
| Products     | `GET / POST /`, `GET / PUT / DELETE /:id`, `POST /:id/adjust-stock` |
| Categories   | `GET / POST /`, `DELETE /:id`                                 |
| Customers    | `GET / POST /`, `GET / PUT / DELETE /:id`                     |
| Sales        | `GET / POST /`, `GET /:id`, `PUT /:id/status`                 |
| Orders       | `GET /`, `GET /:id`                                           |
| Inventory    | `GET /logs`, `GET /low-stock`                                 |
| Dashboard    | `GET /summary`, `GET /sales-trend`, `GET /top-products`, `GET /recent-orders` |
| Reports      | `GET /sales`, `GET /monthly-revenue`, `GET /inventory`        |

## Deployment

- **Backend** — deploy to Render, Railway, or Fly.io. Set environment variables in the dashboard. Use a MongoDB Atlas free cluster for the database.
- **Frontend** — deploy to Vercel or Netlify. Set `VITE_API_URL` to your deployed backend URL.
- Make sure to update `CLIENT_URL` in the backend `.env` to your frontend's deployed URL for CORS.

## Notes

- Inventory updates are real-time — every sale decrements stock and writes an `InventoryLog` entry. Cancelling or returning an order restores stock automatically.
- The seed script creates ~20 products across 7 categories, 6 customers, and 40 realistic sales spread over the last 45 days, so the dashboard and reports look alive from the moment you open the app.
- Dark mode persists across reloads.
- Print works on the invoice detail page out of the box (clean print layout via Tailwind `print:` utilities).

## License

MIT
