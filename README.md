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

**Aura Spend** is a personal finance and expense governance platform designed to give individuals clear control over monthly cashflow, category spending limits, and private financial records inside an authenticated workspace.

- **Live Application:** https://auraspendapp.vercel.app
- **Repository:** https://github.com/VishaldevHub46/aura-spend

---

## About Aura Spend

Managing recurring retainers, discretionary spending, and monthly savings targets often breaks down across scattered spreadsheets or noisy budgeting apps that expose personal account details. Aura Spend resolves this with a structured two-layer architecture: open financial planning tools on the surface, paired with a private, account-isolated ledger behind authentication.

### Key Benefits

- **Early Spend Governance:** Track outflows against dedicated category ceilings (*Housing & Retainers*, *Private Dining & Travel*, *Cloud & Subscriptions*, *Lifestyle & Concierge*) and receive threshold alerts before monthly budgets overrun.
- **Interactive Runway Planning:** Model monthly income, target savings ratios, and daily safe-to-spend allowances in advance without requiring sign-up.
- **Private Executive Workspace:** Record expenses quickly, inspect spend velocity and merchant concentrations, search historical transactions, switch between light and dark viewing modes, and customize active dashboard panels and currency display (`INR`, `USD`, `EUR`, `GBP`).
- **Privacy by Default:** Every account operates inside its own isolated storage scope. Workspace headers mask personal emails and profile names behind a compact 4-character session alias (such as `V-4A`), and statement exports sanitize spreadsheet formula characters before generating CSV files.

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

| Layer | Technologies | Role |
| :--- | :--- | :--- |
| **Core & Routing** | ![React](https://img.shields.io/badge/-React%2019-20232A?style=flat-square&logo=react&logoColor=61DAFB) ![TypeScript](https://img.shields.io/badge/-TypeScript%206-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Vite](https://img.shields.io/badge/-Vite%208-646CFF?style=flat-square&logo=vite&logoColor=white) ![React Router](https://img.shields.io/badge/-React%20Router%208-CA4245?style=flat-square&logo=reactrouter&logoColor=white) | Component architecture, strict type checking, production bundling, and route-level code splitting |
| **Styling & UI** | ![Tailwind CSS](https://img.shields.io/badge/-Tailwind%20CSS%204-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8) ![Radix UI](https://img.shields.io/badge/-Radix%20UI-161618?style=flat-square&logo=radixui&logoColor=white) ![Lucide](https://img.shields.io/badge/-Lucide%20Icons-18181B?style=flat-square&logo=lucide&logoColor=F56565) | Utility-first styling, accessible UI primitives, Astryx & Fragments UI tokens, StyleX, `clsx`, `tailwind-merge`, and `class-variance-authority` |
| **3D & Motion** | ![Three.js](https://img.shields.io/badge/-Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white) ![GSAP](https://img.shields.io/badge/-GSAP-0AE448?style=flat-square&logo=greensock&logoColor=black) ![Motion](https://img.shields.io/badge/-Motion-0055FF?style=flat-square&logo=framer&logoColor=white) | Ambient WebGL 3D depth backdrop, scroll-triggered transitions, micro-interactions, and **Lenis** smooth scrolling |
| **Visualization & Validation** | ![Chart.js](https://img.shields.io/badge/-Chart.js%204-FF6384?style=flat-square&logo=chartdotjs&logoColor=white) ![Zod](https://img.shields.io/badge/-Zod%204-3068B7?style=flat-square&logo=zod&logoColor=white) | Spend velocity, category allocation, and runway charts (`react-chartjs-2`) paired with strict input schema validation |
| **Auth & Database** | ![Firebase](https://img.shields.io/badge/-Firebase%2013-1F2937?style=flat-square&logo=firebase&logoColor=FFCA28) | Email/Password and Google Authentication with per-user Cloud Firestore persistence |
| **Deployment & Quality** | ![Vercel](https://img.shields.io/badge/-Vercel-000000?style=flat-square&logo=vercel&logoColor=white) ![ESLint](https://img.shields.io/badge/-ESLint%2010-4B32C3?style=flat-square&logo=eslint&logoColor=white) | Edge hosting, SPA routing, HTTP security headers, and automated linting |

---

## Application Routes

| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Product overview, live reserve preview, core capabilities, and FAQ |
| `/planner` | Public | Safe-to-Spend & category cap runway calculator |
| `/architecture` | Public | Security model, data isolation, and privacy specification |
| `/releases` | Public | Product changelog and milestone history |
| `/loader` | Public | Entry preloader view |
| `/login` | Public | Account sign-in portal |
| `/signup` | Public | Account registration portal |
| `/dashboard` | Protected | Authenticated workspace for expense logging, telemetry, ceilings, CSV export, and preferences |

---

## Prerequisites

- **![Node.js](https://img.shields.io/badge/-Node.js%2020%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)** and **npm `v10+`**
- **Git**
- **Firebase Project** with Authentication and Cloud Firestore enabled
- **Vercel Account** *(optional, for cloud deployment)*

---

## Local Setup

### 1. Clone and Install

```bash
git clone https://github.com/VishaldevHub46/aura-spend.git
cd aura-spend
npm install
```

### 2. Configure Firebase

In the [Firebase Console](https://console.firebase.google.com/):

1. Enable **Email/Password** and **Google** under **Authentication → Sign-in method**.
2. Confirm `localhost` is listed under **Authentication → Settings → Authorized domains**.
3. Create a **Cloud Firestore** database and apply owner-scoped access rules:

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

4. Register a **Web App (`</>`)** in **Project Settings** and create a `.env.local` file in the repository root with your project values:

   ```env
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_firebase_app_id
   ```

### 3. Run and Verify

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

---

## Deployment

1. Import the repository on [Vercel](https://vercel.com/new) with **Framework Preset** set to `Vite`, **Build Command** set to `npm run build`, and **Output Directory** set to `dist`.
2. Add the six `VITE_FIREBASE_*` keys from `.env.local` under **Project Settings → Environment Variables**.
3. Add your deployed `.vercel.app` domain under **Firebase Console → Authentication → Settings → Authorized domains**.

---

<p align="center">
  Maintained by <a href="https://github.com/VishaldevHub46"><strong>VISHAL HUB</strong></a>
</p>
