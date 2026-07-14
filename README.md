# نظام ERP — Arabic ERP System

A full‑stack, **Arabic‑first (RTL)** ERP (Enterprise Resource Planning) system built as a learning/portfolio project, one phase at a time. It covers authentication, role‑based access control, inventory, sales, purchases, and reporting — with real, database‑backed stock movements.

> نظام تخطيط موارد مؤسسة عربي بالكامل (واجهة RTL): مصادقة، صلاحيات لكل مستخدم، مخزون، مبيعات، مشتريات، ولوحة تحكم وتقارير. أي عملية بيع تخصم من المخزون تلقائياً وأي عملية شراء تزوّده — داخل transaction واحدة.

---

## ✨ Features

- 🔐 **Authentication** — email/password login with `bcrypt` hashing and a signed **JWT session cookie** (`jose`, httpOnly). All pages are protected at the edge via `proxy.ts`.
- 👥 **Role‑Based Access Control (RBAC)** — 4 roles (admin, accountant, storekeeper, sales) and **per‑account permissions**. Roles act as templates; an admin can fine‑tune the exact rights of every user. Enforced **twice**: the UI hides what you can't use, and the server rejects it via `requirePermission()`.
- 📦 **Inventory** — products & categories CRUD, live stock, manual stock adjustments (each recorded as a `StockMovement`), and low‑stock (reorder‑level) alerts.
- 🧾 **Sales** — customers CRUD and multi‑line sales invoices that **deduct stock and record an `out` movement in a single transaction**, blocking any oversell.
- 🚚 **Purchases** — suppliers CRUD and purchase orders that **add stock and record an `in` movement in a transaction**, with an optional cost‑price update.
- 📊 **Dashboard & Reports** — live KPIs (monthly sales/purchases, invoice count, low‑stock count, best‑selling products) plus low‑stock and top‑customer reports.
- 🌍 **Arabic RTL UI** — `dir="rtl"`, Cairo font, and a clean green (Daftra‑style) theme built with Tailwind CSS v4 + shadcn/ui.
- 📱 **Responsive** — static sidebar on desktop, slide‑in drawer on mobile.

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | **Next.js 16** (App Router) + TypeScript |
| Styling | **Tailwind CSS v4** + **shadcn/ui** (Base UI, RTL) |
| Database | **SQLite** (swappable for PostgreSQL) |
| ORM | **Prisma 7** (driver adapter: `better-sqlite3`) |
| Auth | Custom credentials — `jose` (JWT) + `bcryptjs` |
| Validation | **Zod** |

---

## 🚀 Getting Started

**Requirements:** Node.js ≥ 20 (developed on Node 24) and npm.

```bash
# 1) Install dependencies
npm install

# 2) Create your environment file
cp .env.example .env        # then edit values (see below)

# 3) Set up the database (runs migrations)
npx prisma migrate dev

# 4) Generate the Prisma client (if not already)
npx prisma generate

# 5) Seed demo data (roles, permissions, users, sample products…)
npm run db:seed

# 6) Run the dev server
npm run dev
```

Open **http://localhost:3000** — you'll be redirected to `/login`.

### Environment variables (`.env`)

```env
DATABASE_URL="file:./dev.db"
# Generate a strong secret, e.g.:  node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
SESSION_SECRET="replace-with-a-32-byte-random-string"
```

> `.env` and the local SQLite DB are git‑ignored. Never commit real secrets.

### 🔑 Demo accounts (local only)

| Role | Email | Password |
|------|-------|----------|
| Admin (full access) | `admin@erp.local` | `Admin@1234` |
| Accountant | `accountant@erp.local` | `Account@1234` |
| Storekeeper | `storekeeper@erp.local` | `Store@1234` |
| Sales rep | `sales@erp.local` | `Sales@1234` |

> These are seed passwords for local testing — change them before any real deployment.

---

## 📜 Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | Lint with ESLint |
| `npm run db:seed` | Seed roles, permissions, users & sample data |

Common Prisma commands: `npx prisma migrate dev --name <name>`, `npx prisma generate`, `npx prisma studio`.

---

## 🗂️ Project Structure

```
app/
  (app)/            # Protected area (requires a session): dashboard, inventory,
                    # sales, customers, purchases, suppliers, reports, users
  login/            # Public login page
  actions/          # Server actions (auth, users, inventory, sales, purchases…)
components/
  layout/           # App shell, sidebar, header, nav config
  ui/               # shadcn/ui primitives
  <module>/         # Feature forms (inventory, sales, customers, …)
lib/
  auth/             # rbac, jwt, password, session (server-only guards)
  prisma.ts         # Prisma client singleton (with SQLite adapter)
  format.ts         # money / date / document-number helpers
  generated/prisma/ # Generated Prisma client (git-ignored)
prisma/
  schema.prisma     # Data model
  migrations/       # Migration history
  seed.mts          # Seed script
proxy.ts            # Next.js 16 middleware (route protection)
```

---

## 🔒 Roles & Permissions

Permissions follow a `module.action` pattern (e.g. `sales.create`, `inventory.read`). Effective rights are stored **per user** (`UserPermission`), seeded from these role templates:

| Role | Permissions |
|------|-------------|
| **admin** | everything (all 14) |
| **accountant** | `sales.read`, `purchases.read`, `inventory.read`, `reports.read` |
| **storekeeper** | `inventory.read/create/update`, `purchases.read/create` |
| **sales** | `sales.read/create`, `inventory.read`, `reports.read` |

---

## 🧬 Data Model (core)

`User · Role · Permission · RolePermission · UserPermission`
`Category · Product · StockMovement`
`Customer · SalesInvoice · SalesItem`
`Supplier · PurchaseOrder · PurchaseItem`

**Central rule:** every `SalesItem` decreases `Product.stock` (a `StockMovement` of type `out`) and every `PurchaseItem` increases it (`in`). Stock is never edited directly without recording a movement.

---

## 🗺️ Roadmap

- [x] Phase 0 — Project setup
- [x] Phase 1 — Authentication
- [x] Phase 2 — Roles & Permissions
- [x] Phase 3 — Inventory
- [x] Phase 4 — Sales
- [x] Phase 5 — Purchases
- [x] Phase 6 — Dashboard & Reports
- [ ] Phase 7 — Optional AI touches (Arabic assistant, invoice OCR, forecasting)

---

## 📝 Notes

- This uses a **custom auth** implementation (not NextAuth) for full control and reliable compatibility with Next.js 16 + Prisma 7.
- SQLite is used for a zero‑setup start; switch the Prisma datasource + adapter to move to PostgreSQL.
- Built for learning/demonstration — review and harden (secrets, HTTPS, password policy, rate limiting) before production use.
