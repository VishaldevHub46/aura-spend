import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod";
import { sendBrevoOtpEmail } from "../_lib/brevo.ts";
import {
  assertSameOrigin,
  buildSessionCookie,
  generateNumericOtp,
  generateSessionToken,
  getRouteLeaf,
  handleRouteError,
  hashOtpCode,
  HttpError,
  isSecureRequest,
  MAX_OTP_ATTEMPTS,
  OTP_RESEND_COOLDOWN_MS,
  OTP_TTL_MS,
  parseCookies,
  readJsonBody,
  scryptHashPassword,
  sendJson,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  sha256Hex,
  timingSafeHexEqual,
  verifyScryptPassword,
} from "../_lib/http.ts";
import {
  createSession,
  deleteOtpChallenge,
  deleteSession,
  findSessionUser,
  findUserByEmail,
  getOtpChallenge,
  incrementOtpAttempts,
  markUserVerified,
  saveOtpChallenge,
  upsertPendingUser,
} from "../_lib/store.ts";

const signupPayloadSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z
    .string()
    .min(8)
    .max(72)
    .regex(/[A-Z]/)
    .regex(/[a-z]/)
    .regex(/[0-9]/),
});

const verifyOtpPayloadSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  token: z
    .string()
    .trim()
    .regex(/^[0-9]{6}$/, "Enter the 6-digit verification code from your email."),
});

const emailOnlySchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
});

const loginPayloadSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(72),
});

// Precomputed scrypt format dummy hash to equalize timing when account is missing
const DUMMY_PASSWORD_HASH =
  "00112233445566778899aabbccddeeff:00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff";

