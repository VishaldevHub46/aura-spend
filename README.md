# Aura Spend

Private personal finance & expense governance ledger featuring interactive runway planning, category budget ceilings, live spend telemetry, and account-isolated workspaces.

**Live Production Site:** https://auraspend-vault-vc46-59645.web.app

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure your public Firebase Web App keys:
   ```bash
   cp .env.example .env.local
   ```
3. Start development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start local Vite development server
- `npm run lint` — Run ESLint checks across TypeScript sources
- `npm run build` — Typecheck (`tsc -b`) and produce production `dist/` bundle
- `npm run preview` — Preview production build locally
