# RV Cakes & Pastries — Full-Stack Web Platform

An end-to-end web platform for **RV Cakes & Pastries**, built to showcase the bakery's cakes, pastries, parfaits, and drinks, manage customer orders with real-time status tracking, run a hands-on baking school with graduate spotlights, and dispatch instant **Email (Brevo)** and **Telegram** notifications to the kitchen and admissions team.

---

## Tech Stack

- **Frontend (`frontend/`)**: Next.js 15 (App Router), React 19, TypeScript, CSS design tokens (light & dark mode, `Gloock` + `Figtree` typography)
- **Backend (`backend/`)**: Node.js, Express 4, TypeScript, Zod validation, Multer, JWT authentication
- **Database & File Storage**: Supabase (PostgreSQL with Row Level Security enabled + public `rv-media` Storage bucket)
- **Notifications**:
  - **Email**: Brevo Transactional Email API (`BREVO_API_KEY`) with optional SMTP fallback via Nodemailer
  - **Messaging**: Telegram Bot API (`TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`)

---

## Project Structure

```text
RV_cakes/
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── README.md
│   ├── supabase/
│   │   └── schema.sql            # 8 PostgreSQL tables, RLS policies, and rv-media bucket
│   └── src/
│       ├── index.ts              # Express app, Helmet, CORS, no-store cache headers
│       ├── config/
│       │   ├── env.ts            # Environment configuration
│       │   └── supabase.ts       # Service-role Supabase client
│       ├── lib/
│       │   ├── mappers.ts        # snake_case (DB) <-> camelCase (API) mappers
│       │   └── validation.ts     # Zod request schemas
│       ├── middleware/
│       │   ├── auth.ts           # Timing-safe admin login + Bearer JWT guard
│       │   └── upload.ts         # Multer memory upload (JPEG/PNG/WEBP/AVIF, 5 MB max)
│       ├── routes/
│       │   ├── public.ts         # Public storefront, order creation, tracking & enrollment
│       │   └── admin.ts          # Authenticated CRUD, image upload, status management
│       └── services/
│           ├── notifications.ts  # Brevo/SMTP email + Telegram alerts
│           └── storage.ts        # Supabase Storage upload helper
└── frontend/
    ├── .env.example
    ├── package.json
    ├── tsconfig.json
    ├── app/
    │   ├── layout.tsx            # Root layout, fonts, CartProvider + SiteShell
    │   ├── globals.css           # Plum/lilac/gold theme, marquee, responsive grids
    │   ├── page.tsx              # Home landing page
    │   ├── menu/page.tsx         # Filterable & searchable product catalog
    │   ├── about/page.tsx        # Story, studio details, portfolio gallery & reviews
    │   ├── academy/page.tsx      # Baking school, graduate showcase & application form
    │   ├── track/page.tsx        # Live order status tracker
    │   └── admin/page.tsx        # Authenticated management portal
    ├── components/
    │   ├── CartContext.tsx       # Persistent cart & live shop settings context
    │   ├── ProductCard.tsx       # Menu card with add-to-box & quantity controls
    │   ├── SiteShell.tsx         # Sticky nav, mobile menu, footer & checkout drawer
    │   ├── admin/
    │   │   └── AdminSections.tsx # Admin tabs (Products, Academy, Graduates, Gallery, Company)
    │   └── home/
    │       ├── CraftShowcase.tsx # Interactive category explorer (Cakes, Pastries, Parfaits, Boxes)
    │       ├── CustomerPromises.tsx
    │       └── HomeFaq.tsx       # Accessible FAQ accordion
    └── lib/
        ├── api.ts                # Typed REST client (with optional local demo mode)
        ├── seed.ts               # Offline demo seed data (only used if NEXT_PUBLIC_API_URL is unset)
        └── types.ts              # Shared TypeScript interfaces & neutral defaults
```

---

## Key Features

### Public Website
- **Editorial Landing Page (`/`)**: Hero showcase, seamless CSS marquee of cake & pastry varieties, interactive category explorer, customer promises, live featured menu, 3-step ordering overview, company hours/contact desk, baking school impact counters, graduate spotlights, gallery preview, reviews, and FAQ accordion.
- **Full Menu & Cart Drawer (`/menu`)**: Category filtering, search, in-stock toggle, and a slide-over order box (`SiteShell`) supporting Bakery Pickup or Dispatch Delivery, custom cake notes, and instant unique order codes (`RV-XXXX`).
- **Live Order Tracker (`/track`)**: Customers enter their order code and phone number to view live preparation stages (`new` → `confirmed` → `baking` → `ready` → `delivered`), automatically polling every 12 seconds while active.
- **About & Gallery (`/about`)**: Company story, mission, shop contact details, filterable portfolio gallery with modal preview, and customer/student testimonials.
- **Baking School & Graduates (`/academy`)**: Live counters (students taught, graduates, cohorts finished), active class tracks with curriculum lists, graduate showcase cards, and an enrollment application form.

### Admin Portal (`/admin`)
- Protected by JWT authentication (`POST /api/admin/login`).
- Manage **Orders** (filter by status, update status in real time; auto-refreshes every 15s), **Products** (with direct image upload to Supabase Storage), **Baking School** (classes + student applications), **Graduates & Impact Counters**, **Gallery & Testimonials**, and **Company Profile & Opening Hours**.

