import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import gsap from "gsap";
import { motion } from "motion/react";
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles } from "lucide-react";
import { ProductSnapshotCard } from "../components/ProductSnapshotCard";
import { ScrollStoryBand } from "../components/ScrollStoryBand";
import { useAppSession } from "../context/sessionStore";
import { loginSchema } from "../lib/validation";

/**
 * Client Vault Sign-In experience combining the editorial Hero description,
 * interactive cashflow specimen, and Zod-validated sign-in form.
 */
const Login = () => {
  const navigate = useNavigate();
  const { login } = useAppSession();
  const heroRef = useRef<HTMLElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const root = heroRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.from(".gsap-login-hero", {
        y: 22,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
      }).from(
        ".gsap-login-vault",
        { y: 24, opacity: 0, duration: 0.9 },
        "-=0.65"
      );
    }, root);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = loginSchema.safeParse({ email, password });

    if (!parsed.success) {
      const nextErrors: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "email" && !nextErrors.email) nextErrors.email = issue.message;
        if (key === "password" && !nextErrors.password)
          nextErrors.password = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    window.setTimeout(() => {
      login(parsed.data.email);
      setIsSubmitting(false);
      navigate("/dashboard");
    }, 280);
  };

  const handleDemoAccess = () => {
    login("vishal@auraspend.app", "Vishal");
    navigate("/dashboard");
  };

  return (
    <>
      <section
        ref={heroRef}
        className="mx-auto max-w-7xl px-5 pt-10 pb-20 sm:px-8 sm:pt-14 lg:pt-16"
      >
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Hero Describing What AuraSpend Does */}
          <div className="space-y-8 lg:col-span-7">
            <div className="space-y-5">
              <div className="gsap-login-hero inline-flex items-center gap-2.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                <span>AuraSpend · Private Ledger</span>
              </div>

              <h1 className="gsap-login-hero text-[2.7rem] leading-[1.0] font-medium tracking-[-0.035em] text-[var(--text-primary)] sm:text-6xl lg:text-[4.15rem]">
                Command every{" "}
                <span className="font-serif italic font-normal text-[var(--accent)]">
                  rupee
                </span>{" "}
                with private banking calm.
              </h1>

              <p className="gsap-login-hero max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                Track daily outflow, set disciplined category ceilings, and
                forecast monthly savings velocity from one distraction-free
                obsidian ledger.
              </p>
            </div>

            <div className="gsap-login-hero">
              <ProductSnapshotCard />
            </div>
          </div>

          {/* Right: Frosted Client Vault */}
          <div className="gsap-login-vault lg:col-span-5 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 shadow-[inset_0_1px_0_rgba(212,175,106,0.16),0_32px_80px_-28px_rgba(0,0,0,0.75)] backdrop-blur-2xl sm:p-8">
              <div className="space-y-1.5">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[var(--accent)]">
                  Client Vault
                </p>
                <h2 className="text-2xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
                  Sign in to your ledger
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Authenticate to unlock your private expense workspace.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@domain.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) {
                          setFieldErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-2.5 pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent)] focus:bg-[var(--bg-elevated)] focus:outline-none"
                    />
                  </div>
                  {fieldErrors.email && (
                    <p role="alert" className="text-xs text-[var(--danger)]">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Password
                    </label>
                    <Link
                      to="/signup"
                      className="text-xs text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
                    >
                      Need an account?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Minimum 6 characters"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            password: undefined,
                          }));
                        }
                      }}
                      className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-2.5 pr-10 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent)] focus:bg-[var(--bg-elevated)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p role="alert" className="text-xs text-[var(--danger)]">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-[var(--text-secondary)] select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-[var(--accent-solid)]"
                  />
                  <span>Keep this vault session active for 30 days</span>
                </label>

                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="group mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-solid)] px-5 py-3 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-solid-hover)] disabled:opacity-60"
                >
                  <span>
                    {isSubmitting ? "Unlocking ledger…" : "Sign in to workspace"}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </motion.button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[var(--border-hairline)]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  or
                </span>
                <div className="h-px flex-1 bg-[var(--border-hairline)]" />
              </div>

              <motion.button
                type="button"
                onClick={handleDemoAccess}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle-hover)]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>Enter private demo ledger</span>
              </motion.button>

              <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
                New to AuraSpend?{" "}
                <Link
                  to="/signup"
                  className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 transition hover:decoration-[var(--accent)]"
                >
                  Request client access
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      <ScrollStoryBand />
    </>
  );
};

export default Login;
