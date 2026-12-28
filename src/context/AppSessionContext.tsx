import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { z } from "zod";
import { EXPENSE_CATEGORIES } from "../lib/validation";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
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

const INITIAL_EXPENSES_SEED: Array<Omit<ExpenseEntry, "id">> = [
  {
    title: "Residence Lease & Fiber",
    merchant: "Oberoi Residency",
    category: "Housing & Retainers",
    amount: 24500,
    dateLabel: "Today, 09:30",
  },
  {
    title: "Cloud Infrastructure",
    merchant: "Vercel + Supabase",
    category: "Cloud & Subscriptions",
    amount: 4290,
    dateLabel: "Yesterday",
  },
  {
    title: "Chef's Table & Lounge",
    merchant: "Bombay Canteen",
    category: "Private Dining & Travel",
    amount: 6450,
    dateLabel: "2 days ago",
  },
  {
    title: "Concierge Dry Cleaning",
    merchant: "Atelier Care",
    category: "Lifestyle & Concierge",
    amount: 2180,
    dateLabel: "4 days ago",
  },
];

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

interface SupabaseExpenseRow {
  id: string;
  title: string;
  merchant: string;
  category: string;
  amount: number;
  date_label: string;
}

/**
 * Serverless Supabase Auth & RLS-backed Ledger Provider.
 * - Uses Supabase Auth for registration, Email OTP verification, and Login sessions.
 * - Persists expenses and user preferences per user_id in Supabase Postgres via RLS.
 * - Never leaks user email, Gmail, or display name in state or UI.
 */
