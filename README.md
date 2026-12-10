# Apex Motors — Luxury & Performance Dealership Management System

A complete, production-ready dealership platform built with **Next.js 16 (App Router)**,
**PostgreSQL** and **Drizzle ORM**. It ships with a cinematic public website, a full
inventory catalogue, test-drive booking, a complete commerce pipeline (reservation →
invoice → payment → delivery) and **three separate role-based portals**.

---

## 🔐 Demo accounts

The database auto-seeds on first request, so the platform is fully functional the moment
it boots. Three sign-in levels are provided:

| Portal | Email | Password | Access |
| --- | --- | --- | --- |
| **Administrator** | `admin@apexmotors.com` | `admin@123` | Everything — inventory, users & roles, orders, invoices, enquiries, revenue analytics |
| **Staff** | `staff@apexmotors.com` | `staff@123` | Test drives, orders, customers, inventory edits, invoices |
| **Customer** | `customer@apexmotors.com` | `customer@123` | Book test drives, reserve vehicles, pay, download bills, profile |

Additional seeded staff/client accounts: `elena@apexmotors.com` / `staff@123`,
`sophia@example.com` / `customer@123`, `daniel@example.com` / `customer@123`.

> The login screen has **one-click demo buttons** for all three roles — tap and you are in.

---

## 🗺️ Routes

### Public site
| Route | Description |
| --- | --- |
| `/` | Cinematic hero with scroll-parallax, animated marquee, featured fleet, stats, bento pillars, process timeline, brands, testimonials, CTA |
| `/vehicles` | Live inventory browser — search, brand/body/fuel/availability filters, price slider, 5 sort modes |
| `/vehicles/[slug]` | Full vehicle detail — animated gallery + lightbox, spec grid, features, options, sticky finance calculator, reservation modal |
| `/brands` | All nine marques with live stock counts and "from" pricing |
| `/about` | Story, timeline, values, statistics |
| `/contact` | Contact form (persisted to DB, surfaced in the admin Enquiries inbox) |
| `/test-drive` | Booking wizard — vehicle picker, date, 12 time slots, notes |
| `/login` | Sign in / register with three demo roles |

### Customer portal (`/dashboard`)
Overview · My Test Drives · My Orders · Order detail (pay online) · Invoices & Bills ·
Printable bill · Profile

### Staff console (`/staff`)
Overview (KPIs + charts) · Inventory (create/edit) · Test Drives (confirm/complete) ·
Orders (status pipeline) · Customers (lifetime value) · Invoices

### Admin console (`/admin`)
Overview (revenue chart, brand chart, pipeline donut) · Inventory (full CRUD + delete) ·
Test Drives · Orders · Users & Roles (create/edit/delete, role assignment) ·
Invoices · Enquiries

---

## 💳 Payment types

Five payment methods are supported end-to-end on the reservation form, each with its own
order record, invoice and payment row:

`Full Payment` · `Auto Loan` · `EMI / Installments` · `Credit / Debit Card` · `Bank Transfer`

For **Auto Loan** and **EMI**, a live amortising finance calculator is provided —
down payment, term (12–96 months) and APR sliders recompute the monthly instalment,
total payable and full payment summary in real time.

---

## 🚗 Inventory

16 hand-specified vehicles across nine marques, each with price, mileage, engine,
power, torque, 0–60, top speed, transmission, fuel type, colours, stock, status,
8 key features, 8 factory options, a description and a photo gallery:

Aston Martin (Vantage V8, DBX 707) · Ferrari (296 GTB, SF90 Stradale) · BMW (M4 Competition,
X5 M Competition) · Mercedes-Benz (AMG GT 63, AMG GLE 63) · Lamborghini (Huracán STO,
Aventador UX) · Porsche (911 GT3, Panamera Turbo E-Hybrid) · Audi (RS 6 Avant, RS e-tron GT) ·
Range Rover (SV Autobiography) · Bentley (Continental GT Speed)

---

## ✨ Highlights

- **Framer Motion** — scroll-linked hero parallax, word-by-word mask reveal, 3D tilt
  hover cards with pointer-tracked light sheen, scroll-reveal staggers, animated counters
- **Dark champagne-gold design system** — custom Tailwind v4 theme tokens, glassmorphism,
  gold shimmer text, grid overlays, film grain, light sweeps
- **Recharts** analytics in the staff/admin consoles
- **Printable bills** — light-themed invoice with company details, line items, tax
  breakdown and a print/save-to-PDF button
- **Security** — bcrypt password hashing, signed `jose` JWT in an httpOnly cookie,
  database-backed sessions, role guards on every server component and API route
- **Fully responsive** from 360 px phones to ultrawide desktops

---

## 🛠️ Getting started

```bash
# 1. install
npm install

# 2. configure the database
cp .env.example .env        # set DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db

# 3. create the schema
npx drizzle-kit push

# 4. run
npm run dev
```

Open <http://localhost:3000> — the database **seeds itself automatically** on the first
request with all vehicles, accounts, test drives, orders, invoices and payments.

### Production

```bash
npm run build
npm start
```

---

## 🗄️ Schema

`users` · `sessions` · `vehicles` · `test_drives` · `orders` · `payments` · `invoices` ·
`contact_messages` · `activity_log`

Enums: `user_role` · `vehicle_status` · `test_drive_status` · `order_status` ·
`payment_method` · `payment_status` · `invoice_status`

---

## 🔌 API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create a customer account |
| POST | `/api/auth/login` | Sign in (any role) |
| POST | `/api/auth/logout` | End session |
| GET | `/api/auth/session` | Current user |
| GET/POST | `/api/vehicles` | List (filterable) / create |
| GET/PATCH/DELETE | `/api/vehicles/[id]` | Single vehicle / update / delete |
| GET/POST/PATCH/DELETE | `/api/test-drives` | Bookings + status updates |
| GET/POST | `/api/orders` | Orders + create reservation |
| GET/PATCH | `/api/orders/[id]` | Order detail + pipeline status |
| GET/POST | `/api/payments` | Payments + record |
| GET | `/api/invoices` · `/api/invoices/[id]` | Bills |
| GET/POST | `/api/users` · `/api/users/[id]` | Admin user management |
| GET | `/api/admin/stats` | Dashboard aggregates |
| POST | `/api/contact` | Public enquiries |
| GET | `/api/health` | Health check |

---

## 📁 Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Drizzle ORM · PostgreSQL ·
Framer Motion · Recharts · Lucide React · jose · bcryptjs · Zod