async function issueAndSendOtp(params: {
  email: string;
  fullName: string;
  kind: "signup" | "resend";
}): Promise<void> {
  const existingChallenge = await getOtpChallenge(params.email);
  const now = Date.now();
  if (existingChallenge && existingChallenge.cooldownUntil > now) {
    const waitSec = Math.ceil((existingChallenge.cooldownUntil - now) / 1000);
    throw new HttpError(
      429,
      `Please wait ${waitSec}s before requesting another OTP email.`,
      "otp_cooldown"
    );
  }

  const otpCode = generateNumericOtp();
  const otpHash = hashOtpCode(params.email, otpCode);
  await saveOtpChallenge({
    email: params.email,
    otpHash,
    expiresAt: now + OTP_TTL_MS,
    cooldownUntil: now + OTP_RESEND_COOLDOWN_MS,
  });

  try {
    await sendBrevoOtpEmail({
      recipientEmail: params.email,
      recipientName: params.fullName,
      otpCode,
      kind: params.kind,
    });
  } catch (err) {
    // Do not lock the user in a 60s resend cooldown if email delivery failed
    await deleteOtpChallenge(params.email);
    throw err;
  }
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  try {
    const action = getRouteLeaf(req);
    const method = (req.method ?? "GET").toUpperCase();

    if (method !== "GET" && method !== "HEAD") {
      assertSameOrigin(req);
    }

    if (action === "session" && method === "GET") {
      const cookies = parseCookies(req);
      const token = cookies[SESSION_COOKIE_NAME];
      if (!token) {
        sendJson(res, 200, { authenticated: false, user: null });
        return;
      }
      const session = await findSessionUser(sha256Hex(token));
      if (!session) {
        sendJson(
          res,
          200,
          { authenticated: false, user: null },
          [buildSessionCookie("", 0, isSecureRequest(req))]
        );
        return;
      }
      sendJson(res, 200, {
        authenticated: true,
        user: { vaultId: session.userId },
      });
      return;
    }

    if (action === "signup" && method === "POST") {
      const body = await readJsonBody(req);
      const parsed = signupPayloadSchema.safeParse(body);
      if (!parsed.success) {
        throw new HttpError(
          400,
          parsed.error.issues[0]?.message ?? "Invalid account details."
        );
      }

      const passwordHash = await scryptHashPassword(parsed.data.password);
      const pendingUser = await upsertPendingUser({
        email: parsed.data.email,
        fullName: parsed.data.fullName,
        passwordHash,
      });

      await issueAndSendOtp({
        email: pendingUser.email,
        fullName: pendingUser.fullName,
        kind: "signup",
      });

      sendJson(res, 200, { ok: true, requiresOtp: true });
      return;
    }

    if (action === "verify-otp" && method === "POST") {
      const body = await readJsonBody(req);
      const parsed = verifyOtpPayloadSchema.safeParse(body);
      if (!parsed.success) {
        throw new HttpError(
          400,
          parsed.error.issues[0]?.message ?? "Invalid verification input."
        );
      }

      const user = await findUserByEmail(parsed.data.email);
      if (!user) {
        throw new HttpError(400, "No pending account matches this email.");
      }
      if (user.emailVerified) {
        await deleteOtpChallenge(parsed.data.email);
        sendJson(res, 200, { ok: true });
        return;
      }

      const challenge = await getOtpChallenge(parsed.data.email);
      if (!challenge) {
        throw new HttpError(
          400,
          "No active OTP found. Request a new verification email."
        );
      }
      if (Date.now() > challenge.expiresAt) {
        await deleteOtpChallenge(parsed.data.email);
        throw new HttpError(
          400,
          "Verification OTP expired. Request a new verification email."
        );
      }
      if (challenge.attempts >= MAX_OTP_ATTEMPTS) {
        await deleteOtpChallenge(parsed.data.email);
        throw new HttpError(
          429,
          "Too many incorrect OTP attempts. Request a fresh verification code."
        );
      }

      const candidateHash = hashOtpCode(parsed.data.email, parsed.data.token);
      if (!timingSafeHexEqual(candidateHash, challenge.otpHash)) {
        await incrementOtpAttempts(parsed.data.email);
        const remaining = Math.max(
          0,
          MAX_OTP_ATTEMPTS - (challenge.attempts + 1)
        );
        throw new HttpError(
          400,
          remaining > 0
            ? `Incorrect OTP code. ${remaining} attempt(s) remaining.`
            : "Too many incorrect OTP attempts. Request a new verification email."
        );
      }

      await markUserVerified(parsed.data.email);
      await deleteOtpChallenge(parsed.data.email);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (action === "resend-otp" && method === "POST") {
      const body = await readJsonBody(req);
      const parsed = emailOnlySchema.safeParse(body);
      if (!parsed.success) {
        throw new HttpError(400, "Enter a valid email address.");
      }

      const user = await findUserByEmail(parsed.data.email);
      if (!user) {
        throw new HttpError(404, "No account found for this email. Create an account first.");
      }
      if (user.emailVerified) {
        throw new HttpError(400, "Email is already verified. Please Login.");
      }

      await issueAndSendOtp({
        email: user.email,
        fullName: user.fullName,
        kind: "resend",
      });
      sendJson(res, 200, { ok: true });
      return;
    }

    if (action === "login" && method === "POST") {
      const body = await readJsonBody(req);
      const parsed = loginPayloadSchema.safeParse(body);
      if (!parsed.success) {
        throw new HttpError(400, "Valid email and password are required.");
      }

      const user = await findUserByEmail(parsed.data.email);
      const validPassword = await verifyScryptPassword(
        parsed.data.password,
        user?.passwordHash ?? DUMMY_PASSWORD_HASH
      );

      if (!user || !validPassword) {
        throw new HttpError(401, "Invalid login credentials.", "invalid_credentials");
      }

      if (!user.emailVerified) {
        throw new HttpError(
          403,
          "Account email is not verified yet. Enter the 6-digit OTP sent to your email.",
          "email_not_confirmed"
        );
      }

      const rawToken = generateSessionToken();
      await createSession({
        tokenHash: sha256Hex(rawToken),
        userId: user.id,
        expiresAt: Date.now() + SESSION_TTL_MS,
      });

      const cookie = buildSessionCookie(
        rawToken,
        SESSION_TTL_MS / 1000,
        isSecureRequest(req)
      );
      sendJson(
        res,
        200,
        { ok: true, user: { vaultId: user.id } },
        [cookie]
      );
      return;
    }

    if (action === "logout" && method === "POST") {
      const cookies = parseCookies(req);
      const token = cookies[SESSION_COOKIE_NAME];
      if (token) {
        await deleteSession(sha256Hex(token));
      }
      sendJson(
        res,
        200,
        { ok: true },
        [buildSessionCookie("", 0, isSecureRequest(req))]
      );
      return;
    }

    throw new HttpError(404, "Unknown auth endpoint.");
  } catch (err) {
    handleRouteError(res, err);
  }
}
