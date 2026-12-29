# Aura Spend — Private Expense Ledger

<p align="left">
  <a href="https://auraspendapp.vercel.app/">
    <img src="https://img.shields.io/badge/Live%20App-auraspendapp.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live App on Vercel" />
  </a>
  <a href="https://github.com/VishaldevHub46/aura-spend">
    <img src="https://img.shields.io/badge/GitHub-aura--spend-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Repository" />
  </a>
  <img src="https://img.shields.io/badge/React-19.3-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8.4-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Firebase-Auth%20%26%20Firestore-1F2937?style=for-the-badge&logo=firebase&logoColor=FFCA28" alt="Firebase" />
</p>

**Aura Spend** is a private personal finance and expense governance ledger web application designed around quiet clarity, strict per-account data isolation, interactive cashflow runway modeling, and an authenticated executive dashboard.

- **Live Deployment:** https://auraspendapp.vercel.app
- **Source Repository:** https://github.com/VishaldevHub46/aura-spend

---

## About Aura Spend

Aura Spend separates **public financial planning tools** from an **authenticated personal vault**:

- **Editorial Landing Showcase (`/`):** Dark obsidian & warm alabaster light-mode themes, subtle WebGL Three.js 3D background depth, GSAP ScrollTrigger & Lenis smooth scrolling, interactive capability cards, hover-responsive FAQ accordion, and an animated footer reveal.
- **Safe-to-Spend Runway Planner (`/planner`):** Public interactive calculator where visitors model monthly income, target savings percentages, category ceilings (*Housing & Retainers*, *Private Dining & Travel*, *Cloud & Subscriptions*, *Lifestyle & Concierge*), daily safe allowance, and live allocation charts before creating an account.
- **System Design & Security Specification (`/architecture`):** Documents per-user Firestore isolation, masked 4-character session handles (e.g., `V-4A`) so personal emails and profile names stay hidden in workspace headers, positive integer bounds, and CSV formula sanitization.
- **Protected Executive Dashboard (`/dashboard`):** Gated behind `ProtectedRoute` + Firebase Authentication (`Email/Password` and `Google Sign-In`), featuring:
  - Collapsible workspace navigation (`Overview`, `Telemetry`, `Ceilings`, `Ledger`, `Preferences`)
  - Interactive Chart.js spend velocity & category breakdown visualizations
  - Searchable expense ledger, live simulation entries, and formula-safe CSV statement export
  - Real-time category ceiling sliders and multi-currency formatting (`INR`, `USD`, `EUR`, `GBP`) persisted per account in Cloud Firestore
- **Additional Views (`/loader`, `/releases`, `/login`, `/signup`):** Dedicated 360-degree animated preloader route, release changelog with category filters, and Firebase authentication portal.

---

## Tech Stack

<p align="left">
  <img src="https://img.shields.io/badge/React-19.3-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8.4-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/React%20Router-8.5-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white" alt="React Router" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-4.3-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Radix%20UI-Primitives-161618?style=for-the-badge&logo=radixui&logoColor=white" alt="Radix UI" />
  <img src="https://img.shields.io/badge/Three.js-WebGL-000000?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/GSAP-ScrollTrigger-0AE448?style=for-the-badge&logo=greensock&logoColor=black" alt="GSAP" />
  <img src="https://img.shields.io/badge/Motion-15.0-0055FF?style=for-the-badge&logo=framer&logoColor=white" alt="Motion" />
  <img src="https://img.shields.io/badge/Chart.js-4.6-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white" alt="Chart.js" />
  <img src="https://img.shields.io/badge/Zod-4.6-3068B7?style=for-the-badge&logo=zod&logoColor=white" alt="Zod" />
  <img src="https://img.shields.io/badge/Lucide-Icons-F56565?style=for-the-badge&logo=lucide&logoColor=white" alt="Lucide Icons" />
  <img src="https://img.shields.io/badge/Firebase-13.5-1F2937?style=for-the-badge&logo=firebase&logoColor=FFCA28" alt="Firebase" />
  <img src="https://img.shields.io/badge/Vercel-Hosting-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" />
  <img src="https://img.shields.io/badge/ESLint-10.17-4B32C3?style=for-the-badge&logo=eslint&logoColor=white" alt="ESLint" />
</p>

