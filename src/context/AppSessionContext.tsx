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
  computeSessionSignature,
  derivePasswordHash,
  generateShortVaultAlias,
  generateVaultId,
  hashAccountIdentifier,
  parseVerifiedGoogleCredential,
  timingSafeEqualHex,
  verifyPasswordHash,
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
  type UserProfile,
} from "./sessionStore";

const LEGACY_SESSION_KEY = "auraspend_session_v1";
const LEGACY_ACCOUNTS_KEY = "auraspend_accounts_v1";
const SESSION_KEY = "auraspend_session_v2";
const ACCOUNTS_KEY = "auraspend_accounts_v2";
const EXPENSES_KEY = "auraspend_expenses_v1";
const THEME_KEY = "auraspend_theme_v1";
const PREFS_KEY = "auraspend_prefs_v1";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 30_000;
const SESSION_TTL_REMEMBER_MS = 7 * 24 * 60 * 60 * 1000;
const SESSION_TTL_SHORT_MS = 12 * 60 * 60 * 1000;

interface StoredSessionEnvelope {
  vaultId: string;
  alias: string;
  provider: "vault" | "google";
  issuedAt: number;
  expiresAt: number;
  signature: string;
}

interface StoredVaultAccount {
  vaultId: string;
  alias: string;
  emailHash: string;
  provider: "vault" | "google";
  saltHex?: string;
  passwordHashHex?: string;
  googleSubHash?: string;
  failedAttempts: number;
  lockedUntil: number;
  createdAt: number;
}

const storedSessionEnvelopeSchema = z.object({
  vaultId: z.string().min(4),
  alias: z.string().min(2).max(10),
  provider: z.enum(["vault", "google"]),
  issuedAt: z.number(),
  expiresAt: z.number(),
  signature: z.string().min(32),
});

const storedAccountsV2Schema = z.array(
  z.object({
    vaultId: z.string(),
    alias: z.string().min(2).max(10),
    emailHash: z.string().min(32),
    provider: z.enum(["vault", "google"]),
    saltHex: z.string().optional(),
    passwordHashHex: z.string().optional(),
    googleSubHash: z.string().optional(),
    failedAttempts: z.number().default(0),
    lockedUntil: z.number().default(0),
    createdAt: z.number(),
  })
);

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

const GUEST_PROFILE: UserProfile = {
  vaultId: "vlt_guest",
  alias: "VLT-00",
  provider: "vault",
};

function clearLegacyInsecureStorage(): void {
  try {
    window.localStorage.removeItem(LEGACY_SESSION_KEY);
    window.sessionStorage.removeItem(LEGACY_SESSION_KEY);
    window.localStorage.removeItem(LEGACY_ACCOUNTS_KEY);
  } catch {
    // Ignore storage access errors cleanly
  }
}

function readStoredSessionSync(): {
  isAuthenticated: boolean;
  user: UserProfile;
  envelope: StoredSessionEnvelope | null;
} {
  clearLegacyInsecureStorage();

  try {
    const raw =
      window.localStorage.getItem(SESSION_KEY) ??
      window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) {
      return { isAuthenticated: false, user: GUEST_PROFILE, envelope: null };
    }

    const parsed = storedSessionEnvelopeSchema.safeParse(JSON.parse(raw));
    if (!parsed.success || parsed.data.expiresAt <= Date.now()) {
      window.localStorage.removeItem(SESSION_KEY);
      window.sessionStorage.removeItem(SESSION_KEY);
      return { isAuthenticated: false, user: GUEST_PROFILE, envelope: null };
    }

    return {
      isAuthenticated: true,
      user: {
        vaultId: parsed.data.vaultId,
        alias: parsed.data.alias,
        provider: parsed.data.provider,
      },
      envelope: parsed.data,
    };
  } catch {
    return { isAuthenticated: false, user: GUEST_PROFILE, envelope: null };
  }
}

