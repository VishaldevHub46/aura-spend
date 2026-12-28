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
  deriveConfidentialAlias,
  fallbackAliasFromUid,
} from "../lib/vaultCrypto";
import {
  AppSessionContext,
  DEFAULT_CATEGORY_CAPS,
  DEFAULT_DASHBOARD_PREFERENCES,
  type AppSessionContextValue,
  type AuthActionResult,
  type DashboardPreferences,
  type ExpenseCategory,
  type ExpenseEntry,
  type SignupActionResult,
  type UserProfile,
} from "./sessionStore";

const LEGACY_KEYS = [
  "auraspend_session_v1",
  "auraspend_accounts_v1",
  "auraspend_session_v2",
  "auraspend_accounts_v2",
  "auraspend_vault_session_v3",
  "auraspend_vault_accounts_v3",
];

const THEME_KEY = "auraspend_theme_v1";

const GUEST_PROFILE: UserProfile = {
  vaultId: "vlt_guest",
  alias: "V-00",
};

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

interface ApiResponse<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
  code?: string;
}

async function apiRequest<T>(
  url: string,
  init: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const headers = new Headers(init.headers);
    if (init.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const res = await fetch(url, {
      ...init,
      credentials: "same-origin",
      headers,
    });

    const payload = (await res.json().catch(() => null)) as
      | (T & { error?: string; code?: string })
      | null;

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data: null,
        error: payload?.error || `Request failed (${res.status}).`,
        code: payload?.code,
      };
    }

    return {
      ok: true,
      status: res.status,
      data: payload,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      error: "Unable to reach AuraSpend server. Check network and try again.",
    };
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

function clearLegacyLocalStorage(): void {
  try {
    LEGACY_KEYS.forEach((key) => {
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    });
  } catch {
    // Ignore storage access errors cleanly
  }
}

interface RawLedgerExpense {
  id: string;
  title: string;
  merchant: string;
  category: string;
  amount: number;
  dateLabel: string;
}

function normalizeExpense(row: RawLedgerExpense): ExpenseEntry {
  return {
    id: row.id,
    title: row.title,
    merchant: row.merchant,
    category: EXPENSE_CATEGORIES.includes(row.category as ExpenseCategory)
      ? (row.category as ExpenseCategory)
      : "Private Dining & Travel",
    amount: Math.round(Number(row.amount) || 0),
    dateLabel: row.dateLabel,
  };
}

/**
 * Serverless Gmail SMTP Email OTP + Postgres-backed Ledger Provider.
 * - Authenticates via server-issued HttpOnly session cookies (/api/auth/*).
 * - Dispatches transactional 6-digit OTPs per request via Gmail SMTP (/api/auth/signup, resend-otp).
 * - Persists user-scoped expenses and dashboard preferences in external Postgres/SQLite (/api/ledger/*).
 */
