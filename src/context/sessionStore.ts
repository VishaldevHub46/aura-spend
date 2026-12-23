import { createContext, useContext } from "react";
import { EXPENSE_CATEGORIES } from "../lib/validation";

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface ExpenseEntry {
  id: string;
  title: string;
  merchant: string;
  category: ExpenseCategory;
  /** Stored as integer INR rupees to avoid floating-point drift. */
  amount: number;
  dateLabel: string;
}

export interface UserProfile {
  name: string;
  email: string;
}

export interface CategoryBudget {
  category: ExpenseCategory;
  cap: number;
}

export const CATEGORY_BUDGETS: readonly CategoryBudget[] = [
  { category: "Housing & Retainers", cap: 32000 },
  { category: "Private Dining & Travel", cap: 18000 },
  { category: "Cloud & Subscriptions", cap: 12000 },
  { category: "Lifestyle & Concierge", cap: 14000 },
];

export interface AppSessionContextValue {
  isAuthenticated: boolean;
  user: UserProfile;
  colorMode: "light" | "dark";
  monthlyBudget: number;
  expenses: ExpenseEntry[];
  totalSpent: number;
  remainingBudget: number;
  toggleColorMode: () => void;
  login: (email: string, name?: string) => void;
  signup: (name: string, email: string) => void;
  logout: () => void;
  addExpense: (entry: Omit<ExpenseEntry, "id" | "dateLabel">) => void;
  removeExpense: (id: string) => void;
}

export const AppSessionContext = createContext<AppSessionContextValue | null>(
  null
);

/**
 * Reads the shared AuraSpend session, theme mode, and ledger entries.
 */
export function useAppSession(): AppSessionContextValue {
  const ctx = useContext(AppSessionContext);
  if (!ctx) {
    throw new Error("useAppSession must be used within AppSessionProvider");
  }
  return ctx;
}