### Automated Notifications
- **New Orders**: Saved to Supabase with server-verified product pricing, then sent asynchronously to the company inbox (via Brevo), to the customer's email (confirmation receipt), and to the kitchen **Telegram** chat.
- **New Academy Applications**: Saved to Supabase, then sent to the company inbox, applicant email, and Telegram chat.

---

## Database Schema (`backend/supabase/schema.sql`)

All 8 tables live in `public` with **Row Level Security (RLS)** enabled (accessed securely by the backend using `SUPABASE_SERVICE_ROLE_KEY`):

1. `shop_settings` — single-row company profile, opening hours, and student/graduate counters
2. `products` — cakes, pastries, yoghurt/parfaits, drinks, and gift boxes
3. `orders` — customer orders, items JSONB, total, delivery details, and status
4. `gallery_items` — portfolio photos by category
5. `training_programs` — baking classes, schedules, fees, and curriculum modules
6. `graduates` — alumni profiles and businesses launched
7. `enrollments` — student applications and status
8. `testimonials` — customer and graduate reviews

Images uploaded through `/admin` are stored in the public `rv-media` Supabase Storage bucket under `products/`, `gallery/`, `programs/`, and `graduates/`.

---

## API Overview

### Public Endpoints (`/api`)
- `GET /api/health` — API health check
- `GET /api/site` & `GET /api/site/settings` — aggregated storefront data and shop settings
- `GET /api/products`, `GET /api/gallery`, `GET /api/programs`, `GET /api/graduates`, `GET /api/testimonials`
- `POST /api/orders` — creates an order, generates `RV-XXXX` code, triggers Email + Telegram alerts
- `GET /api/orders/:orderCode?phone=...` — order lookup verified by phone number
- `POST /api/enrollments` — submits a baking school application and triggers alerts

### Admin Endpoints (`/api/admin`, Bearer JWT required)
- `POST /api/admin/login` — verifies `ADMIN_EMAIL` / `ADMIN_PASSWORD` and issues JWT
- `POST /api/admin/upload` — uploads image to Supabase `rv-media` bucket and returns public URL
- `PUT /api/admin/settings` — updates company info, opening hours, and impact counters
- `GET/PUT /api/admin/orders`, `GET/PUT /api/admin/enrollments`
- `POST/PUT/DELETE` for `/products`, `/programs`, `/graduates`, `/gallery`, `/testimonials`

---

## Local Setup

### 1. Configure Supabase
1. Create a project on [Supabase](https://supabase.com).
2. Open **SQL Editor → New query**, paste the contents of `backend/supabase/schema.sql`, and click **Run**.

### 2. Backend (`backend/`)
1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Copy `backend/.env.example` to `backend/.env` and fill in:
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET=rv-media`
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`
   - `JWT_SECRET` (generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
   - **Brevo Email**: `BREVO_API_KEY`, verified `NOTIFY_EMAIL_FROM`, and `NOTIFY_EMAIL_TO`
   - **Telegram**: `TELEGRAM_BOT_TOKEN` (from `@BotFather`) and `TELEGRAM_CHAT_ID`
3. Start the API server:
   ```bash
   npm run dev
   ```
   The API runs on `http://localhost:4000/api`.

### 3. Frontend (`frontend/`)
1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Create `frontend/.env.local` (based on `frontend/.env.example`):
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:4000/api
   ```
   *(If `NEXT_PUBLIC_API_URL` is left empty, the frontend runs in offline local demo mode using `localStorage`.)*
3. Start the Next.js dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` for the storefront and `http://localhost:3000/admin` for the admin dashboard.

---

## Deploying on Vercel (Frontend & Backend)

Deploy the monorepo as **two separate Vercel projects** from the same Git repository:

### Step 1: Deploy the Backend (`backend/`)
1. In Vercel, click **Add New → Project** and import your repository.
2. Set **Root Directory** to `backend` (Vercel uses `backend/vercel.json` and `backend/src/index.ts`).
3. Add the environment variables from `backend/.env.example`:
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET=rv-media`
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `JWT_SECRET`
   - `BREVO_API_KEY`, `NOTIFY_EMAIL_FROM`, `NOTIFY_EMAIL_TO`
   - `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`
   - `FRONTEND_ORIGIN` (temporarily `http://localhost:3000`, then update after Step 2)
4. Deploy and copy your backend URL (e.g., `https://rv-cakes-api.vercel.app`), then check `https://rv-cakes-api.vercel.app/api/health`.

### Step 2: Deploy the Frontend (`frontend/`)
1. In Vercel, click **Add New → Project** and import the same repository again.
2. Set **Root Directory** to `frontend` (Next.js is auto-detected).
3. Add Environment Variable:
   - `NEXT_PUBLIC_API_URL=https://rv-cakes-api.vercel.app/api`
   - *(Optional)* `NEXT_PUBLIC_TELEGRAM_HANDLE=yourhandle`
4. Deploy and copy your frontend URL (e.g., `https://rv-cakes.vercel.app`).

### Step 3: Link CORS on the Backend
1. Go back to your **backend** Vercel project → **Settings → Environment Variables**.
2. Set `FRONTEND_ORIGIN=https://rv-cakes.vercel.app` (or comma-separated `https://rv-cakes.vercel.app,http://localhost:3000`).
3. Redeploy the backend so the updated `FRONTEND_ORIGIN` takes effect.

---

## Build & Typecheck Commands

- **Backend**:
  ```bash
  cd backend
  npm run typecheck
  npm run build
  npm start
  ```
- **Frontend**:
  ```bash
  cd frontend
  npx tsc --noEmit
  npm run build
  npm start
  ```