export function AppSessionProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [user, setUser] = useState<UserProfile>(GUEST_PROFILE);
  const [colorMode, setColorMode] = useState<"light" | "dark">(() =>
    readStoredTheme()
  );
  const [expenses, setExpenses] = useState<ExpenseEntry[]>([]);
  const [preferences, setPreferences] = useState<DashboardPreferences>(
    DEFAULT_DASHBOARD_PREFERENCES
  );
  const [isQuickAddOpen, setQuickAddOpen] = useState(false);

  useEffect(() => {
    clearLegacyLocalStorage();
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", colorMode);
    try {
      window.localStorage.setItem(THEME_KEY, colorMode);
    } catch {
      // Ignore storage errors cleanly
    }
  }, [colorMode]);

  const hydrateUserWorkspace = useCallback(async (uid: string) => {
    const alias = await deriveConfidentialAlias(uid).catch(() =>
      fallbackAliasFromUid(uid)
    );
    setUser({ vaultId: uid, alias });
    setIsAuthenticated(true);

    const ledgerRes = await apiRequest<{
      expenses: RawLedgerExpense[];
      preferences: unknown;
    }>("/api/ledger/state", { method: "GET" });

    if (ledgerRes.ok && ledgerRes.data) {
      setExpenses((ledgerRes.data.expenses ?? []).map(normalizeExpense));
      const parsedPref = storedPreferencesSchema.safeParse(
        ledgerRes.data.preferences
      );
      if (parsedPref.success) {
        setPreferences(parsedPref.data);
        return;
      }
    }
    setPreferences(DEFAULT_DASHBOARD_PREFERENCES);
  }, []);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const res = await apiRequest<{
          authenticated: boolean;
          user: { vaultId: string } | null;
        }>("/api/auth/session", { method: "GET" });

        if (!active) return;
        if (res.ok && res.data?.authenticated && res.data.user?.vaultId) {
          await hydrateUserWorkspace(res.data.user.vaultId);
        } else {
          setIsAuthenticated(false);
          setUser(GUEST_PROFILE);
          setExpenses([]);
        }
      } finally {
        if (active) setIsAuthLoading(false);
      }
    };

    void restoreSession();
    return () => {
      active = false;
    };
  }, [hydrateUserWorkspace]);

  const toggleColorMode = useCallback(() => {
    setColorMode((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const persistPreferencesToServer = useCallback(
    (nextPrefs: DashboardPreferences) => {
      if (!isAuthenticated || user.vaultId === "vlt_guest") return;
      void apiRequest("/api/ledger/preferences", {
        method: "PUT",
        body: JSON.stringify(nextPrefs),
      });
    },
    [isAuthenticated, user.vaultId]
  );

  const updatePreferences = useCallback(
    (patch: Partial<DashboardPreferences>) => {
      setPreferences((prev) => {
        const next = { ...prev, ...patch };
        persistPreferencesToServer(next);
        return next;
      });
    },
    [persistPreferencesToServer]
  );

  const updateCategoryCap = useCallback(
    (category: ExpenseCategory, cap: number) => {
      setPreferences((prev) => {
        const next: DashboardPreferences = {
          ...prev,
          categoryCaps: {
            ...prev.categoryCaps,
            [category]: Math.max(1000, Math.round(cap)),
          },
        };
        persistPreferencesToServer(next);
        return next;
      });
    },
    [persistPreferencesToServer]
  );

  const resetPreferences = useCallback(() => {
    const next: DashboardPreferences = {
      ...DEFAULT_DASHBOARD_PREFERENCES,
      categoryCaps: { ...DEFAULT_CATEGORY_CAPS },
    };
    setPreferences(next);
    persistPreferencesToServer(next);
  }, [persistPreferencesToServer]);

  const signup = useCallback(
    async (
      email: string,
      password: string,
      fullName = "Private Ledger"
    ): Promise<SignupActionResult> => {
      const res = await apiRequest<{ ok: boolean; requiresOtp: boolean }>(
        "/api/auth/signup",
        {
          method: "POST",
          body: JSON.stringify({
            fullName: fullName.trim() || "Private Ledger",
            email: email.trim().toLowerCase(),
            password,
          }),
        }
      );

      if (!res.ok) {
        return {
          ok: false,
          error: res.error || "Unable to create account.",
        };
      }

      return { ok: true, requiresOtp: Boolean(res.data?.requiresOtp ?? true) };
    },
    []
  );

  const verifySignupOtp = useCallback(
    async (email: string, token: string): Promise<AuthActionResult> => {
      const res = await apiRequest<{ ok: boolean }>("/api/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          token: token.trim(),
        }),
      });

      if (!res.ok) {
        return {
          ok: false,
          error: res.error || "OTP verification failed.",
        };
      }

      return { ok: true };
    },
    []
  );

  const resendSignupOtp = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      const res = await apiRequest<{ ok: boolean }>("/api/auth/resend-otp", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
        }),
      });

      if (!res.ok) {
        return {
          ok: false,
          error: res.error || "Failed to resend OTP email.",
        };
      }

      return { ok: true };
    },
    []
  );

  const loginWithPassword = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const res = await apiRequest<{
        ok: boolean;
        user: { vaultId: string };
      }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      if (!res.ok) {
        return {
          ok: false,
          error: res.error || "Invalid login credentials.",
          unconfirmed: res.code === "email_not_confirmed",
        };
      }

      if (res.data?.user?.vaultId) {
        await hydrateUserWorkspace(res.data.user.vaultId);
      }
      return { ok: true };
    },
    [hydrateUserWorkspace]
  );

  const logout = useCallback(async () => {
    setIsAuthenticated(false);
    setQuickAddOpen(false);
    setUser(GUEST_PROFILE);
    setExpenses([]);
    await apiRequest("/api/auth/logout", { method: "POST" });
  }, []);

  const formatCurrency = useCallback(
    (amount: number) => {
      const symbolMap: Record<
        DashboardPreferences["currency"],
        { symbol: string; locale: string }
      > = {
        INR: { symbol: "₹", locale: "en-IN" },
        USD: { symbol: "$", locale: "en-US" },
        EUR: { symbol: "€", locale: "de-DE" },
        GBP: { symbol: "£", locale: "en-GB" },
      };
      const meta = symbolMap[preferences.currency];
      const abs = Math.abs(Math.round(amount)).toLocaleString(meta.locale);
      return amount < 0 ? `-${meta.symbol}${abs}` : `${meta.symbol}${abs}`;
    },
    [preferences.currency]
  );

  const addExpense = useCallback(
    (entry: Omit<ExpenseEntry, "id" | "dateLabel">) => {
      const tempId = `exp-${Date.now()}`;
      const newEntry: ExpenseEntry = {
        ...entry,
        id: tempId,
        dateLabel: "Just now",
      };
      setExpenses((prev) => [newEntry, ...prev]);

      if (isAuthenticated && user.vaultId !== "vlt_guest") {
        void apiRequest<{ expense: RawLedgerExpense }>(
          "/api/ledger/expenses",
          {
            method: "POST",
            body: JSON.stringify({
              title: newEntry.title,
              merchant: newEntry.merchant,
              category: newEntry.category,
              amount: newEntry.amount,
              dateLabel: newEntry.dateLabel,
            }),
          }
        ).then((res) => {
          if (res.ok && res.data?.expense) {
            const saved = normalizeExpense(res.data.expense);
            setExpenses((prev) =>
              prev.map((item) => (item.id === tempId ? saved : item))
            );
          }
        });
      }
    },
    [isAuthenticated, user.vaultId]
  );

  const removeExpense = useCallback(
    (id: string) => {
      setExpenses((prev) => prev.filter((item) => item.id !== id));
      if (isAuthenticated && user.vaultId !== "vlt_guest" && !id.startsWith("exp-")) {
        void apiRequest(`/api/ledger/expenses?id=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
      }
    },
    [isAuthenticated, user.vaultId]
  );

  const totalSpent = useMemo(
    () => expenses.reduce((sum, item) => sum + item.amount, 0),
    [expenses]
  );

  const monthlyBudget = preferences.monthlyBudget;
  const remainingBudget = monthlyBudget - totalSpent;

  const value = useMemo<AppSessionContextValue>(
    () => ({
      isAuthenticated,
      isAuthLoading,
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
      signup,
      verifySignupOtp,
      resendSignupOtp,
      loginWithPassword,
      logout,
      addExpense,
      removeExpense,
    }),
    [
      isAuthenticated,
      isAuthLoading,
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
      signup,
      verifySignupOtp,
      resendSignupOtp,
      loginWithPassword,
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
