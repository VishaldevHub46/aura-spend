import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { motion } from "motion/react";
import { ArrowRight, Check, Lock, Mail, User } from "lucide-react";
import { GoogleAuthButton } from "../components/GoogleAuthButton";
import { SmoothKineticLine } from "../components/SmoothHeroText";
import { useAppSession } from "../context/sessionStore";
import { signUpSchema } from "../lib/validation";

const ONBOARDING_POINTS = [
  {
    title: "Salted PBKDF2-SHA256 registration",
    detail:
      "Credentials are derived via 120,000-iteration PBKDF2 hashes; raw emails and passwords are never stored in browser storage.",
  },
  {
    title: "Opaque short vault handle",
    detail:
      "Once authenticated, your Gmail stays hidden and only a random short vault code (e.g. AX-42) represents your active session.",
  },
  {
    title: "Strict account-first protection",
    detail:
      "Sign-in strictly blocks unregistered accounts and locks repeated invalid attempts automatically.",
  },
];

/**
 * Zod-validated account creation page assigning short opaque handles and PBKDF2 storage.
 */
const SignUp = () => {
  const navigate = useNavigate();
  const { colorMode, signup, authenticateWithGoogle } = useAppSession();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    form?: string;
  }>({});

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = signUpSchema.safeParse({ fullName, email, password });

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
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    const result = await signup(parsed.data.email, parsed.data.password);
    setIsSubmitting(false);

    if (!result.ok) {
      setFieldErrors({ form: result.error });
      return;
    }
    navigate("/dashboard");
  };

  const handleGoogleRegister = async (jwt: string) => {
    setFieldErrors({});
    setIsSubmitting(true);
    const result = await authenticateWithGoogle(jwt, "signup", true);
    setIsSubmitting(false);

    if (!result.ok) {
      setFieldErrors({ form: result.error });
      return;
    }
    navigate("/dashboard");
  };

  return (
    <section className="mx-auto max-w-7xl px-5 pt-10 pb-24 sm:px-8 sm:pt-16">
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="min-w-0 space-y-8 lg:col-span-7">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-(--border-hairline) bg-(--bg-elevated) px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-(--text-secondary)">
              <span className="h-1.5 w-1.5 rounded-full bg-(--accent)" />
              <span>Private Vault Onboarding</span>
            </div>

            <h1 className="font-machina text-[40px] leading-[44px] font-normal tracking-[-1px] text-(--text-primary) sm:text-[56px] sm:leading-[60px] lg:text-[77px] lg:leading-[82px] lg:tracking-[-1.92px]">
              <SmoothKineticLine text="Establish calm" delay={0.05} />
              <br />
              <SmoothKineticLine
                text="cashflow today."
                accentWord="cashflow"
                delay={0.2}
              />
            </h1>

            <p className="max-w-xl font-manrope text-base leading-relaxed font-light text-(--text-secondary) sm:text-lg">
              Create your encrypted AuraSpend account first so only verified
              vault sessions can unlock dashboard telemetry and preferences.
            </p>
          </div>

          <div className="divide-y divide-(--border-hairline) border-y border-(--border-hairline)">
            {ONBOARDING_POINTS.map((item) => (
              <div key={item.title} className="flex items-start gap-4 py-4">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-(--accent-soft) text-(--accent)">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <div>
                  <h2 className="text-sm font-medium text-(--text-primary)">
                    {item.title}
                  </h2>
                  <p className="mt-0.5 font-manrope text-sm font-light text-(--text-secondary)">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.7,
            delay: 0.15,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="min-w-0 lg:col-span-5"
        >
          <div className="rounded-xl border border-(--border-hairline) bg-(--bg-card) p-6 sm:p-8">
            <div className="space-y-1.5">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-(--accent)">
                Create Account
              </p>
              <h2 className="font-machina text-2xl font-normal tracking-tight text-(--text-primary)">
                Register client vault
              </h2>
              <p className="font-manrope text-sm font-light text-(--text-secondary)">
                Assigns an unrelated short handle (your email stays private after login).
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-medium text-(--text-secondary)"
                >
                  Account setup label (private, never displayed)
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Personal Treasury"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (fieldErrors.fullName) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          fullName: undefined,
                        }));
                      }
                    }}
                    className="w-full rounded-xl border border-(--border-hairline) bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-muted) transition focus:border-(--accent) focus:outline-none"
                  />
                </div>
                {fieldErrors.fullName && (
                  <p role="alert" className="text-xs text-(--danger)">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-medium text-(--text-secondary)"
                >
                  Email address (hashed in storage)
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
                  <input
                    id="signup-email"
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
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-medium text-(--text-secondary)"
                >
                  Strong password (8+ chars, A-Z, a-z, 0-9)
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
                  <input
                    id="signup-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Minimum 8 chars with number & mixed case"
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
                    className="w-full rounded-xl border border-(--border-hairline) bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-muted) transition focus:border-(--accent) focus:outline-none"
                  />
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

              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 460, damping: 28 }}
                className="group mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-(--accent-solid) px-5 py-3 text-sm font-semibold text-(--accent-ink) transition-colors hover:bg-(--accent-solid-hover) disabled:opacity-60"
              >
                <span>
                  {isSubmitting ? "Creating vault…" : "Create encrypted ledger"}
                </span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </motion.button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-(--border-hairline)" />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-(--text-muted)">
                or Register with Google
              </span>
              <div className="h-px flex-1 bg-(--border-hairline)" />
            </div>

            <GoogleAuthButton
              mode="signup"
              colorMode={colorMode}
              onCredential={handleGoogleRegister}
            />

            <p className="mt-6 text-center text-xs text-(--text-secondary)">
              Already registered a vault?{" "}
              <Link
                to="/login"
                className="font-medium text-(--accent) underline decoration-(--accent)/40 underline-offset-4 transition hover:decoration-(--accent)"
              >
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default SignUp;
