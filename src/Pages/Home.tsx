import { Link } from "react-router";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";
import { ContinuousMarquee } from "../components/ContinuousMarquee";
import { ProductSnapshotCard } from "../components/ProductSnapshotCard";
import { ProductStorySlider } from "../components/ProductStorySlider";
import { SheryiansShowcase } from "../components/SheryiansShowcase";
import { SmoothKineticLine } from "../components/SmoothHeroText";

/**
 * Swiss / International Grid public landing page for AuraSpend.
 */
const Home = () => {
  return (
    <>
      <section
        id="hero-stage"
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

            {/* Swiss 3-Column Index Strip */}
            <div className="grid grid-cols-3 border-t border-(--border-hairline) pt-5">
              <div className="pr-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-(--text-muted)">
                  01 / Access
                </p>
                <p className="mt-1 text-sm font-medium text-(--text-primary)">
                  Vault Gated
                </p>
              </div>
              <div className="border-l border-(--border-hairline) px-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-(--text-muted)">
                  02 / Sync
                </p>
                <p className="mt-1 text-sm font-medium text-(--text-primary)">
                  Persistent State
                </p>
              </div>
              <div className="border-l border-(--border-hairline) pl-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-(--text-muted)">
                  03 / Export
                </p>
                <p className="mt-1 text-sm font-medium text-(--text-primary)">
                  CSV & Audit Ready
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-(--text-muted)">
              <ShieldCheck className="h-4 w-4 text-(--accent)" />
              <span>
                Protected workspace · Internal dashboard unlocks only after
                sign-in
              </span>
            </div>
          </div>

          {/* Right: Crisp Matte Swiss Cashflow Specimen */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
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
