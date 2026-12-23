import type { MouseEvent } from "react";
import { Link } from "react-router";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";
import { ContinuousMarquee } from "../components/ContinuousMarquee";
import { ProductSnapshotCard } from "../components/ProductSnapshotCard";
import { ProductStorySlider } from "../components/ProductStorySlider";
import { SheryiansShowcase } from "../components/SheryiansShowcase";
import { SmoothKineticLine } from "../components/SmoothHeroText";

const HERO_INDEX_CELLS = [
  { code: "01 / Access", label: "Vault Gated" },
  { code: "02 / Privacy", label: "Masked Alias" },
  { code: "03 / Export", label: "CSV & Audit Ready" },
] as const;

/**
 * Swiss / International Grid public landing page with coordinated mouse-hover motion.
 */
const Home = () => {
  const heroMouseX = useMotionValue(0);
  const heroMouseY = useMotionValue(0);
  const specimenShiftX = useSpring(
    useTransform(heroMouseX, [-0.5, 0.5], [-8, 8]),
    { stiffness: 120, damping: 24 }
  );
  const specimenShiftY = useSpring(
    useTransform(heroMouseY, [-0.5, 0.5], [-6, 6]),
    { stiffness: 120, damping: 24 }
  );

  const handleHeroMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    heroMouseX.set((event.clientX - rect.left) / rect.width - 0.5);
    heroMouseY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const handleHeroLeave = () => {
    heroMouseX.set(0);
    heroMouseY.set(0);
  };

  return (
    <>
      <section
        id="hero-stage"
        onMouseMove={handleHeroMove}
        onMouseLeave={handleHeroLeave}
        className="mx-auto max-w-7xl px-5 pt-8 pb-16 sm:px-8 sm:pt-12 lg:pb-24"
      >
        {/* Swiss Typographic Top Coordinate Rule */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-y border-(--border-hairline) py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-muted)">
          <div className="flex items-center gap-3">
            <span className="h-1.5 w-1.5 bg-(--accent)" />
            <span className="text-(--text-primary)">
              01 / AuraSpend Private Ledger
            </span>
          </div>
          <div className="flex items-center gap-6">
            <span>Grid · International 12-Col</span>
            <span className="hidden sm:inline">Telemetry · Real-Time</span>
          </div>
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Neue Machina + Manrope 300 Hero */}
          <div className="min-w-0 space-y-8 lg:col-span-7">
            <h1 className="font-machina text-[44px] leading-[48px] font-normal tracking-[-1px] text-(--text-primary) sm:text-[60px] sm:leading-[64px] lg:text-[77px] lg:leading-[82px] lg:tracking-[-1.92px]">
              <SmoothKineticLine text="Private wealth clarity," delay={0.05} />
              <br />
              <SmoothKineticLine
                text="sculpted for every rupee."
                accentWord="rupee"
                delay={0.22}
              />
            </h1>

            <p className="font-manrope text-[26px] leading-[32px] font-light text-(--text-primary) sm:text-[40px] sm:leading-[44px] lg:text-[61px] lg:leading-[61px]">
              <SmoothKineticLine
                text="Zero clutter. Live cashflow."
                accentWord="cashflow"
                delay={0.45}
              />
            </p>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.65,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="max-w-xl border-l border-(--border-strong) pl-5 font-manrope text-base leading-relaxed font-light text-(--text-secondary) sm:text-lg"
            >
              AuraSpend unites rapid expense logging, disciplined category
              ceilings, and real-time cashflow telemetry inside a structured
              private ledger.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.78,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 460, damping: 28 }}
              >
                <Link
                  to="/login"
                  className="group inline-flex items-center gap-2.5 rounded-lg bg-(--accent-solid) px-7 py-3.5 text-sm font-semibold text-(--accent-ink) transition-colors hover:bg-(--accent-solid-hover)"
                >
                  <span className="inline-block transition-transform duration-200 group-hover:-translate-x-0.5">
                    Enter Client Vault
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </motion.div>

              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 460, damping: 28 }}
              >
                <Link
                  to="/signup"
                  className="group inline-flex items-center gap-1.5 rounded-lg border border-(--border-hairline) bg-(--bg-elevated) px-6 py-3.5 text-sm font-medium text-(--text-primary) transition-colors hover:border-(--border-strong) hover:bg-(--bg-subtle)"
                >
                  <span>Open Account</span>
                  <ArrowUpRight className="h-4 w-4 text-(--accent) transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </motion.div>
            </motion.div>

            {/* Interactive Swiss 3-Column Index Strip */}
            <div className="grid grid-cols-3 border-t border-(--border-hairline) pt-5">
              {HERO_INDEX_CELLS.map((cell, idx) => (
                <motion.div
                  key={cell.code}
                  whileHover={{ y: -3 }}
                  transition={{ type: "spring", stiffness: 380, damping: 24 }}
                  className={`${
                    idx > 0
                      ? "border-l border-(--border-hairline) pl-4"
                      : ""
                  } pr-3`}
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-(--text-muted)">
                    {cell.code}
                  </p>
                  <p className="mt-1 text-sm font-medium text-(--text-primary)">
                    {cell.label}
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="flex items-center gap-2.5 text-xs text-(--text-muted)">
              <ShieldCheck className="h-4 w-4 text-(--accent)" />
              <span>
                Protected workspace · Internal dashboard unlocks only after
                registered sign-in
              </span>
            </div>
          </div>

          {/* Right: Mouse-Parallax Matte Swiss Cashflow Specimen */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ x: specimenShiftX, y: specimenShiftY }}
            transition={{
              duration: 0.85,
              delay: 0.3,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="min-w-0 lg:col-span-5"
          >
            <ProductSnapshotCard />
          </motion.div>
        </div>
      </section>

      <ProductStorySlider />
      <ContinuousMarquee />
      <SheryiansShowcase />
    </>
  );
};

export default Home;
