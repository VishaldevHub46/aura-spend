import { Navigate } from "react-router";
import { AuthPortal } from "../components/AuthPortal";
import { ContinuousMarquee } from "../components/ContinuousMarquee";
import { ProductSnapshotCard } from "../components/ProductSnapshotCard";
import { ProductStorySlider } from "../components/ProductStorySlider";
import { SheryiansShowcase } from "../components/SheryiansShowcase";
import { SmoothKineticLine } from "../components/SmoothHeroText";
import { useAppSession } from "../context/sessionStore";

/**
 * Confidential Sign-In page featuring a dual Sign In / Create Account portal.
 * Redirects verified sessions (for example after clicking an email confirmation link) straight to the dashboard.
 */
const Login = () => {
  const { isAuthenticated, isAuthLoading } = useAppSession();

  if (!isAuthLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pt-10 pb-16 sm:px-8 sm:pt-14 lg:pt-16">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="min-w-0 space-y-7 lg:col-span-7">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-(--border-hairline) bg-(--bg-elevated) px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-(--text-secondary)">
              <span className="h-1.5 w-1.5 rounded-full bg-(--accent)" />
              <span>Aura Spend · Private Ledger</span>
            </div>

            <h1 className="font-editorial text-[32px] leading-[1.08] font-semibold tracking-[-0.025em] text-(--text-primary) sm:text-[54px] sm:leading-[1.04] lg:text-[66px] lg:leading-[1.02] lg:tracking-[-0.03em]">
              <SmoothKineticLine text="Command every" delay={0.05} />
              <br />
              <SmoothKineticLine
                text="rupee with calm."
                accentWord="rupee"
                delay={0.2}
              />
            </h1>

            <p className="font-machina text-[22px] leading-7 font-medium text-(--text-secondary) sm:text-[28px] sm:leading-9">
              <SmoothKineticLine
                text="Track. Cap. Forecast."
                accentWord="Forecast"
                delay={0.38}
              />
            </p>

            <ProductSnapshotCard />
          </div>

          <div className="min-w-0 lg:sticky lg:top-24 lg:col-span-5">
            <AuthPortal initialMode="login" />
          </div>
        </div>
      </section>

      <ProductStorySlider />
      <ContinuousMarquee />
      <SheryiansShowcase />
    </>
  );
};

export default Login;