export function AppSessionProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(() => Boolean(supabase));
  const [user, setUser] = useState<UserProfile>(GUEST_PROFILE);
  const [colorMode, setColorMode] = useState<"light" | "dark">(() =>
    readStoredTheme()
  );
  const [expenses, setExpenses] = useState<ExpenseEntry[]>([]);
  const [preferences, setPreferences] = useState<DashboardPreferences>(
    DEFAULT_DASHBOARD_PREFERENCES
  );
  const [isQuickAddOpen, setQuickAddOpen] = useState(false);
  const suppressSessionSyncRef = useRef(false);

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
    if (!supabase) return;

    const alias = await deriveConfidentialAlias(uid).catch(() =>
      fallbackAliasFromUid(uid)
    );
    setUser({ vaultId: uid, alias });
    setIsAuthenticated(true);

    // Load RLS-scoped expenses
    const { data: rows, error: expError } = await supabase
      .from("expenses")
      .select("id,title,merchant,category,amount,date_label")
      .eq("user_id", uid)
      .order("created_at", { ascending: false });

    if (!expError && Array.isArray(rows)) {
      if (rows.length === 0) {
        const seedPayload = INITIAL_EXPENSES_SEED.map((item) => ({
          user_id: uid,
          title: item.title,
          merchant: item.merchant,
          category: item.category,
          amount: item.amount,
          date_label: item.dateLabel,
        }));
        const { data: inserted } = await supabase
          .from("expenses")
          .insert(seedPayload)
          .select("id,title,merchant,category,amount,date_label");

        const finalRows = (inserted ?? []) as SupabaseExpenseRow[];
        setExpenses(
          finalRows.map((r) => ({
            id: r.id,
            title: r.title,
            merchant: r.merchant,
            category: EXPENSE_CATEGORIES.includes(r.category as ExpenseCategory)
              ? (r.category as ExpenseCategory)
              : "Private Dining & Travel",
            amount: r.amount,
            dateLabel: r.date_label,
          }))
        );
      } else {
        setExpenses(
          (rows as SupabaseExpenseRow[]).map((r) => ({
            id: r.id,
            title: r.title,
            merchant: r.merchant,
            category: EXPENSE_CATEGORIES.includes(r.category as ExpenseCategory)
              ? (r.category as ExpenseCategory)
              : "Private Dining & Travel",
            amount: r.amount,
            dateLabel: r.date_label,
          }))
        );
      }
    }

    // Load RLS-scoped preferences
    const { data: prefRow } = await supabase
      .from("user_preferences")
      .select("preferences")
      .eq("user_id", uid)
      .maybeSingle();

    if (prefRow?.preferences) {
      const parsed = storedPreferencesSchema.safeParse(prefRow.preferences);
      if (parsed.success) {
        setPreferences(parsed.data);
        return;
      }
    }
    setPreferences(DEFAULT_DASHBOARD_PREFERENCES);
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      return;
    }

    let active = true;

    const bootstrapSession = async () => {
      try {
        const { data } = await client.auth.getSession();
        if (!active) return;
        const sessionUser = data.session?.user;
        if (sessionUser && !suppressSessionSyncRef.current) {
          await hydrateUserWorkspace(sessionUser.id);
        } else {
          setIsAuthenticated(false);
          setUser(GUEST_PROFILE);
          setExpenses([]);
        }
      } finally {
        if (active) setIsAuthLoading(false);
      }
    };

    void bootstrapSession();

    const { data: sub } = client.auth.onAuthStateChange((_event, session) => {
      if (!active || suppressSessionSyncRef.current) return;
      if (session?.user) {
        void hydrateUserWorkspace(session.user.id);
      } else {
        setIsAuthenticated(false);
        setUser(GUEST_PROFILE);
        setExpenses([]);
        setQuickAddOpen(false);
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [hydrateUserWorkspace]);

  const toggleColorMode = useCallback(() => {
    setColorMode((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const persistPreferencesToSupabase = useCallback(
    (nextPrefs: DashboardPreferences) => {
      if (!supabase || !isAuthenticated || user.vaultId === "vlt_guest") return;
      void supabase.from("user_preferences").upsert(
        {
          user_id: user.vaultId,
          preferences: nextPrefs,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );
    },
    [isAuthenticated, user.vaultId]
  );

  const updatePreferences = useCallback(
    (patch: Partial<DashboardPreferences>) => {
      setPreferences((prev) => {
        const next = { ...prev, ...patch };
        persistPreferencesToSupabase(next);
        return next;
      });
    },
    [persistPreferencesToSupabase]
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
        persistPreferencesToSupabase(next);
        return next;
      });
    },
    [persistPreferencesToSupabase]
  );

  const resetPreferences = useCallback(() => {
    const next: DashboardPreferences = {
      ...DEFAULT_DASHBOARD_PREFERENCES,
      categoryCaps: { ...DEFAULT_CATEGORY_CAPS },
    };
    setPreferences(next);
    persistPreferencesToSupabase(next);
  }, [persistPreferencesToSupabase]);

  const signup = useCallback(
    async (email: string, password: string): Promise<SignupActionResult> => {
      if (!isSupabaseConfigured || !supabase) {
        return {
          ok: false,
          error:
            "Authentication environment variables are missing in .env.local.",
        };
      }

      const cleanEmail = email.trim().toLowerCase();
      suppressSessionSyncRef.current = true;
      try {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
          },
        });

        if (error) {
          return { ok: false, error: error.message };
        }

        // Supabase returns empty identities when email already exists under enumeration protection
        if (
          data.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0
        ) {
          return {
            ok: false,
            error: "An account already exists for this email. Please Login.",
          };
        }

        // Force explicit Login afterwards even if Supabase issued an immediate session
        if (data.session) {
          await supabase.auth.signOut();
          setIsAuthenticated(false);
          setUser(GUEST_PROFILE);
          return { ok: true, requiresOtp: false };
        }

        return { ok: true, requiresOtp: true };
      } catch {
        return {
          ok: false,
          error: "Unable to create account. Check connection and try again.",
        };
      } finally {
        suppressSessionSyncRef.current = false;
      }
    },
    []
  );

  const verifySignupOtp = useCallback(
    async (email: string, token: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return {
          ok: false,
          error: "Authentication service is not configured.",
        };
      }

      const cleanEmail = email.trim().toLowerCase();
      const cleanToken = token.trim();
      suppressSessionSyncRef.current = true;
      try {
        let { error } = await supabase.auth.verifyOtp({
          email: cleanEmail,
          token: cleanToken,
          type: "signup",
        });

        // Fallback to "email" OTP type when Supabase template issues unified email tokens
        if (error) {
          const fallback = await supabase.auth.verifyOtp({
            email: cleanEmail,
            token: cleanToken,
            type: "email",
          });
          if (!fallback.error) {
            error = null;
          }
        }

        if (error) {
          return { ok: false, error: error.message };
        }

        // Redirect cleanly to the Login credential screen after signup verification
        await supabase.auth.signOut();
        setIsAuthenticated(false);
        setUser(GUEST_PROFILE);
        return { ok: true };
      } catch {
        return { ok: false, error: "OTP verification failed. Try again." };
      } finally {
        suppressSessionSyncRef.current = false;
      }
    },
    []
  );

  const resendSignupOtp = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return {
          ok: false,
          error: "Authentication service is not configured.",
        };
      }

      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim().toLowerCase(),
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (error) {
        return { ok: false, error: error.message };
      }
      return { ok: true };
    },
    []
  );

  const loginWithPassword = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!isSupabaseConfigured || !supabase) {
        return {
          ok: false,
          error:
            "Authentication environment variables are missing in .env.local.",
        };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        const unconfirmed = error.message
          .toLowerCase()
          .includes("email not confirmed");
        return {
          ok: false,
          error: unconfirmed
            ? "Account email is not verified yet. Enter the OTP sent to your email."
            : error.message,
          unconfirmed,
        };
      }

      if (data.user) {
        await hydrateUserWorkspace(data.user.id);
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
    if (supabase) {
      await supabase.auth.signOut();
    }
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

      if (supabase && isAuthenticated && user.vaultId !== "vlt_guest") {
        void supabase
          .from("expenses")
          .insert({
            user_id: user.vaultId,
            title: newEntry.title,
            merchant: newEntry.merchant,
            category: newEntry.category,
            amount: newEntry.amount,
            date_label: newEntry.dateLabel,
          })
          .select("id")
          .single()
          .then(({ data }) => {
            if (data?.id) {
              setExpenses((prev) =>
                prev.map((item) =>
                  item.id === tempId ? { ...item, id: data.id } : item
                )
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
      if (
        supabase &&
        isAuthenticated &&
        user.vaultId !== "vlt_guest" &&
        !id.startsWith("exp-")
      ) {
        void supabase
          .from("expenses")
          .delete()
          .eq("id", id)
          .eq("user_id", user.vaultId);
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
