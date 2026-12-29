import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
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

function GoogleMark() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

/**
 * Firebase Auth dual Login / Create Account portal with one-click Google Auth
 * plus strict Email & Password sign-in/registration.
 */
export function AuthPortal({ initialMode }: AuthPortalProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { loginWithPassword, loginWithGoogle, signup } = useAppSession();

  const mode: "login" | "signup" =
    pathname === "/signup"
      ? "signup"
      : pathname === "/login"
        ? "login"
        : initialMode;

  // Login Fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Create-Account Fields
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [typoFixEmail, setTypoFixEmail] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    form?: string;
  }>({});

  const switchMode = (nextMode: "login" | "signup") => {
    setErrors({});
    setNotice(null);
    setTypoFixEmail(null);
    setShowPassword(false);
    navigate(nextMode === "login" ? "/login" : "/signup", { replace: true });
  };

  const handleGoogleContinue = async () => {
    if (isSubmitting) return;
    setErrors({});
    setNotice(null);
    setIsSubmitting(true);
    const result = await loginWithGoogle();
    setIsSubmitting(false);

    if (!result.ok) {
      setErrors({ form: result.error });
      return;
    }
    navigate("/dashboard");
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
    setIsSubmitting(true);
    const result = await loginWithPassword(
      parsed.data.email,
      parsed.data.password
    );
    setIsSubmitting(false);

    if (!result.ok) {
      setErrors({ form: result.error });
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
    const result = await signup(
      parsed.data.email,
      parsed.data.password,
      parsed.data.fullName
    );
    setIsSubmitting(false);

    if (!result.ok) {
      setErrors({ form: result.error });
      return;
    }

    const cleanEmail = parsed.data.email.trim().toLowerCase();
    setLoginEmail(cleanEmail);
    setLoginPassword("");
    setNotice("Account created. Enter your credentials to Login.");
    navigate("/login", { replace: true });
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
          aria-selected={mode === "login"}
          onClick={() => switchMode("login")}
          className={`rounded-md px-3 py-2 font-machina text-sm font-bold tracking-tight transition-colors ${
            mode === "login"
              ? "bg-(--accent-solid) text-(--accent-ink)"
              : "text-(--text-primary) hover:bg-(--bg-subtle)"
          }`}
        >
          Login
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          onClick={() => switchMode("signup")}
          className={`rounded-md px-3 py-2 font-machina text-sm font-bold tracking-tight transition-colors ${
            mode === "signup"
              ? "bg-(--accent-solid) text-(--accent-ink)"
              : "text-(--text-primary) hover:bg-(--bg-subtle)"
          }`}
        >
          Create Account
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-(--border-strong) bg-(--accent-soft) px-3.5 py-2.5 text-xs leading-relaxed text-(--text-primary)"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-(--accent)" />
          <span>{notice}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-(--accent)">
          {mode === "login" ? "Client Access" : "New Account"}
        </p>
        <h2 className="font-machina text-2xl font-normal tracking-tight text-(--text-primary)">
          {mode === "login" ? "Login to ledger" : "Create private ledger"}
        </h2>
        <p className="font-manrope text-sm font-light text-(--text-secondary)">
          {mode === "login"
            ? "Sign in with Google or your registered credentials."
            : "Create an account with Google or register via email."}
        </p>
      </div>

      <button
        type="button"
        onClick={() => void handleGoogleContinue()}
        disabled={isSubmitting}
        className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-lg border border-(--border-strong) bg-(--bg-elevated) px-4 py-2.5 font-machina text-sm font-bold text-(--text-primary) transition-colors hover:bg-(--bg-subtle) disabled:opacity-60"
      >
        <GoogleMark />
        <span>
          {mode === "login" ? "Login with Google" : "Sign up with Google"}
        </span>
      </button>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-(--border-hairline)" />
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-(--text-muted)">
          or with email
        </span>
        <span className="h-px flex-1 bg-(--border-hairline)" />
      </div>

      {mode === "login" ? (
        <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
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
      ) : (
        <form onSubmit={handleSignupSubmit} noValidate className="space-y-4">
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
      )}
    </div>
  );
}
