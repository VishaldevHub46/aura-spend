# Aura Spend

Private personal finance & expense governance ledger featuring interactive runway planning, category budget ceilings, live spend telemetry, and account-isolated workspaces.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` with your Firebase Web App public variables (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`).
3. Start development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start local development server
- `npm run lint` — Run linter checks
- `npm run build` — Run typecheck and build production bundle into `dist/`
