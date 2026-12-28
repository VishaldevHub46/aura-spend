import { useEffect, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RotateCw,
  User,
} from "lucide-react";
import { useAppSession } from "../context/sessionStore";
import { loginSchema, signUpSchema } from "../lib/validation";

interface AuthPortalProps {
  initialMode: "login" | "signup";
}

const DOMAIN_TYPO_SUGGESTIONS: Record<string, string> = {
  "gmai.com": "gmail.com",
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmail.co": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "outlok.com": "outlook.com",
  "hotmal.com": "hotmail.com",
};

function getSuggestedEmail(rawEmail: string): string | null {
  const trimmed = rawEmail.trim().toLowerCase();
  const atIndex = trimmed.lastIndexOf("@");
  if (atIndex <= 0) return null;
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  const fix = DOMAIN_TYPO_SUGGESTIONS[domain];
  return fix ? `${local}@${fix}` : null;
}

/**
 * Masks the middle of an email address with asterisks while keeping the initial
 * characters and trailing characters/domain recognizable (e.g. "vi******03@gmail.com").
 */
function maskEmailAddress(email: string): string {
  const clean = email.trim();
  const atIdx = clean.indexOf("@");
  if (atIdx <= 0) return clean;
  const local = clean.slice(0, atIdx);
  const domain = clean.slice(atIdx);

  if (local.length <= 2) {
    return `${local.charAt(0)}*${domain}`;
  }
  if (local.length <= 4) {
    return `${local.charAt(0)}${"*".repeat(local.length - 2)}${local.slice(-1)}${domain}`;
  }
  const head = local.slice(0, 2);
  const tail = local.slice(-2);
  const maskedCount = Math.min(10, Math.max(3, local.length - 4));
  return `${head}${"*".repeat(maskedCount)}${tail}${domain}`;
}

function formatSupabaseAuthError(rawMessage: string): string {
  const lower = rawMessage.toLowerCase();
  if (
    lower.includes("rate limit") ||
    lower.includes("over_email_send_rate_limit") ||
    lower.includes("429")
  ) {
    return "Email rate limit exceeded: Supabase's default email service allows 2 emails per hour across the project. Try again after the hourly reset or configure Custom SMTP in Supabase Dashboard.";
  }
  return rawMessage;
}

function getInitialUrlAuthError(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const searchParams = new URLSearchParams(window.location.search);
  const hashRaw = window.location.hash.startsWith("#")
    ? window.location.hash.slice(1)
    : window.location.hash;
  const hashParams = new URLSearchParams(hashRaw);
  const desc =
    hashParams.get("error_description") ||
    searchParams.get("error_description") ||
    hashParams.get("error") ||
    searchParams.get("error");
  if (!desc) return undefined;
  return formatSupabaseAuthError(desc.replace(/\+/g, " "));
}

/**
 * Supabase-backed dual Login / Create Account + Email OTP Verification portal.
 * - Shows masked recipient email during verification so typos are spotted immediately.
 * - Clean minimal labels with zero noisy technical hints.
 */
