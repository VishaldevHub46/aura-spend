import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { z } from "zod";
import { EXPENSE_CATEGORIES } from "../lib/validation";
import {
  AppSessionContext,
  CURRENCY_META,
  DEFAULT_CATEGORY_CAPS,
  DEFAULT_DASHBOARD_PREFERENCES,
  type AppSessionContextValue,
  type DashboardPreferences,
  type ExpenseCategory,
  type ExpenseEntry,
  type UserProfile,
} from "./sessionStore";

const SESSION_KEY = "auraspend_session_v1";
const EXPENSES_KEY = "auraspend_expenses_v1";
const ACCOUNTS_KEY = "auraspend_accounts_v1";
const THEME_KEY = "auraspend_theme_v1";
const PREFS_KEY = "auraspend_prefs_v1";

const storedSessionSchema = z.object({
  isAuthenticated: z.boolean(),
  user: z.object({
    name: z.string(),
    email: z.string(),
    provider: z.enum(["vault", "google"]).optional(),
  }),
});

const storedExpenseSchema = z.array(
  z.object({
    id: z.string(),
    title: z.string(),
    merchant: z.string(),
    category: z.enum(EXPENSE_CATEGORIES),
    amount: z.number(),
    dateLabel: z.string(),
  })
);

const storedAccountsSchema = z.array(
  z.object({
    name: z.string(),
    email: z.string(),
    password: z.string(),
  })
);

const storedPreferencesSchema = z.object({
  currency: z.enum(["INR", "USD", "EUR", "GBP"]),
  monthlyBudget: z.number().min(5000).max(500000),
  categoryCaps: z.object({
    "Housing & Retainers": z.number().min(1000),
    "Private Dining & Travel": z.number().min(1000),
    "Cloud & Subscriptions": z.number().min(1000),
    "Lifestyle & Concierge": z.number().min(1000),
  }),
  alertThresholdPct: z.number().min(50).max(95),
  defaultSection: z.enum([
    "overview",
    "telemetry",
    "ceilings",
    "ledger",
    "preferences",
  ]),
  density: z.enum(["comfortable", "compact"]),
  showForecastCards: z.boolean(),
  showVelocityChart: z.boolean(),
  showCategoryPanel: z.boolean(),
  showLiveSimulator: z.boolean(),
});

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

