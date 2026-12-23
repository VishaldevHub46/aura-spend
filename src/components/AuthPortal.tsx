import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { useAppSession } from "../context/sessionStore";
import { loginSchema, signUpSchema } from "../lib/validation";

interface AuthPortalProps {
  initialMode: "login" | "signup";
}

/**
 * Self-contained dual Sign In / Create Account card.
 * Authentication logic is strictly deterministic and never delayed or modified by UI animations.
 */
export function AuthPortal({ initialMode }: AuthPortalProps) {
  const navigate = useNavigate();
  const { authenticateWithRegistered, signup } = useAppSession();

  const [mode, setMode] = useState<"login" | "signup">(initialMode);

  // Sign-In Fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);

  // Create-Account Fields
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    form?: string;
  }>({});

  const switchMode = (nextMode: "login" | "signup") => {
    setMode(nextMode);
    setErrors({});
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
    setIsSubmitting(true);
    const result = await authenticateWithRegistered(
      parsed.data.email,
      parsed.data.password,
      rememberMe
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

    setErrors({});
    setIsSubmitting(true);
    const result = await signup(parsed.data.email, parsed.data.password);
    setIsSubmitting(false);

    if (!result.ok) {
      setErrors({ form: result.error });
      return;
    }
    navigate("/dashboard");
  };

  return (
    <div className="rounded-xl border border-(--border-hairline) bg-(--bg-card) p-6 sm:p-8">
      {/* Explicit Two-Option Access Switcher: Sign In OR Create Account */}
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
          Sign In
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

      {mode === "login" ? (
        <>
          <div className="space-y-1.5">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-(--accent)">
              Client Access
            </p>
            <h2 className="font-machina text-2xl font-normal tracking-tight text-(--text-primary)">
              Sign in to ledger
            </h2>
            <p className="font-manrope text-sm font-light text-(--text-secondary)">
              Access requires an existing registered account.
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
                Email address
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
                  placeholder="Minimum 8 characters"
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
                {errors.form.toLowerCase().includes("create an account") && (
                  <button
                    type="button"
                    onClick={() => switchMode("signup")}
                    className="mt-1.5 font-semibold text-(--text-primary) underline underline-offset-4"
                  >
                    Switch to Create Account
                  </button>
                )}
              </div>
            )}

            <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-(--text-secondary) select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-(--accent-solid)"
              />
              <span>Keep session active across restarts</span>
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="group mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-(--accent-solid) px-5 py-3 font-machina text-[15px] font-bold tracking-[0.01em] text-(--accent-ink) transition-colors hover:bg-(--accent-solid-hover) disabled:opacity-60"
            >
              <span>{isSubmitting ? "Verifying…" : "Sign In"}</span>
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
              Your account details stay strictly confidential.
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
                Account reference label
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
                Email address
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
                htmlFor="vault-signup-password"
                className="block text-xs font-medium text-(--text-secondary)"
              >
                Password (8+ chars, uppercase, lowercase, number)
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
                <input
                  id="vault-signup-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create strong password"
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
                    Switch to Sign In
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