export function AuthPortal({ initialMode }: AuthPortalProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { loginWithPassword, signup, verifySignupOtp, resendSignupOtp } =
    useAppSession();

  const mode: "login" | "signup" =
    pathname === "/signup"
      ? "signup"
      : pathname === "/login"
        ? "login"
        : initialMode;
  const [otpPendingEmail, setOtpPendingEmail] = useState<string | null>(null);

  // Login Fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Create-Account Fields
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");

  // OTP Verification Field
  const [otpToken, setOtpToken] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [resendCooldownSec, setResendCooldownSec] = useState(0);
  const [typoFixEmail, setTypoFixEmail] = useState<string | null>(null);
  const [showVerifyActionForEmail, setShowVerifyActionForEmail] = useState<
    string | null
  >(null);
  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    otp?: string;
    form?: string;
  }>(() => {
    const urlError = getInitialUrlAuthError();
    return urlError ? { form: urlError } : {};
  });

  useEffect(() => {
    if (resendCooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldownSec((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldownSec]);

  const switchMode = (nextMode: "login" | "signup") => {
    setOtpPendingEmail(null);
    setErrors({});
    setNotice(null);
    setTypoFixEmail(null);
    setShowVerifyActionForEmail(null);
    setShowPassword(false);
    navigate(nextMode === "login" ? "/login" : "/signup", { replace: true });
  };

  const handleLoginSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    const parsed = loginSchema.safeParse({
      email: loginEmail,
      password: loginPassword,
    });

    if (!parsed.success) {
      const nextErrors: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "email" && !nextErrors.email) nextErrors.email = issue.message;
        if (key === "password" && !nextErrors.password)
          nextErrors.password = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setNotice(null);
    setTypoFixEmail(null);
    setShowVerifyActionForEmail(null);
    setIsSubmitting(true);
    const result = await loginWithPassword(
      parsed.data.email,
      parsed.data.password
    );
    setIsSubmitting(false);

    if (!result.ok) {
      setErrors({ form: formatSupabaseAuthError(result.error) });
      if (result.unconfirmed) {
        setShowVerifyActionForEmail(parsed.data.email);
      }
      return;
    }
    navigate("/dashboard");
  };

  const handleSignupSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    const parsed = signUpSchema.safeParse({
      fullName,
      email: signupEmail,
      password: signupPassword,
    });

    if (!parsed.success) {
      const nextErrors: {
        fullName?: string;
        email?: string;
        password?: string;
      } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "fullName" && !nextErrors.fullName)
          nextErrors.fullName = issue.message;
        if (key === "email" && !nextErrors.email)
          nextErrors.email = issue.message;
        if (key === "password" && !nextErrors.password)
          nextErrors.password = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    const suggested = getSuggestedEmail(parsed.data.email);
    if (suggested && typoFixEmail !== parsed.data.email) {
      setTypoFixEmail(suggested);
      setErrors({
        email: `Possible typo detected. Did you mean ${suggested}? Click "Use suggested" or submit again if intentional.`,
      });
      return;
    }

    setErrors({});
    setNotice(null);
    setTypoFixEmail(null);
    setIsSubmitting(true);
    const result = await signup(parsed.data.email, parsed.data.password);
    setIsSubmitting(false);

    if (!result.ok) {
      setErrors({ form: formatSupabaseAuthError(result.error) });
      return;
    }

    const cleanEmail = parsed.data.email.trim().toLowerCase();
    if (result.requiresOtp) {
      setOtpPendingEmail(cleanEmail);
      setOtpToken("");
      setResendCooldownSec(60);
      setNotice("Verification email sent.");
      return;
    }

    setLoginEmail(cleanEmail);
    setLoginPassword("");
    setNotice("Account created. Enter your credentials to Login.");
    navigate("/login", { replace: true });
  };

  const handleOtpSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting || !otpPendingEmail) return;

    const trimmed = otpToken.trim();
    if (!/^[0-9]{6,8}$/.test(trimmed)) {
      setErrors({
        otp: "Enter the 6 to 8-digit verification code from your email.",
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    const result = await verifySignupOtp(otpPendingEmail, trimmed);
    setIsSubmitting(false);

    if (!result.ok) {
      setErrors({ form: formatSupabaseAuthError(result.error) });
      return;
    }

    setLoginEmail(otpPendingEmail);
    setLoginPassword("");
    setOtpPendingEmail(null);
    setOtpToken("");
    setNotice("Email verified via OTP. Enter your password to Login.");
    navigate("/login", { replace: true });
  };

  const handleResendOtp = async () => {
    const targetEmail = otpPendingEmail ?? showVerifyActionForEmail;
    if (!targetEmail || isSubmitting || resendCooldownSec > 0) return;

    setIsSubmitting(true);
    const res = await resendSignupOtp(targetEmail);
    setIsSubmitting(false);

    if (!res.ok) {
      setErrors({ form: formatSupabaseAuthError(res.error) });
      return;
    }
    setOtpPendingEmail(targetEmail);
    setShowVerifyActionForEmail(null);
    setResendCooldownSec(60);
    setErrors({});
    setNotice("Fresh verification email sent.");
  };

  const handleOpenPendingOtpEntry = () => {
    if (!showVerifyActionForEmail) return;
    setOtpPendingEmail(showVerifyActionForEmail);
    setShowVerifyActionForEmail(null);
    setOtpToken("");
    setErrors({});
    setNotice(null);
  };

  const handleChangePendingEmail = () => {
    if (otpPendingEmail) {
      setSignupEmail(otpPendingEmail);
    }
    setOtpPendingEmail(null);
    setOtpToken("");
    setErrors({});
    setNotice(null);
    navigate("/signup", { replace: true });
  };

  return (
    <div className="rounded-xl border border-(--border-hairline) bg-(--bg-card) p-6 sm:p-8">
      {/* Explicit Two-Option Access Switcher: Login OR Create Account */}
      <div
        role="tablist"
        aria-label="Account access mode"
        className="mb-6 grid grid-cols-2 gap-1.5 rounded-lg border border-(--border-hairline) bg-(--bg-canvas) p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login" && !otpPendingEmail}
          onClick={() => switchMode("login")}
          className={`rounded-md px-3 py-2 font-machina text-sm font-bold tracking-tight transition-colors ${
            mode === "login" && !otpPendingEmail
              ? "bg-(--accent-solid) text-(--accent-ink)"
              : "text-(--text-primary) hover:bg-(--bg-subtle)"
          }`}
        >
          Login
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup" || Boolean(otpPendingEmail)}
          onClick={() => switchMode("signup")}
          className={`rounded-md px-3 py-2 font-machina text-sm font-bold tracking-tight transition-colors ${
            mode === "signup" || Boolean(otpPendingEmail)
              ? "bg-(--accent-solid) text-(--accent-ink)"
              : "text-(--text-primary) hover:bg-(--bg-subtle)"
          }`}
        >
          Create Account
        </button>
      </div>

      {notice && !otpPendingEmail && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-(--border-strong) bg-(--accent-soft) px-3.5 py-2.5 text-xs leading-relaxed text-(--text-primary)"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-(--accent)" />
          <span>{notice}</span>
        </div>
      )}

      {otpPendingEmail ? (
        <>
          <div className="space-y-1.5">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-(--accent)">
              Email Verification
            </p>
            <h2 className="font-machina text-2xl font-normal tracking-tight text-(--text-primary)">
              Confirm verification code
            </h2>
          </div>

          {/* Masked Email Caution Banner */}
          <div
            role="status"
            className="mt-4 rounded-lg border border-(--border-strong) bg-(--accent-soft) px-3.5 py-3 text-xs leading-relaxed text-(--text-primary)"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-(--accent)" />
              <div className="space-y-1">
                <p>
                  Verification sent to{" "}
                  <span className="font-mono font-semibold text-(--text-primary)">
                    {maskEmailAddress(otpPendingEmail)}
                  </span>
                </p>
                <p className="text-(--text-secondary)">
                  Check this inbox (including spam) for your 6 to 8-digit OTP code or confirmation link.
                </p>
                <button
                  type="button"
                  onClick={handleChangePendingEmail}
                  className="font-semibold text-(--accent) underline underline-offset-4 hover:text-(--text-primary)"
                >
                  Wrong email? Edit address
                </button>
              </div>
            </div>
          </div>

          <form onSubmit={handleOtpSubmit} noValidate className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="vault-otp-code"
                className="block text-xs font-medium text-(--text-secondary)"
              >
                Verification OTP
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
                <input
                  id="vault-otp-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={8}
                  placeholder="6 to 8-digit code"
                  value={otpToken}
                  onChange={(e) => {
                    setOtpToken(e.target.value);
                    if (errors.otp || errors.form) {
                      setErrors({});
                    }
                  }}
                  className="w-full rounded-xl border border-(--border-hairline) bg-(--bg-elevated) py-2.5 pr-4 pl-10 font-mono text-sm tracking-[0.22em] text-(--text-primary) placeholder:tracking-normal placeholder:text-(--text-muted) transition focus:border-(--accent) focus:outline-none"
                />
              </div>
              {errors.otp && (
                <p role="alert" className="text-xs text-(--danger)">
                  {errors.otp}
                </p>
              )}
            </div>

            {errors.form && (
              <p
                role="alert"
                className="rounded-lg border border-(--danger)/35 bg-(--danger-soft) px-3.5 py-2.5 text-xs leading-relaxed text-(--danger)"
              >
                {errors.form}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="group mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-(--accent-solid) px-5 py-3 font-machina text-[15px] font-bold tracking-[0.01em] text-(--accent-ink) transition-colors hover:bg-(--accent-solid-hover) disabled:opacity-60"
            >
              <span>
                {isSubmitting ? "Verifying…" : "Verify & Continue to Login"}
              </span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
              <button
                type="button"
                onClick={() => void handleResendOtp()}
                disabled={isSubmitting || resendCooldownSec > 0}
                className="inline-flex items-center gap-1.5 font-semibold text-(--accent) hover:underline disabled:cursor-not-allowed disabled:opacity-55"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>
                  {resendCooldownSec > 0
                    ? `Resend in ${resendCooldownSec}s`
                    : "Resend email"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const verifiedEmail = otpPendingEmail;
                  setLoginEmail(verifiedEmail);
                  setOtpPendingEmail(null);
                  setNotice(
                    "If you confirmed via email link, enter your password below to Login."
                  );
                  navigate("/login", { replace: true });
                }}
                className="font-semibold text-(--text-secondary) hover:text-(--text-primary)"
              >
                Confirmed via link? Login
              </button>
            </div>
          </form>
        </>
      ) : mode === "login" ? (
        <>
          <div className="space-y-1.5">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-(--accent)">
              Client Access
            </p>
            <h2 className="font-machina text-2xl font-normal tracking-tight text-(--text-primary)">
              Login to ledger
            </h2>
            <p className="font-manrope text-sm font-light text-(--text-secondary)">
              Access requires a verified registered account.
            </p>
          </div>

          <form
            onSubmit={handleLoginSubmit}
            noValidate
            className="mt-6 space-y-4"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="vault-login-email"
                className="block text-xs font-medium text-(--text-secondary)"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
                <input
                  id="vault-login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@domain.com"
                  value={loginEmail}
                  onChange={(e) => {
                    setLoginEmail(e.target.value);
                    if (errors.email || errors.form) {
                      setErrors((prev) => ({
                        ...prev,
                        email: undefined,
                        form: undefined,
                      }));
                    }
                  }}
                  className="w-full rounded-xl border border-(--border-hairline) bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-muted) transition focus:border-(--accent) focus:outline-none"
                />
              </div>
              {errors.email && (
                <p role="alert" className="text-xs text-(--danger)">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="vault-login-password"
                className="block text-xs font-medium text-(--text-secondary)"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
                <input
                  id="vault-login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter password"
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    if (errors.password || errors.form) {
                      setErrors((prev) => ({
                        ...prev,
                        password: undefined,
                        form: undefined,
                      }));
                    }
                  }}
                  className="w-full rounded-xl border border-(--border-hairline) bg-(--bg-elevated) py-2.5 pr-10 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-muted) transition focus:border-(--accent) focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-(--text-muted) transition hover:text-(--text-primary)"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p role="alert" className="text-xs text-(--danger)">
                  {errors.password}
                </p>
              )}
            </div>

            {errors.form && (
              <div
                role="alert"
                className="rounded-lg border border-(--danger)/35 bg-(--danger-soft) px-3.5 py-2.5 text-xs leading-relaxed text-(--danger)"
              >
                <p>{errors.form}</p>
                {showVerifyActionForEmail && (
                  <button
                    type="button"
                    onClick={handleOpenPendingOtpEntry}
                    className="mt-1.5 font-semibold text-(--text-primary) underline underline-offset-4"
                  >
                    Enter OTP or Resend ({maskEmailAddress(showVerifyActionForEmail)})
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="group mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-(--accent-solid) px-5 py-3 font-machina text-[15px] font-bold tracking-[0.01em] text-(--accent-ink) transition-colors hover:bg-(--accent-solid-hover) disabled:opacity-60"
            >
              <span>{isSubmitting ? "Authenticating…" : "Login"}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </form>
        </>
      ) : (
        <>
          <div className="space-y-1.5">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-(--accent)">
              New Account
            </p>
            <h2 className="font-machina text-2xl font-normal tracking-tight text-(--text-primary)">
              Create private ledger
            </h2>
            <p className="font-manrope text-sm font-light text-(--text-secondary)">
              Your details remain private after registration.
            </p>
          </div>

          <form
            onSubmit={handleSignupSubmit}
            noValidate
            className="mt-6 space-y-4"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="vault-signup-label"
                className="block text-xs font-medium text-(--text-secondary)"
              >
                Reference label
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
                <input
                  id="vault-signup-label"
                  type="text"
                  autoComplete="name"
                  placeholder="Personal Ledger"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) {
                      setErrors((prev) => ({ ...prev, fullName: undefined }));
                    }
                  }}
                  className="w-full rounded-xl border border-(--border-hairline) bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-muted) transition focus:border-(--accent) focus:outline-none"
                />
              </div>
              {errors.fullName && (
                <p role="alert" className="text-xs text-(--danger)">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="vault-signup-email"
                className="block text-xs font-medium text-(--text-secondary)"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
                <input
                  id="vault-signup-email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@domain.com"
                  value={signupEmail}
                  onChange={(e) => {
                    setSignupEmail(e.target.value);
                    setTypoFixEmail(null);
                    if (errors.email || errors.form) {
                      setErrors((prev) => ({
                        ...prev,
                        email: undefined,
                        form: undefined,
                      }));
                    }
                  }}
                  className="w-full rounded-xl border border-(--border-hairline) bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-muted) transition focus:border-(--accent) focus:outline-none"
                />
              </div>
              {errors.email && (
                <div role="alert" className="space-y-1 text-xs text-(--danger)">
                  <p>{errors.email}</p>
                  {typoFixEmail && (
                    <button
                      type="button"
                      onClick={() => {
                        setSignupEmail(typoFixEmail);
                        setTypoFixEmail(null);
                        setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      className="font-semibold text-(--accent) underline underline-offset-4"
                    >
                      Use suggested: {typoFixEmail}
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="vault-signup-password"
                className="block text-xs font-medium text-(--text-secondary)"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
                <input
                  id="vault-signup-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="8+ chars, uppercase, lowercase & number"
                  value={signupPassword}
                  onChange={(e) => {
                    setSignupPassword(e.target.value);
                    if (errors.password || errors.form) {
                      setErrors((prev) => ({
                        ...prev,
                        password: undefined,
                        form: undefined,
                      }));
                    }
                  }}
                  className="w-full rounded-xl border border-(--border-hairline) bg-(--bg-elevated) py-2.5 pr-10 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-muted) transition focus:border-(--accent) focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-(--text-muted) transition hover:text-(--text-primary)"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p role="alert" className="text-xs text-(--danger)">
                  {errors.password}
                </p>
              )}
            </div>

            {errors.form && (
              <div
                role="alert"
                className="rounded-lg border border-(--danger)/35 bg-(--danger-soft) px-3.5 py-2.5 text-xs leading-relaxed text-(--danger)"
              >
                <p>{errors.form}</p>
                {errors.form.toLowerCase().includes("already exists") && (
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="mt-1.5 font-semibold text-(--text-primary) underline underline-offset-4"
                  >
                    Switch to Login
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="group mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-(--accent-solid) px-5 py-3 font-machina text-[15px] font-bold tracking-[0.01em] text-(--accent-ink) transition-colors hover:bg-(--accent-solid-hover) disabled:opacity-60"
            >
              <span>{isSubmitting ? "Creating…" : "Create Account"}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </form>
        </>
      )}
    </div>
  );
}