function deriveNameFromEmail(email: string): string {
  const localPart = email.split("@")[0]?.trim() ?? "";
  if (!localPart) return "Vishal";
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function readStoredSession(): {
  isAuthenticated: boolean;
  user: UserProfile;
} {
  const fallback: { isAuthenticated: boolean; user: UserProfile } = {
    isAuthenticated: false,
    user: {
      name: "Vishal",
      email: "vishal@auraspend.app",
      provider: "vault",
    },
  };

  try {
    const raw =
      window.localStorage.getItem(SESSION_KEY) ??
      window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return fallback;
    const parsed = storedSessionSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return fallback;
    return parsed.data;
  } catch {
    return fallback;
  }
}

function readStoredExpenses(): ExpenseEntry[] {
  try {
    const raw = window.localStorage.getItem(EXPENSES_KEY);
    if (!raw) return INITIAL_EXPENSES;
    const parsed = storedExpenseSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : INITIAL_EXPENSES;
  } catch {
    return INITIAL_EXPENSES;
  }
}

function readStoredTheme(): "light" | "dark" {
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    return raw === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function readStoredAccounts(): Array<{
  name: string;
  email: string;
  password: string;
}> {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = storedAccountsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

function readStoredPreferences(): DashboardPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_DASHBOARD_PREFERENCES;
    const parsed = storedPreferencesSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : DEFAULT_DASHBOARD_PREFERENCES;
  } catch {
    return DEFAULT_DASHBOARD_PREFERENCES;
  }
}

/**
 * Provides persistent auth session, theme mode, user dashboard preferences, and ledger state.
 */
export function AppSessionProvider({ children }: { children: ReactNode }) {
  const initialSession = useMemo(() => readStoredSession(), []);
  const [isAuthenticated, setIsAuthenticated] = useState(
    initialSession.isAuthenticated
  );
  const [user, setUser] = useState<UserProfile>(initialSession.user);
  const [colorMode, setColorMode] = useState<"light" | "dark">(() =>
    readStoredTheme()
  );
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(() =>
    readStoredExpenses()
  );
  const [preferences, setPreferences] = useState<DashboardPreferences>(() =>
    readStoredPreferences()
  );
  const [isQuickAddOpen, setQuickAddOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", colorMode);
    try {
      window.localStorage.setItem(THEME_KEY, colorMode);
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [colorMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [expenses]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [preferences]);

  const persistAuth = useCallback(
    (nextAuth: boolean, nextUser: UserProfile, rememberMe = true) => {
      try {
        const payload = JSON.stringify({
          isAuthenticated: nextAuth,
          user: nextUser,
        });
        if (!nextAuth) {
          window.localStorage.removeItem(SESSION_KEY);
          window.sessionStorage.removeItem(SESSION_KEY);
        } else if (rememberMe) {
          window.localStorage.setItem(SESSION_KEY, payload);
          window.sessionStorage.removeItem(SESSION_KEY);
        } else {
          window.sessionStorage.setItem(SESSION_KEY, payload);
          window.localStorage.removeItem(SESSION_KEY);
        }
      } catch {
        // Ignore storage quota errors cleanly
      }
    },
    []
  );

  const toggleColorMode = useCallback(() => {
    setColorMode((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const updatePreferences = useCallback(
    (patch: Partial<DashboardPreferences>) => {
      setPreferences((prev) => ({
        ...prev,
        ...patch,
      }));
    },
    []
  );

  const updateCategoryCap = useCallback(
    (category: ExpenseCategory, cap: number) => {
      setPreferences((prev) => ({
        ...prev,
        categoryCaps: {
          ...prev.categoryCaps,
          [category]: Math.max(1000, Math.round(cap)),
        },
      }));
    },
    []
  );

  const resetPreferences = useCallback(() => {
    setPreferences({
      ...DEFAULT_DASHBOARD_PREFERENCES,
      categoryCaps: { ...DEFAULT_CATEGORY_CAPS },
    });
  }, []);

  const formatCurrency = useCallback(
    (amount: number) => {
      const meta = CURRENCY_META[preferences.currency];
      const abs = Math.abs(Math.round(amount)).toLocaleString(meta.locale);
      return amount < 0 ? `-${meta.symbol}${abs}` : `${meta.symbol}${abs}`;
    },
    [preferences.currency]
  );

  const login = useCallback(
    (
      email: string,
      name?: string,
      rememberMe = true,
      provider: "vault" | "google" = "vault"
    ) => {
      const cleanEmail = email.trim() || "vishal@auraspend.app";
      const nextUser: UserProfile = {
        name: name?.trim() || deriveNameFromEmail(cleanEmail),
        email: cleanEmail,
        provider,
      };
      setUser(nextUser);
      setIsAuthenticated(true);
      persistAuth(true, nextUser, rememberMe);
    },
    [persistAuth]
  );

  const signup = useCallback(
    (name: string, email: string, password?: string) => {
      const cleanEmail = email.trim() || "vishal@auraspend.app";
      const cleanName = name.trim() || deriveNameFromEmail(cleanEmail);
      const nextUser: UserProfile = {
        name: cleanName,
        email: cleanEmail,
        provider: "vault",
      };

      if (password) {
        try {
          const existing = readStoredAccounts().filter(
            (acc) => acc.email.toLowerCase() !== cleanEmail.toLowerCase()
          );
          existing.push({
            name: cleanName,
            email: cleanEmail,
            password,
          });
          window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(existing));
        } catch {
          // Ignore storage quota errors cleanly
        }
      }

      setUser(nextUser);
      setIsAuthenticated(true);
      persistAuth(true, nextUser, true);
    },
    [persistAuth]
  );

  const authenticateWithRegistered = useCallback(
    (
      email: string,
      password: string,
      rememberMe = true
    ): { ok: true } | { ok: false; error: string } => {
      const normalized = email.trim().toLowerCase();
      const accounts = readStoredAccounts();
      const match = accounts.find(
        (acc) => acc.email.toLowerCase() === normalized
      );
      if (match && match.password !== password) {
        return { ok: false, error: "Incorrect password for this account." };
      }
      login(email, match?.name, rememberMe, "vault");
      return { ok: true };
    },
    [login]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setQuickAddOpen(false);
    persistAuth(false, user, true);
  }, [persistAuth, user]);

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

  const monthlyBudget = preferences.monthlyBudget;
  const remainingBudget = monthlyBudget - totalSpent;

  const value = useMemo<AppSessionContextValue>(
    () => ({
      isAuthenticated,
      user,
      colorMode,
      monthlyBudget,
      expenses,
      totalSpent,
      remainingBudget,
      preferences,
      updatePreferences,
      updateCategoryCap,
      resetPreferences,
      formatCurrency,
      isQuickAddOpen,
      setQuickAddOpen,
      toggleColorMode,
      login,
      signup,
      authenticateWithRegistered,
      logout,
      addExpense,
      removeExpense,
    }),
    [
      isAuthenticated,
      user,
      colorMode,
      monthlyBudget,
      expenses,
      totalSpent,
      remainingBudget,
      preferences,
      updatePreferences,
      updateCategoryCap,
      resetPreferences,
      formatCurrency,
      isQuickAddOpen,
      toggleColorMode,
      login,
      signup,
      authenticateWithRegistered,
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
