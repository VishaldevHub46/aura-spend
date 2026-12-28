import { createContext, useContext } from "react";
import { EXPENSE_CATEGORIES } from "../lib/validation";

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP";

export type DashboardSectionId =
  | "overview"
  | "telemetry"
  | "ceilings"
  | "ledger"
  | "preferences";

export type LedgerDensity = "comfortable" | "compact";

export interface ExpenseEntry {
  id: string;
  title: string;
  merchant: string;
  category: ExpenseCategory;
  /** Stored as integer base units to avoid floating-point drift. */
  amount: number;
  dateLabel: string;
}

/**
 * Confidential authenticated handle with zero email, Gmail, or personal name fields.
 */
export interface UserProfile {
  vaultId: string;
  /** Ultra-short confidential handle (e.g. "K-48") unrelated to user details */
  alias: string;
}

export interface CategoryBudget {
  category: ExpenseCategory;
  cap: number;
}

export interface DashboardPreferences {
  currency: CurrencyCode;
  monthlyBudget: number;
  categoryCaps: Record<ExpenseCategory, number>;
  alertThresholdPct: number;
  defaultSection: DashboardSectionId;
  density: LedgerDensity;
  showForecastCards: boolean;
  showVelocityChart: boolean;
  showCategoryPanel: boolean;
  showLiveSimulator: boolean;
}

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; locale: string; label: string }
> = {
  INR: { symbol: "₹", locale: "en-IN", label: "INR (₹)" },
  USD: { symbol: "$", locale: "en-US", label: "USD ($)" },
  EUR: { symbol: "€", locale: "de-DE", label: "EUR (€)" },
  GBP: { symbol: "£", locale: "en-GB", label: "GBP (£)" },
};

export const DEFAULT_CATEGORY_CAPS: Record<ExpenseCategory, number> = {
  "Housing & Retainers": 32000,
  "Private Dining & Travel": 18000,
  "Cloud & Subscriptions": 12000,
  "Lifestyle & Concierge": 14000,
};

export const DEFAULT_DASHBOARD_PREFERENCES: DashboardPreferences = {
  currency: "INR",
  monthlyBudget: 76000,
  categoryCaps: { ...DEFAULT_CATEGORY_CAPS },
  alertThresholdPct: 80,
  defaultSection: "overview",
  density: "comfortable",
  showForecastCards: true,
  showVelocityChart: true,
  showCategoryPanel: true,
  showLiveSimulator: true,
};

export const CATEGORY_BUDGETS: readonly CategoryBudget[] = [
  { category: "Housing & Retainers", cap: 32000 },
  { category: "Private Dining & Travel", cap: 18000 },
  { category: "Cloud & Subscriptions", cap: 12000 },
  { category: "Lifestyle & Concierge", cap: 14000 },
];

export type AuthActionResult =
  | { ok: true }
  | { ok: false; error: string; unconfirmed?: boolean };

export type SignupActionResult =
  | { ok: true; requiresOtp: boolean }
  | { ok: false; error: string };

export interface AppSessionContextValue {
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  user: UserProfile;
  colorMode: "light" | "dark";
  monthlyBudget: number;
  expenses: ExpenseEntry[];
  totalSpent: number;
  remainingBudget: number;
  preferences: DashboardPreferences;
  updatePreferences: (patch: Partial<DashboardPreferences>) => void;
  updateCategoryCap: (category: ExpenseCategory, cap: number) => void;
  resetPreferences: () => void;
  formatCurrency: (amount: number) => string;
  isQuickAddOpen: boolean;
  setQuickAddOpen: (open: boolean) => void;
  toggleColorMode: () => void;
  signup: (
    email: string,
    password: string,
    fullName?: string
  ) => Promise<SignupActionResult>;
  verifySignupOtp: (email: string, token: string) => Promise<AuthActionResult>;
  resendSignupOtp: (email: string) => Promise<AuthActionResult>;
  loginWithPassword: (
    email: string,
    password: string
  ) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
  addExpense: (entry: Omit<ExpenseEntry, "id" | "dateLabel">) => void;
  removeExpense: (id: string) => void;
}

export const AppSessionContext = createContext<AppSessionContextValue | null>(
  null
);

/**
 * Reads the shared AuraSpend server session, confidential alias, preferences, and ledger state.
 */
export function useAppSession(): AppSessionContextValue {
  const ctx = useContext(AppSessionContext);
  if (!ctx) {
    throw new Error("useAppSession must be used within AppSessionProvider");
  }
  return ctx;
}
