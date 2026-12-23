/**
 * Client-side Web Crypto utilities for AuraSpend.
 * - Never stores plaintext email addresses or plaintext passwords in storage.
 * - Generates short opaque vault aliases unrelated to user identity.
 */

const DOMAIN_PEPPER = "auraspend::private-ledger::v2::";
const ALIAS_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const PBKDF2_ITERATIONS = 120_000;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.length % 2 === 0 ? hex : `0${hex}`;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16) || 0;
  }
  return out;
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Generates a short 5-character opaque vault handle (e.g., "KR-48")
 * completely unrelated to the user's email or legal name.
 */
export function generateShortVaultAlias(): string {
  const random = new Uint8Array(4);
  crypto.getRandomValues(random);
  const c1 = ALIAS_LETTERS[random[0]! % ALIAS_LETTERS.length] ?? "V";
  const c2 = ALIAS_LETTERS[random[1]! % ALIAS_LETTERS.length] ?? "X";
  const num = (((random[2]! << 8) | random[3]!) % 90) + 10;
  return `${c1}${c2}-${num}`;
}

export function generateVaultId(): string {
  const random = new Uint8Array(12);
  crypto.getRandomValues(random);
  return `vlt_${bytesToHex(random)}`;
}

/**
 * Produces a one-way SHA-256 hex digest of an account identifier (email / Google sub)
 * so raw Gmail addresses are never written to localStorage or exposed in state.
 */
export async function hashAccountIdentifier(
  rawIdentifier: string
): Promise<string> {
  const normalized = `${DOMAIN_PEPPER}${rawIdentifier.trim().toLowerCase()}`;
  const encoded = new TextEncoder().encode(normalized);
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return bytesToHex(new Uint8Array(digest));
}

/**
 * Derives a salted PBKDF2-SHA256 hash for password verification.
 */
export async function derivePasswordHash(
  password: string,
  existingSaltHex?: string
): Promise<{ saltHex: string; hashHex: string }> {
  const salt = existingSaltHex
    ? hexToBytes(existingSaltHex)
    : crypto.getRandomValues(new Uint8Array(16));

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const saltBuffer = salt.buffer.slice(
    salt.byteOffset,
    salt.byteOffset + salt.byteLength
  ) as ArrayBuffer;

  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );

  return {
    saltHex: bytesToHex(salt),
    hashHex: bytesToHex(new Uint8Array(bits)),
  };
}

export async function verifyPasswordHash(
  password: string,
  saltHex: string,
  expectedHashHex: string
): Promise<boolean> {
  const derived = await derivePasswordHash(password, saltHex);
  return timingSafeEqualHex(derived.hashHex, expectedHashHex);
}

/**
 * Computes a deterministic session integrity digest over opaque session metadata.
 */
export async function computeSessionSignature(payload: {
  vaultId: string;
  alias: string;
  provider: "vault" | "google";
  issuedAt: number;
  expiresAt: number;
}): Promise<string> {
  const canonical = `${DOMAIN_PEPPER}${payload.vaultId}|${payload.alias}|${payload.provider}|${payload.issuedAt}|${payload.expiresAt}`;
  const encoded = new TextEncoder().encode(canonical);
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return bytesToHex(new Uint8Array(digest));
}

export interface VerifiedGoogleClaims {
  sub: string;
  email: string;
}

/**
 * Decodes and strictly checks structural/expiry/audience/issuer claims of a Google ID JWT.
 * Note: Full RS256 cryptographic signature verification against Google JWKS requires a backend service.
 */
export function parseVerifiedGoogleCredential(
  jwtToken: string,
  expectedClientId: string
): { ok: true; claims: VerifiedGoogleClaims } | { ok: false; error: string } {
  const parts = jwtToken.split(".");
  if (parts.length !== 3 || !parts[1]) {
    return { ok: false, error: "Invalid Google credential format." };
  }

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const json = atob(padded);
    const parsed = JSON.parse(json) as Record<string, unknown>;

    const aud = parsed.aud;
    const iss = parsed.iss;
    const exp = parsed.exp;
    const sub = parsed.sub;
    const email = parsed.email;
    const emailVerified = parsed.email_verified;

    if (aud !== expectedClientId) {
      return { ok: false, error: "Google token audience mismatch." };
    }
    if (
      iss !== "https://accounts.google.com" &&
      iss !== "accounts.google.com"
    ) {
      return { ok: false, error: "Untrusted Google token issuer." };
    }
    if (typeof exp !== "number" || exp <= Math.floor(Date.now() / 1000)) {
      return { ok: false, error: "Google sign-in token has expired." };
    }
    if (emailVerified !== true) {
      return { ok: false, error: "Google account email is not verified." };
    }
    if (typeof sub !== "string" || typeof email !== "string" || !email) {
      return { ok: false, error: "Incomplete Google identity claims." };
    }

    return { ok: true, claims: { sub, email } };
  } catch {
    return { ok: false, error: "Unable to read Google sign-in token." };
  }
}
