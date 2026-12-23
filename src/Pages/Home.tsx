import { Link } from "react-router";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";
import { ContinuousMarquee } from "../components/ContinuousMarquee";
import { ProductSnapshotCard } from "../components/ProductSnapshotCard";
import { ProductStorySlider } from "../components/ProductStorySlider";
import { SheryiansShowcase } from "../components/SheryiansShowcase";
import { SmoothKineticLine } from "../components/SmoothHeroText";

/**
 * Exclusive public landing page for AuraSpend.
 */
const Home = () => {
  return (
    <>
      <section
        id="hero-stage"
        className="mx-auto max-w-7xl px-5 pt-10 pb-16 sm:px-8 sm:pt-14 lg:pt-16"
      >
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Neue Machina + Manrope 300 Hero */}
          <div className="min-w-0 space-y-7 lg:col-span-7">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-(--border-hairline) bg-(--bg-elevated) px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-(--text-secondary)">
              <span className="h-1.5 w-1.5 rounded-full bg-(--accent)" />
              <span>Private Banking Expense Ledger</span>
            </div>

            <h1 className="font-machina text-[42px] leading-[46px] font-normal tracking-[-1px] text-(--text-primary) sm:text-[58px] sm:leading-[62px] lg:text-[77px] lg:leading-[82px] lg:tracking-[-1.92px]">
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
              className="max-w-xl font-manrope text-base leading-relaxed font-light text-(--text-secondary) sm:text-lg"
            >
              AuraSpend unites rapid expense logging, disciplined category
              ceilings, and real-time cashflow telemetry inside a warm obsidian
              ledger.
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
                  className="group inline-flex items-center gap-2.5 rounded-full bg-(--accent-solid) px-7 py-3.5 text-sm font-semibold text-(--accent-ink) transition-colors hover:bg-(--accent-solid-hover)"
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
                  className="group inline-flex items-center gap-1.5 rounded-full border border-(--border-hairline) bg-(--bg-elevated) px-6 py-3.5 text-sm font-medium text-(--text-primary) transition-colors hover:border-(--border-strong) hover:bg-(--bg-subtle)"
                >
                  <span>Open Account</span>
                  <ArrowUpRight className="h-4 w-4 text-(--accent) transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </motion.div>
            </motion.div>

            <div className="flex items-center gap-2.5 pt-1 text-xs text-(--text-muted)">
              <ShieldCheck className="h-4 w-4 text-(--accent)" />
              <span>
                Protected workspace · Internal dashboard unlocks only after
                sign-in
              </span>
            </div>
          </div>

          {/* Right: Live Cashflow Specimen */}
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
