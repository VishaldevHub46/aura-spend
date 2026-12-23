import { Check } from "lucide-react";
import { AuthPortal } from "../components/AuthPortal";
import { SmoothKineticLine } from "../components/SmoothHeroText";

const ONBOARDING_POINTS = [
  {
    title: "Strict account-first access",
    detail:
      "Only registered ledger accounts can sign in and unlock private workspace telemetry.",
  },
  {
    title: "Confidential session masking",
    detail:
      "Personal details remain completely private behind a minimal post-login handle.",
  },
  {
    title: "Persistent balance & caps",
    detail:
      "Recorded transactions and dashboard preferences stay saved across page reloads.",
  },
];

/**
 * Account creation route sharing the dual Sign In / Create Account portal.
 */
const SignUp = () => {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-10 pb-24 sm:px-8 sm:pt-16">
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="min-w-0 space-y-8 lg:col-span-7">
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
              Create your private AuraSpend account first so only verified
              sessions can unlock dashboard telemetry and preferences.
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

        <div className="min-w-0 lg:col-span-5">
          <AuthPortal initialMode="signup" />
        </div>
      </div>
    </section>
  );
};

export default SignUp;
