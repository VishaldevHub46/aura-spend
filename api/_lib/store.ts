import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { HttpError } from "./http.ts";

export interface StoredUser {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  emailVerified: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface StoredOtpChallenge {
  email: string;
  otpHash: string;
  expiresAt: number;
  cooldownUntil: number;
  attempts: number;
}

export interface StoredExpense {
  id: string;
  title: string;
  merchant: string;
  category: string;
  amount: number;
  dateLabel: string;
}

export interface SqlRunner {
  query<T extends Record<string, unknown>>(
    pgSql: string,
    params?: unknown[]
  ): Promise<T[]>;
  execute(pgSql: string, params?: unknown[]): Promise<void>;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS vault_users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    email_verified INTEGER NOT NULL DEFAULT 0,
    created_at BIGINT NOT NULL,
    updated_at BIGINT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS vault_otp_challenges (
    email TEXT PRIMARY KEY,
    otp_hash TEXT NOT NULL,
    expires_at BIGINT NOT NULL,
    cooldown_until BIGINT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at BIGINT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS vault_sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES vault_users(id) ON DELETE CASCADE,
    expires_at BIGINT NOT NULL,
    created_at BIGINT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_vault_sessions_user ON vault_sessions (user_id, expires_at)`,
  `CREATE TABLE IF NOT EXISTS vault_expenses (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES vault_users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    merchant TEXT NOT NULL,
    category TEXT NOT NULL,
    amount INTEGER NOT NULL CHECK (amount > 0),
    date_label TEXT NOT NULL,
    created_at BIGINT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_vault_expenses_user ON vault_expenses (user_id, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS vault_preferences (
    user_id TEXT PRIMARY KEY REFERENCES vault_users(id) ON DELETE CASCADE,
    preferences_json TEXT NOT NULL,
    updated_at BIGINT NOT NULL
  )`,
];

function toSqliteQuery(
  pgSql: string,
  params: unknown[] = []
): { sql: string; values: Array<string | number | bigint | null> } {
  const values: Array<string | number | bigint | null> = [];
  const sql = pgSql.replace(/\$(\d+)/g, (_match, idxStr: string) => {
    const raw = params[Number(idxStr) - 1];
    if (raw === undefined || raw === null) values.push(null);
    else if (typeof raw === "boolean") values.push(raw ? 1 : 0);
    else if (typeof raw === "number" || typeof raw === "bigint") values.push(raw);
    else values.push(String(raw));
    return "?";
  });
  return { sql, values };
}

let cachedRunner: Promise<SqlRunner> | null = null;
let cachedRunnerKey = "";

async function createRunner(databaseUrl?: string): Promise<SqlRunner> {
  if (databaseUrl) {
    const sql = neon(databaseUrl);
    for (const ddl of SCHEMA_STATEMENTS) {
      await sql.query(ddl);
    }
    return {
      async query<T extends Record<string, unknown>>(
        pgSql: string,
        params: unknown[] = []
      ): Promise<T[]> {
        const rows = await sql.query(pgSql, params);
        return rows as T[];
      },
      async execute(pgSql: string, params: unknown[] = []): Promise<void> {
        await sql.query(pgSql, params);
      },
    };
  }

  const isHostedVercel = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
  if (isHostedVercel) {
    throw new HttpError(
      503,
      "DATABASE_URL is missing. Configure a Neon/PostgreSQL DATABASE_URL in Vercel Environment Variables.",
      "database_not_configured"
    );
  }

  const { DatabaseSync } = await import("node:sqlite");
  const dataDir = path.join(process.cwd(), ".data");
  mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, "auraspend.sqlite");
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA foreign_keys = ON;");
  for (const ddl of SCHEMA_STATEMENTS) {
    db.exec(ddl);
  }

  return {
    async query<T extends Record<string, unknown>>(
      pgSql: string,
      params: unknown[] = []
    ): Promise<T[]> {
      const { sql, values } = toSqliteQuery(pgSql, params);
      const stmt = db.prepare(sql);
      return stmt.all(...values) as T[];
    },
    async execute(pgSql: string, params: unknown[] = []): Promise<void> {
      const { sql, values } = toSqliteQuery(pgSql, params);
      const stmt = db.prepare(sql);
      stmt.run(...values);
    },
  };
}

export async function getDb(): Promise<SqlRunner> {
  const databaseUrl = process.env.DATABASE_URL?.trim() || "";
  if (!cachedRunner || cachedRunnerKey !== databaseUrl) {
    cachedRunnerKey = databaseUrl;
    cachedRunner = createRunner(databaseUrl || undefined).catch((err) => {
      cachedRunner = null;
      throw err;
    });
  }
  return cachedRunner;
}

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    email: string;
    full_name: string;
    password_hash: string;
    email_verified: number | boolean;
    created_at: number | string;
    updated_at: number | string;
  }>(
    `SELECT id, email, full_name, password_hash, email_verified, created_at, updated_at
     FROM vault_users
     WHERE email = $1
     LIMIT 1`,
    [email.trim().toLowerCase()]
  );
  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    passwordHash: row.password_hash,
    emailVerified: Boolean(Number(row.email_verified)),
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at),
  };
}

export async function upsertPendingUser(params: {
  email: string;
  fullName: string;
  passwordHash: string;
}): Promise<StoredUser> {
  const db = await getDb();
  const cleanEmail = params.email.trim().toLowerCase();
  const now = Date.now();
  const existing = await findUserByEmail(cleanEmail);

  if (existing && existing.emailVerified) {
    throw new HttpError(
      409,
      "An account already exists for this email. Please Login.",
      "account_exists"
    );
  }

  const userId = existing?.id ?? randomUUID();
  await db.execute(
    `INSERT INTO vault_users (id, email, full_name, password_hash, email_verified, created_at, updated_at)
     VALUES ($1, $2, $3, $4, 0, $5, $6)
     ON CONFLICT (email) DO UPDATE SET
       full_name = EXCLUDED.full_name,
       password_hash = EXCLUDED.password_hash,
       updated_at = EXCLUDED.updated_at`,
    [userId, cleanEmail, params.fullName.trim(), params.passwordHash, now, now]
  );

  return {
    id: userId,
    email: cleanEmail,
    fullName: params.fullName.trim(),
    passwordHash: params.passwordHash,
    emailVerified: false,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

export async function markUserVerified(email: string): Promise<void> {
  const db = await getDb();
  const now = Date.now();
  await db.execute(
    `UPDATE vault_users SET email_verified = 1, updated_at = $1 WHERE email = $2`,
    [now, email.trim().toLowerCase()]
  );
}

export async function getOtpChallenge(
  email: string
): Promise<StoredOtpChallenge | null> {
  const db = await getDb();
  const rows = await db.query<{
    email: string;
    otp_hash: string;
    expires_at: number | string;
    cooldown_until: number | string;
    attempts: number | string;
  }>(
    `SELECT email, otp_hash, expires_at, cooldown_until, attempts
     FROM vault_otp_challenges
     WHERE email = $1
     LIMIT 1`,
    [email.trim().toLowerCase()]
  );
  const row = rows[0];
  if (!row) return null;
  return {
    email: row.email,
    otpHash: row.otp_hash,
    expiresAt: Number(row.expires_at),
    cooldownUntil: Number(row.cooldown_until),
    attempts: Number(row.attempts),
  };
}

export async function saveOtpChallenge(params: {
  email: string;
  otpHash: string;
  expiresAt: number;
  cooldownUntil: number;
}): Promise<void> {
  const db = await getDb();
  const cleanEmail = params.email.trim().toLowerCase();
  const now = Date.now();
  await db.execute(
    `INSERT INTO vault_otp_challenges (email, otp_hash, expires_at, cooldown_until, attempts, created_at)
     VALUES ($1, $2, $3, $4, 0, $5)
     ON CONFLICT (email) DO UPDATE SET
       otp_hash = EXCLUDED.otp_hash,
       expires_at = EXCLUDED.expires_at,
       cooldown_until = EXCLUDED.cooldown_until,
       attempts = 0,
       created_at = EXCLUDED.created_at`,
    [cleanEmail, params.otpHash, params.expiresAt, params.cooldownUntil, now]
  );
}

export async function incrementOtpAttempts(email: string): Promise<void> {
  const db = await getDb();
  await db.execute(
    `UPDATE vault_otp_challenges SET attempts = attempts + 1 WHERE email = $1`,
    [email.trim().toLowerCase()]
  );
}

export async function deleteOtpChallenge(email: string): Promise<void> {
  const db = await getDb();
  await db.execute(`DELETE FROM vault_otp_challenges WHERE email = $1`, [
    email.trim().toLowerCase(),
  ]);
}

export async function createSession(params: {
  tokenHash: string;
  userId: string;
  expiresAt: number;
}): Promise<void> {
  const db = await getDb();
  const now = Date.now();
  await db.execute(`DELETE FROM vault_sessions WHERE expires_at <= $1`, [now]);
  await db.execute(
    `INSERT INTO vault_sessions (token_hash, user_id, expires_at, created_at)
     VALUES ($1, $2, $3, $4)`,
    [params.tokenHash, params.userId, params.expiresAt, now]
  );
}

export async function findSessionUser(
  tokenHash: string
): Promise<{ userId: string } | null> {
  const db = await getDb();
  const now = Date.now();
  const rows = await db.query<{ user_id: string; email_verified: number | boolean }>(
    `SELECT s.user_id, u.email_verified
     FROM vault_sessions s
     INNER JOIN vault_users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > $2
     LIMIT 1`,
    [tokenHash, now]
  );
  const row = rows[0];
  if (!row || !Number(row.email_verified)) return null;
  return { userId: row.user_id };
}

export async function deleteSession(tokenHash: string): Promise<void> {
  const db = await getDb();
  await db.execute(`DELETE FROM vault_sessions WHERE token_hash = $1`, [
    tokenHash,
  ]);
}

export async function listUserExpenses(userId: string): Promise<StoredExpense[]> {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    title: string;
    merchant: string;
    category: string;
    amount: number | string;
    date_label: string;
  }>(
    `SELECT id, title, merchant, category, amount, date_label
     FROM vault_expenses
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    merchant: r.merchant,
    category: r.category,
    amount: Number(r.amount),
    dateLabel: r.date_label,
  }));
}

export async function insertUserExpense(
  userId: string,
  expense: Omit<StoredExpense, "id">
): Promise<StoredExpense> {
  const db = await getDb();
  const id = randomUUID();
  const now = Date.now();
  await db.execute(
    `INSERT INTO vault_expenses (id, user_id, title, merchant, category, amount, date_label, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      id,
      userId,
      expense.title,
      expense.merchant,
      expense.category,
      Math.round(expense.amount),
      expense.dateLabel,
      now,
    ]
  );
  return { id, ...expense, amount: Math.round(expense.amount) };
}

export async function deleteUserExpense(
  userId: string,
  expenseId: string
): Promise<void> {
  const db = await getDb();
  await db.execute(
    `DELETE FROM vault_expenses WHERE id = $1 AND user_id = $2`,
    [expenseId, userId]
  );
}

export async function getUserPreferencesJson(
  userId: string
): Promise<string | null> {
  const db = await getDb();
  const rows = await db.query<{ preferences_json: string }>(
    `SELECT preferences_json FROM vault_preferences WHERE user_id = $1 LIMIT 1`,
    [userId]
  );
  return rows[0]?.preferences_json ?? null;
}

export async function upsertUserPreferencesJson(
  userId: string,
  preferencesJson: string
): Promise<void> {
  const db = await getDb();
  const now = Date.now();
  await db.execute(
    `INSERT INTO vault_preferences (user_id, preferences_json, updated_at)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id) DO UPDATE SET
       preferences_json = EXCLUDED.preferences_json,
       updated_at = EXCLUDED.updated_at`,
    [userId, preferencesJson, now]
  );
}
