import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { motion } from "motion/react";
import { ArrowRight, Check, Lock, Mail, User } from "lucide-react";
import { SmoothKineticLine } from "../components/SmoothHeroText";
import { useAppSession } from "../context/sessionStore";
import { signUpSchema } from "../lib/validation";

const ONBOARDING_POINTS = [
  {
    title: "30-second vault setup",
    detail:
      "Begin immediately with calibrated category ceilings and integer rupee precision.",
  },
  {
    title: "Live cashflow telemetry",
    detail:
      "Track spending pace before month-end surprises reach your reserve.",
  },
  {
    title: "Persistent private workspace",
    detail:
      "Your login and recorded ledger entries persist seamlessly across refreshes.",
  },
];

/**
 * Zod-validated account creation page with local persistence and clean typography.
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
    signup(parsed.data.fullName, parsed.data.email, parsed.data.password);
    navigate("/dashboard");
  };

  return (
    <section className="mx-auto max-w-7xl px-5 pt-10 pb-24 sm:px-8 sm:pt-16">
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="space-y-8 lg:col-span-7">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-(--border-hairline) bg-(--bg-elevated) px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-(--text-secondary)">
              <span className="h-1.5 w-1.5 rounded-full bg-(--accent)" />
              <span>Private Onboarding</span>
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
              Open your private AuraSpend ledger in seconds and monitor daily
              spend, retainers, and monthly reserves with complete clarity.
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
          className="lg:col-span-5"
        >
          <div className="rounded-2xl border border-(--border-hairline) bg-(--bg-card) p-6 shadow-2xl backdrop-blur-xl sm:p-8">
            <div className="space-y-1.5">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-(--accent)">
                Create Account
              </p>
              <h2 className="font-machina text-2xl font-normal tracking-tight text-(--text-primary)">
                Open your ledger
              </h2>
              <p className="font-manrope text-sm font-light text-(--text-secondary)">
                Private access for personal cashflow tracking.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-medium text-(--text-secondary)"
                >
                  Full name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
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
                  Email address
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
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({ ...prev, email: undefined }));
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
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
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
                    className="w-full rounded-xl border border-(--border-hairline) bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-muted) transition focus:border-(--accent) focus:outline-none"
                  />
                </div>
                {fieldErrors.password && (
                  <p role="alert" className="text-xs text-(--danger)">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <motion.button
                type="submit"
                whileHover={{ y: -1, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 450, damping: 28 }}
                className="group relative mt-2 flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-(--accent-solid) px-5 py-3 text-sm font-semibold text-(--accent-ink) shadow-[0_10px_28px_-8px_rgba(212,175,106,0.45)] transition hover:bg-(--accent-solid-hover)"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                />
                <span className="relative z-10">Open my ledger</span>
                <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </motion.button>
            </form>

            <p className="mt-6 text-center text-xs text-(--text-secondary)">
              Already have a vault?{" "}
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