| Layer | Technologies Used | Purpose |
| :--- | :--- | :--- |
| **Core & Build** | ![React](https://img.shields.io/badge/-React%2019-20232A?style=flat-square&logo=react&logoColor=61DAFB) ![TypeScript](https://img.shields.io/badge/-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Vite](https://img.shields.io/badge/-Vite%208-646CFF?style=flat-square&logo=vite&logoColor=white) ![React Router](https://img.shields.io/badge/-React%20Router%208-CA4245?style=flat-square&logo=reactrouter&logoColor=white) | Component architecture, strict typing, fast ESM bundling, and lazy-loaded routes |
| **Styling & UI** | ![Tailwind CSS](https://img.shields.io/badge/-Tailwind%20CSS%204-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8) ![Radix UI](https://img.shields.io/badge/-Radix%20UI-161618?style=flat-square&logo=radixui&logoColor=white) ![Lucide](https://img.shields.io/badge/-Lucide%20Icons-18181B?style=flat-square&logo=lucide&logoColor=F56565) | Utility styling, accessible dialogs/tabs/sliders/accordions, Astryx & Fragments UI tokens, StyleX, `clsx`, `tailwind-merge`, and `class-variance-authority` |
| **3D & Motion** | ![Three.js](https://img.shields.io/badge/-Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white) ![GSAP](https://img.shields.io/badge/-GSAP-0AE448?style=flat-square&logo=greensock&logoColor=black) ![Motion](https://img.shields.io/badge/-Motion-0055FF?style=flat-square&logo=framer&logoColor=white) | Interactive WebGL 3D ambient backdrop, scroll-triggered reveals, spring transitions, and **Lenis** smooth scrolling |
| **Data & Validation** | ![Chart.js](https://img.shields.io/badge/-Chart.js%204-FF6384?style=flat-square&logo=chartdotjs&logoColor=white) ![Zod](https://img.shields.io/badge/-Zod%204-3068B7?style=flat-square&logo=zod&logoColor=white) | Interactive cashflow, donut allocation, and velocity charts (`react-chartjs-2`) plus strict schema validation |
| **Auth & Storage** | ![Firebase](https://img.shields.io/badge/-Firebase%2013-1F2937?style=flat-square&logo=firebase&logoColor=FFCA28) | Firebase Authentication (Email/Password + Google OAuth) and per-user Cloud Firestore ledger storage |
| **Hosting & Lint** | ![Vercel](https://img.shields.io/badge/-Vercel-000000?style=flat-square&logo=vercel&logoColor=white) ![ESLint](https://img.shields.io/badge/-ESLint-4B32C3?style=flat-square&logo=eslint&logoColor=white) | Production CDN hosting, SPA rewrites, security headers (`vercel.json`), and strict TypeScript/React Hooks linting |

---

## Prerequisites (Before Running Locally for Practice)

To clone, run, and practice with this project on your own machine, make sure you have:

1. **![Node.js](https://img.shields.io/badge/-Node.js%2020%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white) & npm (`v10+`)** — Verify with `node -v` and `npm -v`.
2. **Git** — To clone the repository locally.
3. **A Free Firebase Project** ([Firebase Console](https://console.firebase.google.com/)) — Required for authentication (`/login`, `/signup`) and cloud persistence (`/dashboard`).
   *(Note: Public routes `/`, `/planner`, `/architecture`, `/releases`, and `/loader` render even before configuring Firebase credentials, while sign-in and dashboard features require your Firebase project keys.)*
4. **Optional: A Free Vercel Account** ([Vercel](https://vercel.com/)) — If you want to practice deploying your own fork online.

---

## Local Setup & Practice Guide

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/VishaldevHub46/aura-spend.git
cd aura-spend
npm install
```

### 2. Configure Your Practice Firebase Backend

In the [Firebase Console](https://console.firebase.google.com/), create a new project and complete these 3 steps:

1. **Enable Authentication:**
   - Open **Authentication → Sign-in method** and enable **Email/Password** and **Google**.
   - Under **Authentication → Settings → Authorized domains**, ensure `localhost` is listed (and add your `.vercel.app` domain later when deploying).
2. **Enable Cloud Firestore:**
   - Open **Firestore Database → Create database**.
   - Set owner-scoped rules so each signed-in user can only access their own vault (`users/{userId}`):

   ```js
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId}/{document=**} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```

3. **Register a Web App & Create `.env.local`:**
   - In **Project Settings → General → Your apps → Add app (`</>`)**, register a Web App and copy your public Firebase SDK keys.
   - Create a `.env.local` file in the project root (ignored by `.gitignore` — never commit real keys):

   ```env
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_firebase_app_id
   ```

### 3. Run Locally & Check Build Quality

```bash
npm run dev      # Start local Vite dev server (http://localhost:5173)
npm run lint     # Run ESLint across the codebase
npm run build    # Type-check with TypeScript (tsc -b) and build production dist/
npm run preview  # Preview the compiled dist/ build locally
```

---

## Deploying to Vercel

1. Import your forked GitHub repository on [Vercel](https://vercel.com/new) with **Framework Preset** = `Vite`, **Build Command** = `npm run build`, and **Output Directory** = `dist` (`vercel.json` already configures SPA fallback rewrites and security headers).
2. Add the 6 `VITE_FIREBASE_*` keys from `.env.local` under **Project Settings → Environment Variables**.
3. Once live, add your `<your-app>.vercel.app` hostname inside **Firebase Console → Authentication → Settings → Authorized domains**.

---

## Route Map

| Route | Access | Description |
| :--- | :--- | :--- |
| `/` | Public | Editorial landing page, WebGL backdrop, capability cards, FAQ, footer |
| `/planner` | Public | Safe-to-Spend & category cap interactive simulator |
| `/architecture` | Public | Security & privacy architecture overview |
| `/releases` | Public | Product changelog and milestone history |
| `/loader` | Public | 360-degree animated entry preloader view |
| `/login` & `/signup` | Public | Email/Password & Google OAuth onboarding |
| `/dashboard` | Protected | Authenticated expense ledger, charts, ceilings, CSV export & settings |

---

<p align="center">
  Built & maintained by <a href="https://github.com/VishaldevHub46"><strong>VISHAL HUB</strong></a>
</p>
