import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from "firebase/firestore";
import { z } from "zod";
import {
  firebaseAuth,
  firestoreDb,
  googleAuthProvider,
  isFirebaseConfigured,
} from "../lib/firebase";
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

const INITIAL_EXPENSES_SEED: Array<Omit<ExpenseEntry, "id">> = [
  {
    title: "Residence Retainer",
    merchant: "Oberoi Residency",
    category: "Housing & Retainers",
    amount: 24500,
    dateLabel: "Today, 09:30",
  },
  {
    title: "Tasting Dinner",
    merchant: "Indian Accent",
    category: "Private Dining & Travel",
    amount: 6450,
    dateLabel: "Yesterday",
  },
  {
    title: "Production Hosting",
    merchant: "Firebase + Google Auth",
    category: "Cloud & Subscriptions",
    amount: 2450,
    dateLabel: "3 days ago",
  },
  {
    title: "Chauffeur Transfer",
    merchant: "Blacklane Private",
    category: "Lifestyle & Concierge",
    amount: 2180,
    dateLabel: "5 days ago",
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
    "Housing & Retainers": z.number().min(1000).max(500000),
    "Private Dining & Travel": z.number().min(1000).max(500000),
    "Cloud & Subscriptions": z.number().min(1000).max(500000),
    "Lifestyle & Concierge": z.number().min(1000).max(500000),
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
    // Ignore storage errors cleanly
  }
}

function normalizeExpense(
  id: string,
  data: Record<string, unknown>
): ExpenseEntry {
  const category = String(data.category ?? "");
  return {
    id,
    title: String(data.title ?? "Entry"),
    merchant: String(data.merchant ?? "Private Merchant"),
    category: EXPENSE_CATEGORIES.includes(category as ExpenseCategory)
      ? (category as ExpenseCategory)
      : "Private Dining & Travel",
    amount: Math.max(1, Math.round(Number(data.amount) || 0)),
    dateLabel: String(data.dateLabel ?? "Recorded"),
  };
}

function mapFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code ?? "")
      : "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Invalid email or password.";
    case "auth/email-already-in-use":
      return "An account already exists for this email. Please Login or Continue with Google.";
    case "auth/weak-password":
      return "Password is too weak. Use at least 8 characters with uppercase, lowercase, and a number.";
    case "auth/popup-closed-by-user":
      return "Google sign-in window was closed before completing authentication.";
    case "auth/popup-blocked":
      return "Popup was blocked by the browser. Allow popups for localhost and try again.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized in Firebase Auth settings.";
    case "auth/operation-not-allowed":
      return "Enable Email/Password and Google Sign-In in Firebase Authentication.";
    case "auth/too-many-requests":
      return "Too many login attempts. Wait briefly before trying again.";
    default:
      return err instanceof Error
        ? err.message
        : "Authentication failed. Please try again.";
  }
}

/**
 * Serverless Firebase Auth (Google Sign-In + Email/Password) + Cloud Firestore Ledger Provider.
 * - Never stores raw email, Gmail, or name in DOM state (derives opaque 4-char alias from Firebase UID).
 * - Persists user-scoped expenses and preferences strictly under /users/{uid}/ in Cloud Firestore.
 */
