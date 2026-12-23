/**
 * Self-contained Web Crypto utilities for AuraSpend Vault Authentication.
 * - Never writes plaintext email addresses or plaintext passwords to browser storage.
 * - Generates ultra-short opaque 4-character vault handles unrelated to user identity.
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
 * Generates a short confidential 4-char alias (e.g. "K-48") unrelated to user details.
 */
export function generateShortVaultAlias(): string {
  const random = new Uint8Array(3);
  crypto.getRandomValues(random);
  const c1 = ALIAS_LETTERS[random[0]! % ALIAS_LETTERS.length] ?? "V";
  const num = (((random[1]! << 8) | random[2]!) % 90) + 10;
  return `${c1}-${num}`;
}

export function generateVaultId(): string {
  const random = new Uint8Array(12);
  crypto.getRandomValues(random);
  return `vlt_${bytesToHex(random)}`;
}

/**
 * Produces a one-way SHA-256 hex digest of an email address so plaintext emails
 * are never saved in localStorage or exposed in the DOM.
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
 * Computes an integrity digest over opaque session metadata.
 */
export async function computeSessionSignature(payload: {
  vaultId: string;
  alias: string;
  issuedAt: number;
  expiresAt: number;
}): Promise<string> {
  const canonical = `${DOMAIN_PEPPER}${payload.vaultId}|${payload.alias}|${payload.issuedAt}|${payload.expiresAt}`;
  const encoded = new TextEncoder().encode(canonical);
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return bytesToHex(new Uint8Array(digest));
}
