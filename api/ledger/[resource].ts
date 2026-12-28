import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod";
import {
  assertSameOrigin,
  getRouteLeaf,
  handleRouteError,
  HttpError,
  parseCookies,
  readJsonBody,
  sendJson,
  SESSION_COOKIE_NAME,
  sha256Hex,
} from "../_lib/http.ts";
import {
  deleteUserExpense,
  findSessionUser,
  getUserPreferencesJson,
  insertUserExpense,
  listUserExpenses,
  upsertUserPreferencesJson,
} from "../_lib/store.ts";

const CATEGORY_VALUES = [
  "Housing & Retainers",
  "Cloud & Subscriptions",
  "Private Dining & Travel",
  "Lifestyle & Concierge",
] as const;

const createExpenseSchema = z.object({
  title: z.string().trim().min(2).max(80),
  merchant: z.string().trim().min(2).max(60),
  category: z.enum(CATEGORY_VALUES),
  amount: z.number().finite().positive().max(10_000_000),
  dateLabel: z.string().trim().min(1).max(32).optional(),
});

const preferencesSchema = z.object({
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

type LedgerPreferences = z.infer<typeof preferencesSchema>;

const DEFAULT_PREFERENCES: LedgerPreferences = {
  currency: "INR" as const,
  monthlyBudget: 76000,
  categoryCaps: {
    "Housing & Retainers": 32000,
    "Private Dining & Travel": 18000,
    "Cloud & Subscriptions": 12000,
    "Lifestyle & Concierge": 14000,
  },
  alertThresholdPct: 80,
  defaultSection: "overview" as const,
  density: "comfortable" as const,
  showForecastCards: true,
  showVelocityChart: true,
  showCategoryPanel: true,
  showLiveSimulator: true,
};

const INITIAL_EXPENSES_SEED = [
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
    merchant: "Vercel + Brevo API",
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

async function requireSessionUserId(req: IncomingMessage): Promise<string> {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) {
    throw new HttpError(401, "Authentication required.");
  }
  const session = await findSessionUser(sha256Hex(rawToken));
  if (!session) {
    throw new HttpError(401, "Session expired or invalid.");
  }
  return session.userId;
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  try {
    const resource = getRouteLeaf(req);
    const method = (req.method ?? "GET").toUpperCase();

    if (method !== "GET" && method !== "HEAD") {
      assertSameOrigin(req);
    }

    const userId = await requireSessionUserId(req);

    if (resource === "state" && method === "GET") {
      const existingPrefRaw = await getUserPreferencesJson(userId);
      let preferences: LedgerPreferences = DEFAULT_PREFERENCES;

      if (!existingPrefRaw) {
        // Seed starter expenses and default preferences once on first session load
        await upsertUserPreferencesJson(
          userId,
          JSON.stringify(DEFAULT_PREFERENCES)
        );
        const currentExpenses = await listUserExpenses(userId);
        if (currentExpenses.length === 0) {
          for (const seed of INITIAL_EXPENSES_SEED) {
            await insertUserExpense(userId, seed);
          }
        }
      } else {
        try {
          const parsedPref = preferencesSchema.safeParse(
            JSON.parse(existingPrefRaw)
          );
          if (parsedPref.success) {
            preferences = parsedPref.data;
          }
        } catch {
          preferences = DEFAULT_PREFERENCES;
        }
      }

      const expenses = await listUserExpenses(userId);
      sendJson(res, 200, { expenses, preferences });
      return;
    }

    if (resource === "expenses" && method === "POST") {
      const body = await readJsonBody(req);
      const parsed = createExpenseSchema.safeParse(body);
      if (!parsed.success) {
        throw new HttpError(
          400,
          parsed.error.issues[0]?.message ?? "Invalid expense entry."
        );
      }

      const expense = await insertUserExpense(userId, {
        title: parsed.data.title,
        merchant: parsed.data.merchant,
        category: parsed.data.category,
        amount: Math.round(parsed.data.amount),
        dateLabel: parsed.data.dateLabel || "Just now",
      });

      sendJson(res, 201, { expense });
      return;
    }

    if (resource === "expenses" && method === "DELETE") {
      const url = new URL(req.url ?? "/", "http://localhost");
      const id = url.searchParams.get("id")?.trim();
      if (!id || id.length > 100) {
        throw new HttpError(400, "Expense id is required.");
      }

      await deleteUserExpense(userId, id);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (resource === "preferences" && method === "PUT") {
      const body = await readJsonBody(req);
      const parsed = preferencesSchema.safeParse(body);
      if (!parsed.success) {
        throw new HttpError(
          400,
          parsed.error.issues[0]?.message ?? "Invalid dashboard preferences."
        );
      }

      await upsertUserPreferencesJson(userId, JSON.stringify(parsed.data));
      sendJson(res, 200, { preferences: parsed.data });
      return;
    }

    throw new HttpError(404, "Unknown ledger resource.");
  } catch (err) {
    handleRouteError(res, err);
  }
}