function readStoredAccountsV2(): StoredVaultAccount[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = storedAccountsV2Schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

function writeStoredAccountsV2(accounts: StoredVaultAccount[]): void {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors cleanly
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
 * Provides hardened registration-required Vault auth, Google Identity JWT sign-in,
 * opaque short user aliases (never exposing Gmail/email in UI), preferences, and ledger state.
 */
export function AppSessionProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => readStoredSessionSync(), []);
  const [isAuthenticated, setIsAuthenticated] = useState(
    initial.isAuthenticated
  );
  const [user, setUser] = useState<UserProfile>(initial.user);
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

  // Verify persisted session integrity digest & expiration on mount
  useEffect(() => {
    const env = initial.envelope;
    if (!env) return;

    let cancelled = false;
    const verify = async () => {
      try {
        const expected = await computeSessionSignature({
          vaultId: env.vaultId,
          alias: env.alias,
          provider: env.provider,
          issuedAt: env.issuedAt,
          expiresAt: env.expiresAt,
        });
        const accounts = readStoredAccountsV2();
        const accountExists = accounts.some(
          (acc) => acc.vaultId === env.vaultId
        );
        if (
          !cancelled &&
          (!timingSafeEqualHex(env.signature, expected) || !accountExists)
        ) {
          window.localStorage.removeItem(SESSION_KEY);
          window.sessionStorage.removeItem(SESSION_KEY);
          setIsAuthenticated(false);
          setUser(GUEST_PROFILE);
        }
      } catch {
        if (!cancelled) {
          setIsAuthenticated(false);
          setUser(GUEST_PROFILE);
        }
      }
    };

    void verify();
    return () => {
      cancelled = true;
    };
  }, [initial.envelope]);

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

  const establishOpaqueSession = useCallback(
    async (account: StoredVaultAccount, rememberMe = true) => {
      const issuedAt = Date.now();
      const expiresAt =
        issuedAt +
        (rememberMe ? SESSION_TTL_REMEMBER_MS : SESSION_TTL_SHORT_MS);
      const signature = await computeSessionSignature({
        vaultId: account.vaultId,
        alias: account.alias,
        provider: account.provider,
        issuedAt,
        expiresAt,
      });

      const envelope: StoredSessionEnvelope = {
        vaultId: account.vaultId,
        alias: account.alias,
        provider: account.provider,
        issuedAt,
        expiresAt,
        signature,
      };

      const serialized = JSON.stringify(envelope);
      try {
        if (rememberMe) {
          window.localStorage.setItem(SESSION_KEY, serialized);
          window.sessionStorage.removeItem(SESSION_KEY);
        } else {
          window.sessionStorage.setItem(SESSION_KEY, serialized);
          window.localStorage.removeItem(SESSION_KEY);
        }
      } catch {
        // Ignore storage quota errors cleanly
      }

      setUser({
        vaultId: account.vaultId,
        alias: account.alias,
        provider: account.provider,
      });
      setIsAuthenticated(true);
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

  const signup = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      try {
        const emailHash = await hashAccountIdentifier(email);
        const accounts = readStoredAccountsV2();

        const alreadyExists = accounts.some((acc) =>
          timingSafeEqualHex(acc.emailHash, emailHash)
        );
        if (alreadyExists) {
          return {
            ok: false,
            error:
              "An account already exists for this email. Sign in with your registered credentials.",
          };
        }

        const { saltHex, hashHex } = await derivePasswordHash(password);
        const newAccount: StoredVaultAccount = {
          vaultId: generateVaultId(),
          alias: generateShortVaultAlias(),
          emailHash,
          provider: "vault",
          saltHex,
          passwordHashHex: hashHex,
          failedAttempts: 0,
          lockedUntil: 0,
          createdAt: Date.now(),
        };

        writeStoredAccountsV2([...accounts, newAccount]);
        await establishOpaqueSession(newAccount, true);
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: "Unable to complete encrypted vault registration.",
        };
      }
    },
    [establishOpaqueSession]
  );

  const authenticateWithRegistered = useCallback(
    async (
      email: string,
      password: string,
      rememberMe = true
    ): Promise<AuthActionResult> => {
      try {
        const emailHash = await hashAccountIdentifier(email);
        const accounts = readStoredAccountsV2();
        const idx = accounts.findIndex((acc) =>
          timingSafeEqualHex(acc.emailHash, emailHash)
        );

        // Strict check: unregistered emails MUST create an account first
        if (idx === -1) {
          return {
            ok: false,
            error:
              "No registered vault account found for this email. Please create an account first.",
          };
        }

        const match = accounts[idx]!;
        if (match.provider === "google" && !match.passwordHashHex) {
          return {
            ok: false,
            error:
              "This account is bound to Google Sign-In. Continue using Google Auth below.",
          };
        }

        if (match.lockedUntil > Date.now()) {
          const secondsLeft = Math.ceil((match.lockedUntil - Date.now()) / 1000);
          return {
            ok: false,
            error: `Too many failed attempts. Try again in ${secondsLeft}s.`,
          };
        }

        if (!match.saltHex || !match.passwordHashHex) {
          return {
            ok: false,
            error: "Vault credentials unavailable for this account.",
          };
        }

        const valid = await verifyPasswordHash(
          password,
          match.saltHex,
          match.passwordHashHex
        );

        if (!valid) {
          const nextAttempts = (match.failedAttempts ?? 0) + 1;
          const nextLockedUntil =
            nextAttempts >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0;
          const updated = [...accounts];
          updated[idx] = {
            ...match,
            failedAttempts:
              nextAttempts >= MAX_FAILED_ATTEMPTS ? 0 : nextAttempts,
            lockedUntil: nextLockedUntil,
          };
          writeStoredAccountsV2(updated);

          if (nextLockedUntil > 0) {
            return {
              ok: false,
              error:
                "Too many invalid password attempts. Vault locked for 30 seconds.",
            };
          }
          return {
            ok: false,
            error: "Invalid credentials. Verify your email and password.",
          };
        }

        // Assign fresh short unrelated alias if legacy or missing, reset failure counters
        const updated = [...accounts];
        const refreshedAccount: StoredVaultAccount = {
          ...match,
          failedAttempts: 0,
          lockedUntil: 0,
        };
        updated[idx] = refreshedAccount;
        writeStoredAccountsV2(updated);

        await establishOpaqueSession(refreshedAccount, rememberMe);
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: "Vault authentication check failed. Try again.",
        };
      }
    },
    [establishOpaqueSession]
  );

  const authenticateWithGoogle = useCallback(
    async (
      credentialJwt: string,
      mode: "login" | "signup",
      rememberMe = true
    ): Promise<AuthActionResult> => {
      const clientId = (
        import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined
      )?.trim();
      if (!clientId) {
        return {
          ok: false,
          error:
            "Google OAuth Client ID is not configured (VITE_GOOGLE_CLIENT_ID).",
        };
      }

      const verified = parseVerifiedGoogleCredential(credentialJwt, clientId);
      if (!verified.ok) {
        return { ok: false, error: verified.error };
      }

      try {
        const emailHash = await hashAccountIdentifier(verified.claims.email);
        const subHash = await hashAccountIdentifier(
          `google:${verified.claims.sub}`
        );
        const accounts = readStoredAccountsV2();
        const existingIdx = accounts.findIndex((acc) =>
          timingSafeEqualHex(acc.emailHash, emailHash)
        );

        if (mode === "signup") {
          if (existingIdx !== -1) {
            return {
              ok: false,
              error:
                "This Google account is already registered. Use Sign In to access your vault.",
            };
          }

          const newAccount: StoredVaultAccount = {
            vaultId: generateVaultId(),
            alias: generateShortVaultAlias(),
            emailHash,
            provider: "google",
            googleSubHash: subHash,
            failedAttempts: 0,
            lockedUntil: 0,
            createdAt: Date.now(),
          };
          writeStoredAccountsV2([...accounts, newAccount]);
          await establishOpaqueSession(newAccount, rememberMe);
          return { ok: true };
        }

        // Strict Login check: must already have an account + matching Google sub hash
        if (existingIdx === -1) {
          return {
            ok: false,
            error:
              "No registered AuraSpend account for this Google identity. Create an account first.",
          };
        }

        const existing = accounts[existingIdx]!;
        if (
          existing.provider !== "google" ||
          !existing.googleSubHash ||
          !timingSafeEqualHex(existing.googleSubHash, subHash)
        ) {
          return {
            ok: false,
            error:
              "Google identity mismatch for this vault record. Verify your sign-in method.",
          };
        }

        await establishOpaqueSession(existing, rememberMe);
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: "Unable to complete Google Vault authentication.",
        };
      }
    },
    [establishOpaqueSession]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setQuickAddOpen(false);
    setUser(GUEST_PROFILE);
    try {
      window.localStorage.removeItem(SESSION_KEY);
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage quota errors cleanly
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
      signup,
      authenticateWithRegistered,
      authenticateWithGoogle,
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
      signup,
      authenticateWithRegistered,
      authenticateWithGoogle,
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
