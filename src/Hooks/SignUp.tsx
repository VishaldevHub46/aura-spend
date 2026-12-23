import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { motion } from "motion/react";
import { ArrowRight, Check, Lock, Mail, User } from "lucide-react";
import { useAppSession } from "../context/sessionStore";
import { signUpSchema } from "../lib/validation";

const EASE_LUXURY: [number, number, number, number] = [0.22, 1, 0.36, 1];

const ONBOARDING_POINTS = [
  {
    title: "30-second vault setup",
    detail:
      "Begin immediately with calibrated category ceilings and integer rupee precision.",
  },
  {
    title: "Real-time burn velocity",
    detail:
      "Track spending pace before month-end surprises reach your reserve.",
  },
  {
    title: "Protected workspace",
    detail:
      "Private dashboard views stay hidden until your credentials unlock them.",
  },
];

/**
 * Zod-validated account creation page matching the Champagne-Obsidian design system.
 */
const SignUp = () => {
  const navigate = useNavigate();
  const { signup } = useAppSession();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
  }>({});

  const handleSubmit = (event: FormEvent) => {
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
    signup(parsed.data.fullName, parsed.data.email);
    navigate("/dashboard");
  };

  return (
    <section className="mx-auto max-w-7xl px-5 pt-10 pb-24 sm:px-8 sm:pt-16">
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EASE_LUXURY }}
          className="space-y-8 lg:col-span-7"
        >
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--text-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              <span>Private Onboarding</span>
            </div>

            <h1 className="text-[2.6rem] leading-[1.02] font-medium tracking-[-0.035em] text-[var(--text-primary)] sm:text-6xl">
              Establish{" "}
              <span className="font-serif italic font-normal text-[var(--accent)]">
                disciplined
              </span>{" "}
              cashflow from day one.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              Open your private AuraSpend ledger in seconds and monitor daily
              spend, retainers, and monthly reserves with complete clarity.
            </p>
          </div>

          <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {ONBOARDING_POINTS.map((item) => (
              <div key={item.title} className="flex items-start gap-4 py-4">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <div>
                  <h2 className="text-sm font-medium text-[var(--text-primary)]">
                    {item.title}
                  </h2>
                  <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.08, ease: EASE_LUXURY }}
          className="lg:col-span-5"
        >
          <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 shadow-[inset_0_1px_0_rgba(212,175,106,0.16),0_32px_80px_-28px_rgba(0,0,0,0.75)] backdrop-blur-2xl sm:p-8">
            <div className="space-y-1.5">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[var(--accent)]">
                Create Account
              </p>
              <h2 className="text-2xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
                Open your ledger
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Private access for personal cashflow tracking.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Full name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Alex Mercer"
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
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-2.5 pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent)] focus:bg-[var(--bg-elevated)] focus:outline-none"
                  />
                </div>
                {fieldErrors.fullName && (
                  <p role="alert" className="text-xs text-[var(--danger)]">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    id="signup-email"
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
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    id="signup-password"
                    type="password"
                    autoComplete="new-password"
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
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-2.5 pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent)] focus:bg-[var(--bg-elevated)] focus:outline-none"
                  />
                </div>
                {fieldErrors.password && (
                  <p role="alert" className="text-xs text-[var(--danger)]">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="group mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-solid)] px-5 py-3 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-solid-hover)]"
              >
                <span>Open my ledger</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </motion.button>
            </form>

            <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
              Already have a vault?{" "}
              <Link
                to="/login"
                className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 transition hover:decoration-[var(--accent)]"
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
