import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { motion } from "motion/react";
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { ContinuousMarquee } from "../components/ContinuousMarquee";
import { GoogleAuthButton } from "../components/GoogleAuthButton";
import { ProductSnapshotCard } from "../components/ProductSnapshotCard";
import { ProductStorySlider } from "../components/ProductStorySlider";
import { SheryiansShowcase } from "../components/SheryiansShowcase";
import { SmoothKineticLine } from "../components/SmoothHeroText";
import { useAppSession } from "../context/sessionStore";
import { loginSchema } from "../lib/validation";

/**
 * Strict Client Vault Sign-In:
 * - Unregistered emails are strictly rejected (account creation required first).
 * - Uses PBKDF2-SHA256 verification and official Google Identity JWT flow.
 * - Never exposes user Gmail or derived names after authentication.
 */
const Login = () => {
  const navigate = useNavigate();
  const { colorMode, authenticateWithRegistered, authenticateWithGoogle } =
    useAppSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
    form?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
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
    const result = await authenticateWithRegistered(
      parsed.data.email,
      parsed.data.password,
      rememberMe
    );
    setIsSubmitting(false);

    if (!result.ok) {
      setFieldErrors({ form: result.error });
      return;
    }
    navigate("/dashboard");
  };

  const handleGoogleCredential = async (jwt: string) => {
    setFieldErrors({});
    setIsSubmitting(true);
    const result = await authenticateWithGoogle(jwt, "login", rememberMe);
    setIsSubmitting(false);

    if (!result.ok) {
      setFieldErrors({ form: result.error });
      return;
    }
    navigate("/dashboard");
  };

  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pt-10 pb-16 sm:px-8 sm:pt-14 lg:pt-16">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Hero Describing What AuraSpend Does */}
          <div className="min-w-0 space-y-7 lg:col-span-7">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-(--border-hairline) bg-(--bg-elevated) px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-(--text-secondary)">
              <span className="h-1.5 w-1.5 rounded-full bg-(--accent)" />
              <span>AuraSpend · Encrypted Vault</span>
            </div>

            <h1 className="font-machina text-[40px] leading-[44px] font-normal tracking-[-1px] text-(--text-primary) sm:text-[56px] sm:leading-[60px] lg:text-[77px] lg:leading-[82px] lg:tracking-[-1.92px]">
              <SmoothKineticLine text="Command every" delay={0.05} />
              <br />
              <SmoothKineticLine
                text="rupee with calm."
                accentWord="rupee"
                delay={0.2}
              />
            </h1>

            <p className="font-manrope text-[26px] leading-[32px] font-light text-(--text-secondary) sm:text-[38px] sm:leading-[42px] lg:text-[61px] lg:leading-[61px]">
              <SmoothKineticLine
                text="Track. Cap. Forecast."
                accentWord="Forecast"
                delay={0.38}
              />
            </p>

            <ProductSnapshotCard />
          </div>

          {/* Right: Strict Client Vault Sign-In Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              delay: 0.15,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="min-w-0 lg:col-span-5 lg:sticky lg:top-24"
          >
            <div className="rounded-xl border border-(--border-hairline) bg-(--bg-card) p-6 sm:p-8">
              <div className="space-y-1.5">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-(--accent)">
                  Client Vault
                </p>
                <h2 className="font-machina text-2xl font-normal tracking-tight text-(--text-primary)">
                  Sign in to registered vault
                </h2>
                <p className="font-manrope text-sm font-light text-(--text-secondary)">
                  Only verified accounts created via Sign Up can unlock the ledger. Gmail addresses stay masked after login.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-medium text-(--text-secondary)"
                  >
                    Registered email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@domain.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email || fieldErrors.form) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            email: undefined,
                            form: undefined,
                          }));
                        }
                      }}
                      className="w-full rounded-xl border border-(--border-hairline) bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-muted) transition focus:border-(--accent) focus:outline-none"
                    />
                  </div>
                  {fieldErrors.email && (
                    <p role="alert" className="text-xs text-(--danger)">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-medium text-(--text-secondary)"
                    >
                      Password
                    </label>
                    <Link
                      to="/signup"
                      className="text-xs text-(--text-muted) transition hover:text-(--text-primary)"
                    >
                      Need an account?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Minimum 8 characters"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password || fieldErrors.form) {
                          setFieldErrors((prev) => ({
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
                  {fieldErrors.password && (
                    <p role="alert" className="text-xs text-(--danger)">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                {fieldErrors.form && (
                  <p
                    role="alert"
                    className="rounded-xl border border-(--danger)/30 bg-(--danger-soft) px-3.5 py-2.5 text-xs leading-relaxed text-(--danger)"
                  >
                    {fieldErrors.form}
                  </p>
                )}

                <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-(--text-secondary) select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-(--accent-solid)"
                  />
                  <span>Persist signed vault session across restarts</span>
                </label>

                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 460, damping: 28 }}
                  className="group mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-(--accent-solid) px-5 py-3 text-sm font-semibold text-(--accent-ink) transition-colors hover:bg-(--accent-solid-hover) disabled:opacity-60"
                >
                  <span>
                    {isSubmitting ? "Verifying vault…" : "Sign in to workspace"}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </motion.button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-(--border-hairline)" />
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-(--text-muted)">
                  Google Identity
                </span>
                <div className="h-px flex-1 bg-(--border-hairline)" />
              </div>

              <GoogleAuthButton
                mode="login"
                colorMode={colorMode}
                onCredential={handleGoogleCredential}
              />

              <div className="mt-5 flex items-center gap-2 text-[11px] text-(--text-muted)">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-(--accent)" />
                <span>
                  PBKDF2 hashed credentials · Opaque short handle active post-login
                </span>
              </div>

              <p className="mt-5 border-t border-(--border-hairline) pt-4 text-center text-xs text-(--text-secondary)">
                Don&apos;t have a vault account yet?{" "}
                <Link
                  to="/signup"
                  className="font-medium text-(--accent) underline decoration-(--accent)/40 underline-offset-4 transition hover:decoration-(--accent)"
                >
                  Create account
                </Link>
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      <ProductStorySlider />
      <ContinuousMarquee />
      <SheryiansShowcase />
    </>
  );
};

export default Login;
