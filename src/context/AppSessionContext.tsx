import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  AppSessionContext,
  type AppSessionContextValue,
  type ExpenseEntry,
  type UserProfile,
} from "./sessionStore";

const INITIAL_EXPENSES: ExpenseEntry[] = [
  {
    id: "exp-1",
    title: "Residence Lease & Fiber",
    merchant: "Oberoi Residency",
    category: "Housing & Retainers",
    amount: 24500,
    dateLabel: "Today, 09:30",
  },
  {
    id: "exp-2",
    title: "Cloud Infrastructure",
    merchant: "Vercel + Supabase",
    category: "Cloud & Subscriptions",
    amount: 4290,
    dateLabel: "Yesterday",
  },
  {
    id: "exp-3",
    title: "Chef's Table & Lounge",
    merchant: "Bombay Canteen",
    category: "Private Dining & Travel",
    amount: 6450,
    dateLabel: "2 days ago",
  },
  {
    id: "exp-4",
    title: "Concierge Dry Cleaning",
    merchant: "Atelier Care",
    category: "Lifestyle & Concierge",
    amount: 2180,
    dateLabel: "4 days ago",
  },
];

const MONTHLY_BUDGET = 76000;

function deriveNameFromEmail(email: string): string {
  const localPart = email.split("@")[0]?.trim() ?? "";
  if (!localPart) return "Vishal";
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/**
 * Provides authentication state, theme mode, and live ledger state across routes.
 */
export function AppSessionProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserProfile>({
    name: "Vishal",
    email: "vishal@auraspend.app",
  });
  const [colorMode, setColorMode] = useState<"light" | "dark">("dark");
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(INITIAL_EXPENSES);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", colorMode);
  }, [colorMode]);

  const toggleColorMode = useCallback(() => {
    setColorMode((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const login = useCallback((email: string, name?: string) => {
    const cleanEmail = email.trim() || "vishal@auraspend.app";
    setUser({
      name: name?.trim() || deriveNameFromEmail(cleanEmail),
      email: cleanEmail,
    });
    setIsAuthenticated(true);
  }, []);

  const signup = useCallback((name: string, email: string) => {
    const cleanEmail = email.trim() || "vishal@auraspend.app";
    setUser({
      name: name.trim() || deriveNameFromEmail(cleanEmail),
      email: cleanEmail,
    });
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
  }, []);

  const addExpense = useCallback(
    (entry: Omit<ExpenseEntry, "id" | "dateLabel">) => {
      const next: ExpenseEntry = {
        ...entry,
        id: `exp-${Date.now()}`,
        dateLabel: "Just now",
      };
      setExpenses((prev) => [next, ...prev]);
    },
    []
  );

  const removeExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const totalSpent = useMemo(
    () => expenses.reduce((sum, item) => sum + item.amount, 0),
    [expenses]
  );

  const remainingBudget = MONTHLY_BUDGET - totalSpent;

  const value = useMemo<AppSessionContextValue>(
    () => ({
      isAuthenticated,
      user,
      colorMode,
      monthlyBudget: MONTHLY_BUDGET,
      expenses,
      totalSpent,
      remainingBudget,
      toggleColorMode,
      login,
      signup,
      logout,
      addExpense,
      removeExpense,
    }),
    [
      isAuthenticated,
      user,
      colorMode,
      expenses,
      totalSpent,
      remainingBudget,
      toggleColorMode,
      login,
      signup,
      logout,
      addExpense,
      removeExpense,
    ]
  );

  return (
    <AppSessionContext.Provider value={value}>
      {children}
    </AppSessionContext.Provider>
  );
}