export function AppSessionProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(() =>
    Boolean(isFirebaseConfigured && firebaseAuth)
  );
  const [user, setUser] = useState<UserProfile>(GUEST_PROFILE);
  const [colorMode, setColorMode] = useState<"light" | "dark">(() =>
    readStoredTheme()
  );
  const [expenses, setExpenses] = useState<ExpenseEntry[]>([]);
  const [preferences, setPreferences] = useState<DashboardPreferences>(
    DEFAULT_DASHBOARD_PREFERENCES
  );
  const [isQuickAddOpen, setQuickAddOpen] = useState(false);
  const suppressAuthSyncRef = useRef(false);
  const themeMountedRef = useRef(false);

  const toggleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    clearLegacyLocalStorage();
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    if (themeMountedRef.current) {
      root.classList.add("theme-switching");
      root.setAttribute("data-theme", colorMode);
      void root.offsetHeight;
      if (toggleTimerRef.current !== null) {
        window.clearTimeout(toggleTimerRef.current);
      }
      toggleTimerRef.current = window.setTimeout(() => {
        root.classList.remove("theme-switching");
        toggleTimerRef.current = null;
      }, 120);
    } else {
      themeMountedRef.current = true;
      root.setAttribute("data-theme", colorMode);
    }

    try {
      window.localStorage.setItem(THEME_KEY, colorMode);
    } catch {
      // Ignore storage errors cleanly
    }

    return () => {
      if (toggleTimerRef.current !== null) {
        window.clearTimeout(toggleTimerRef.current);
        toggleTimerRef.current = null;
      }
      root.classList.remove("theme-switching");
    };
  }, [colorMode]);

  const hydrateUserWorkspace = useCallback(async (uid: string) => {
    const alias = await deriveConfidentialAlias(uid).catch(() =>
      fallbackAliasFromUid(uid)
    );
    setUser({ vaultId: uid, alias });
    setIsAuthenticated(true);

    if (!firestoreDb) {
      setExpenses(
        INITIAL_EXPENSES_SEED.map((item, idx) => ({
          id: `local-${idx + 1}`,
          ...item,
        }))
      );
      setPreferences(DEFAULT_DASHBOARD_PREFERENCES);
      return;
    }

    try {
      const prefsRef = doc(firestoreDb, "users", uid, "meta", "preferences");
      const expensesCol = collection(firestoreDb, "users", uid, "expenses");
      const prefSnap = await getDoc(prefsRef);

      if (!prefSnap.exists()) {
        await setDoc(prefsRef, {
          ...DEFAULT_DASHBOARD_PREFERENCES,
          updatedAt: Date.now(),
        });
        const existingSnap = await getDocs(expensesCol);
        if (existingSnap.empty) {
          const baseTime = Date.now();
          for (let i = 0; i < INITIAL_EXPENSES_SEED.length; i += 1) {
            const seed = INITIAL_EXPENSES_SEED[i]!;
            await addDoc(expensesCol, {
              ...seed,
              createdAt: baseTime - i * 1000,
            });
          }
        }
        setPreferences(DEFAULT_DASHBOARD_PREFERENCES);
      } else {
        const parsedPref = storedPreferencesSchema.safeParse(prefSnap.data());
        setPreferences(
          parsedPref.success ? parsedPref.data : DEFAULT_DASHBOARD_PREFERENCES
        );
      }

      const expQuery = query(expensesCol, orderBy("createdAt", "desc"));
      const expSnap = await getDocs(expQuery);
      setExpenses(
        expSnap.docs.map((d) =>
          normalizeExpense(d.id, d.data() as Record<string, unknown>)
        )
      );
    } catch {
      setExpenses(
        INITIAL_EXPENSES_SEED.map((item, idx) => ({
          id: `seed-${idx + 1}`,
          ...item,
        }))
      );
      setPreferences(DEFAULT_DASHBOARD_PREFERENCES);
    }
  }, []);

  useEffect(() => {
    if (!firebaseAuth) {
      return;
    }
    let active = true;

    const unsubscribe = onAuthStateChanged(firebaseAuth, (fbUser) => {
      if (!active || suppressAuthSyncRef.current) return;
      if (fbUser) {
        void hydrateUserWorkspace(fbUser.uid).finally(() => {
          if (active) setIsAuthLoading(false);
        });
      } else {
        setIsAuthenticated(false);
        setUser(GUEST_PROFILE);
        setExpenses([]);
        setQuickAddOpen(false);
        setIsAuthLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [hydrateUserWorkspace]);

  const toggleColorMode = useCallback(() => {
    setColorMode((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const persistPreferencesToFirestore = useCallback(
    (nextPrefs: DashboardPreferences) => {
      if (!firestoreDb || !isAuthenticated || user.vaultId === "vlt_guest") {
        return;
      }
      const prefsRef = doc(
        firestoreDb,
        "users",
        user.vaultId,
        "meta",
        "preferences"
      );
      void setDoc(prefsRef, {
        ...nextPrefs,
        updatedAt: Date.now(),
      }).catch(() => undefined);
    },
    [isAuthenticated, user.vaultId]
  );

  const updatePreferences = useCallback(
    (patch: Partial<DashboardPreferences>) => {
      setPreferences((prev) => {
        const next = { ...prev, ...patch };
        persistPreferencesToFirestore(next);
        return next;
      });
    },
    [persistPreferencesToFirestore]
  );

  const updateCategoryCap = useCallback(
    (category: ExpenseCategory, cap: number) => {
      setPreferences((prev) => {
        const next: DashboardPreferences = {
          ...prev,
          categoryCaps: {
            ...prev.categoryCaps,
            [category]: Math.max(1000, Math.min(500000, Math.round(cap))),
          },
        };
        persistPreferencesToFirestore(next);
        return next;
      });
    },
    [persistPreferencesToFirestore]
  );

  const resetPreferences = useCallback(() => {
    const next: DashboardPreferences = {
      ...DEFAULT_DASHBOARD_PREFERENCES,
      categoryCaps: { ...DEFAULT_CATEGORY_CAPS },
    };
    setPreferences(next);
    persistPreferencesToFirestore(next);
  }, [persistPreferencesToFirestore]);

  const signup = useCallback(
    async (
      email: string,
      password: string,
      fullName = "Private Ledger"
    ): Promise<SignupActionResult> => {
      if (!isFirebaseConfigured || !firebaseAuth) {
        return {
          ok: false,
          error: "Firebase Web configuration is missing in .env.local.",
        };
      }

      suppressAuthSyncRef.current = true;
      try {
        const credential = await createUserWithEmailAndPassword(
          firebaseAuth,
          email.trim().toLowerCase(),
          password
        );
        if (fullName.trim()) {
          await updateProfile(credential.user, {
            displayName: fullName.trim(),
          }).catch(() => undefined);
        }
        // Force explicit Login after account creation as requested
        await signOut(firebaseAuth);
        setIsAuthenticated(false);
        setUser(GUEST_PROFILE);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: mapFirebaseAuthError(err) };
      } finally {
        suppressAuthSyncRef.current = false;
      }
    },
    []
  );

  const loginWithPassword = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!isFirebaseConfigured || !firebaseAuth) {
        return {
          ok: false,
          error: "Firebase Web configuration is missing in .env.local.",
        };
      }

      try {
        const credential = await signInWithEmailAndPassword(
          firebaseAuth,
          email.trim().toLowerCase(),
          password
        );
        await hydrateUserWorkspace(credential.user.uid);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: mapFirebaseAuthError(err) };
      }
    },
    [hydrateUserWorkspace]
  );

  const loginWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    if (!isFirebaseConfigured || !firebaseAuth || !googleAuthProvider) {
      return {
        ok: false,
        error: "Firebase Google Auth configuration is missing in .env.local.",
      };
    }

    try {
      const credential = await signInWithPopup(firebaseAuth, googleAuthProvider);
      await hydrateUserWorkspace(credential.user.uid);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: mapFirebaseAuthError(err) };
    }
  }, [hydrateUserWorkspace]);

  const logout = useCallback(async () => {
    setIsAuthenticated(false);
    setQuickAddOpen(false);
    setUser(GUEST_PROFILE);
    setExpenses([]);
    if (firebaseAuth) {
      await signOut(firebaseAuth);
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
      const uniqueSuffix =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID().slice(0, 8)
          : Math.random().toString(36).slice(2, 10);
      const tempId = `exp-${Date.now()}-${uniqueSuffix}`;
      const cleanTitle = entry.title.trim().slice(0, 80);
      const cleanMerchant = entry.merchant.trim().slice(0, 60) || "Private Card";
      const safeTitle = cleanTitle.length >= 2 ? cleanTitle : "Expense Entry";
      const safeMerchant =
        cleanMerchant.length >= 2 ? cleanMerchant : "Private Card";
      const safeAmount = Math.max(
        1,
        Math.min(10_000_000, Math.round(Number(entry.amount) || 1))
      );

      const newEntry: ExpenseEntry = {
        ...entry,
        title: safeTitle,
        merchant: safeMerchant,
        amount: safeAmount,
        id: tempId,
        dateLabel: "Just now",
      };
      setExpenses((prev) => [newEntry, ...prev]);

      if (firestoreDb && isAuthenticated && user.vaultId !== "vlt_guest") {
        const expensesCol = collection(
          firestoreDb,
          "users",
          user.vaultId,
          "expenses"
        );
        void addDoc(expensesCol, {
          title: newEntry.title,
          merchant: newEntry.merchant,
          category: newEntry.category,
          amount: newEntry.amount,
          dateLabel: newEntry.dateLabel,
          createdAt: Date.now(),
        })
          .then((docRef) => {
            setExpenses((prev) =>
              prev.map((item) =>
                item.id === tempId ? { ...item, id: docRef.id } : item
              )
            );
          })
          .catch(() => undefined);
      }
    },
    [isAuthenticated, user.vaultId]
  );

  const removeExpense = useCallback(
    (id: string) => {
      setExpenses((prev) => prev.filter((item) => item.id !== id));
      if (
        firestoreDb &&
        isAuthenticated &&
        user.vaultId !== "vlt_guest" &&
        !id.startsWith("exp-") &&
        !id.startsWith("local-") &&
        !id.startsWith("seed-")
      ) {
        void deleteDoc(
          doc(firestoreDb, "users", user.vaultId, "expenses", id)
        ).catch(() => undefined);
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
      loginWithPassword,
      loginWithGoogle,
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
      loginWithPassword,
      loginWithGoogle,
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
