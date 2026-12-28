/**
 * Confidential client-side handle derivation for AuraSpend.
 * Derives an ultra-short 4-character alias strictly from the opaque Supabase user UUID
 * so user emails, Gmail addresses, or display names never appear in authenticated DOM.
 */

const DOMAIN_PEPPER = "auraspend::alias::v3::";
const ALIAS_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";

/**
 * Deterministically maps an opaque Supabase UID to a short 4-char alias (e.g. "K-48").
 */
export async function deriveConfidentialAlias(userId: string): Promise<string> {
  const encoded = new TextEncoder().encode(`${DOMAIN_PEPPER}${userId}`);
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  const bytes = new Uint8Array(digest);
  const letter = ALIAS_LETTERS[bytes[0]! % ALIAS_LETTERS.length] ?? "V";
  const digits = (((bytes[1]! << 8) | bytes[2]!) % 90) + 10;
  return `${letter}-${digits}`;
}

/**
 * Synchronous fallback alias derived strictly from UUID hex digits before async subtle completes.
 */
export function fallbackAliasFromUid(userId: string): string {
  const clean = userId.replace(/[^a-f0-9]/gi, "");
  const codeA = clean.charCodeAt(0) || 65;
  const num = ((clean.charCodeAt(1) || 49) % 90) + 10;
  const letter = ALIAS_LETTERS[codeA % ALIAS_LETTERS.length] ?? "V";
  return `${letter}-${num}`;
}
