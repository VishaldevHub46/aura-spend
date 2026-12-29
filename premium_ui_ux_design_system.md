# 💎 mycurent tracker — High-Premium Expense Tracker

> **Note to AI Agents:** Before writing any code, you **MUST** read `AI_RULES.md` and `DESIGN_SYSTEM.md`. Follow all architectural, error-checking, self-review, and Git tracking protocols strictly.

## 1. Project Overview

**tracker name** is a luxury, high-precision personal finance and expense tracking web application. It is designed to feel like a private banking dashboard—combining effortless expense logging, real-time financial analytics, budget forecasting, and recurring subscription tracking with a sleek, ultra-responsive UI.

## 2. Core Features

* **Executive Dashboard:** Real-time net balance, monthly cash flow (Income vs. Expenses), savings rate, and spending velocity.

* **Smart Transaction Ledger:** Fast expense/income entry, search, multi-filter (date range, category, payment method, tags), and CSV/PDF export.

* **Interactive Analytics:** Category breakdowns, daily/monthly spending trends, and budget vs. actual comparisons.

* **Budget & Limit Controls:** Custom monthly budgets per category with visual progress rings and overspending alerts.

* **Recurring & Subscriptions:** Track fixed monthly/yearly bills with upcoming due-date notifications.

* **Multi-Currency & Theme Support:** Seamless Dark Mode (default) and Light Mode, plus currency formatting (e.g., INR `₹`, USD `$`, EUR `€`).

## 3. Technology Stack

The AI must strictly adhere to this stack without introducing unapproved libraries:

* **Framework:** Next.js 15+ (App Router, Server Actions)

* **Language:** TypeScript (Strict Mode enabled)

* **Styling:** Tailwind CSS v4 + `clsx` + `tailwind-merge`

* **UI Components:** Shadcn/UI (Radix UI primitives) + Lucide React Icons

* **Animations:** Framer Motion (subtle, high-end micro-interactions)

* **Charts & Data Viz:** Recharts (customized to match `DESIGN_SYSTEM.md`)

* **Forms & Validation:** React Hook Form + Zod (strict schema validation on both client and server)

* **Database & ORM:** PostgreSQL + Prisma ORM (or Supabase)

* **Authentication:** NextAuth.js (Auth.js v5) or Clerk

* **Code Quality:** ESLint, Prettier, TypeScript Compiler (`tsc --noEmit`)

## 4. Project Directory Structure

```
├── prisma/                 # Database schema & migrations
├── public/                 # Static assets & icons
├── src/
│   ├── app/                # Next.js App Router pages, layouts, and API routes
│   ├── components/
│   │   ├── ui/             # Reusable Shadcn/UI primitives
│   │   ├── dashboard/      # Dashboard widgets & KPI cards
│   │   ├── charts/         # Recharts data visualization components
│   │   └── transactions/   # Ledger tables, modals, and forms
│   ├── lib/                # Utilities, Prisma client, formatters, Zod schemas
│   ├── actions/            # Next.js Server Actions (mutations & queries)
│   └── types/              # Global TypeScript interfaces and types
├── AI_RULES.md             # Mandatory AI workflow, self-review & Git rules
├── DESIGN_SYSTEM.md        # Premium UI/UX guidelines
└── README.md               # This file

```

## 5. Getting Started (Commands)

```
# Install dependencies
npm install

# Run development server
npm run dev

# Run strict type-checking
npx tsc --noEmit

# Run linter
npm run lint

# Build for production (mandatory before finalizing any major feature)
npm run build

```