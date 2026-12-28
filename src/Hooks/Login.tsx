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
              <span>AuraSpend · Private Ledger</span>
            </div>

            <h1 className="font-machina text-[40px] leading-11 font-normal tracking-[-1px] text-(--text-primary) sm:text-[56px] sm:leading-15 lg:text-[77px] lg:leading-20.5 lg:tracking-[-1.92px]">
              <SmoothKineticLine text="Command every" delay={0.05} />
              <br />
              <SmoothKineticLine
                text="rupee with calm."
                accentWord="rupee"
                delay={0.2}
              />
            </h1>

            <p className="font-manrope text-[26px] leading-8 font-light text-(--text-secondary) sm:text-[38px] sm:leading-10 lg:text-[61px] lg:leading-15.25">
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
