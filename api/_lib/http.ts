import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

export const SESSION_COOKIE_NAME = "auraspend_session";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const OTP_TTL_MS = 10 * 60 * 1000;
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
export const MAX_OTP_ATTEMPTS = 5;

const LOCAL_DEV_FALLBACK_SECRET =
  createHash("sha256")
    .update(`auraspend-local-dev-${process.cwd()}`)
    .digest("hex");

export class HttpError extends Error {
  status: number;
  code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
  }
}

export function getAuthSecret(): string {
  const configured = process.env.AUTH_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  const isHostedVercel = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
  if (isHostedVercel) {
    throw new HttpError(
      503,
      "AUTH_SESSION_SECRET environment variable must be configured (16+ chars).",
      "missing_server_config"
    );
  }
  return LOCAL_DEV_FALLBACK_SECRET;
}

export function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
  cookies?: string[]
): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (cookies && cookies.length > 0) {
    res.setHeader("Set-Cookie", cookies);
  }
  res.end(JSON.stringify(body));
}

export async function readJsonBody(
  req: IncomingMessage,
  maxBytes = 16 * 1024
): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let total = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new HttpError(413, "Request payload is too large.");
    }
    chunks.push(buf);
  }

  if (chunks.length === 0) {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new HttpError(400, "JSON request body must be an object.");
    }
    return parsed as Record<string, unknown>;
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(400, "Invalid JSON payload.");
  }
}

export function parseCookies(req: IncomingMessage): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};

  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const eqIndex = part.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const rawVal = part.slice(eqIndex + 1).trim();
    try {
      out[key] = decodeURIComponent(rawVal);
    } catch {
      out[key] = rawVal;
    }
  }
  return out;
}

export function isSecureRequest(req: IncomingMessage): boolean {
  const proto = String(req.headers["x-forwarded-proto"] ?? "").toLowerCase();
  if (proto === "https") return true;
  if (process.env.VERCEL === "1") return true;
  return Boolean((req.socket as { encrypted?: boolean }).encrypted);
}

export function buildSessionCookie(
  token: string,
  maxAgeSeconds: number,
  secure: boolean
): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
  ];
  if (secure) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export function assertSameOrigin(req: IncomingMessage): void {
  const origin = req.headers.origin;
  if (!origin) return;

  const host = String(
    req.headers["x-forwarded-host"] ?? req.headers.host ?? ""
  ).trim();
  if (!host) return;

  try {
    const originHost = new URL(origin).host;
    if (originHost !== host) {
      throw new HttpError(403, "Cross-origin mutation rejected.");
    }
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(403, "Invalid request origin.");
  }
}

export function getRouteLeaf(req: IncomingMessage): string {
  const parsed = new URL(req.url ?? "/", "http://localhost");
  const segments = parsed.pathname.split("/").filter(Boolean);
  return segments[segments.length - 1] ?? "";
}

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function generateSessionToken(): string {
  return randomBytes(32).toString("hex");
}

export function generateNumericOtp(): string {
  return String(randomInt(100000, 1000000));
}

export function hashOtpCode(email: string, otpCode: string): string {
  const secret = getAuthSecret();
  return createHmac("sha256", secret)
    .update(`${email.trim().toLowerCase()}:${otpCode.trim()}`)
    .digest("hex");
}

export function timingSafeHexEqual(aHex: string, bHex: string): boolean {
  if (aHex.length !== bHex.length) return false;
  const aBuf = Buffer.from(aHex, "hex");
  const bBuf = Buffer.from(bHex, "hex");
  if (aBuf.length !== bBuf.length) return false;
  return timingSafeEqual(aBuf, bBuf);
}

export async function scryptHashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = await new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyScryptPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  if (!salt || !hashHex) return false;

  const derived = await new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  const storedBuf = Buffer.from(hashHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return timingSafeEqual(derived, storedBuf);
}

export function handleRouteError(res: ServerResponse, err: unknown): void {
  if (err instanceof HttpError) {
    sendJson(res, err.status, {
      error: err.message,
      ...(err.code ? { code: err.code } : {}),
    });
    return;
  }
  const message =
    err instanceof Error ? err.message : "Unexpected server error.";
  sendJson(res, 500, { error: message });
}
