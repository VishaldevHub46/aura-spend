import { Link } from "react-router";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  FileSpreadsheet,
  PieChart,
  ShieldCheck,
} from "lucide-react";
import { ContinuousMarquee } from "../components/ContinuousMarquee";
import { ProductSnapshotCard } from "../components/ProductSnapshotCard";
import { ProductStorySlider } from "../components/ProductStorySlider";
import { SheryiansShowcase } from "../components/SheryiansShowcase";
import { SmoothKineticLine } from "../components/SmoothHeroText";

const HERO_PILLARS = [
  {
    icon: ShieldCheck,
    title: "Protected Vault",
    detail: "Dashboard stays gated behind sign-in",
  },
  {
    icon: PieChart,
    title: "Live Category Caps",
    detail: "Real-time burn & limit alerts",
  },
  {
    icon: FileSpreadsheet,
    title: "Audit CSV Export",
    detail: "Clean ledger statements on demand",
  },
] as const;

/**
 * Editorial private-finance Hero paired with interactive WebGL 3D depth
 * and live Cashflow Snapshot specimen — clean hierarchy without cluttered index codes.
 */
const Home = () => {
  return (
    <>
      <section
        id="hero-stage"
        className="mx-auto max-w-7xl px-5 pt-10 pb-16 sm:px-8 sm:pt-14 lg:pt-16 lg:pb-24"
      >
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Clean Editorial Typography & Actions */}
          <div className="min-w-0 space-y-7 lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2.5 rounded-full border border-(--border-hairline) bg-(--bg-elevated)/92 px-3.5 py-1.5 shadow-xs"
            >
              <span className="h-2 w-2 rounded-full bg-(--accent)" />
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-(--text-secondary)">
                Private Capital Ledger
              </span>
            </motion.div>

            <h1 className="font-machina text-[36px] leading-[1.06] font-normal tracking-[-0.025em] text-(--text-primary) sm:text-[54px] sm:leading-[1.04] lg:text-[64px] lg:leading-[1.03] lg:tracking-[-0.03em]">
              <SmoothKineticLine text="Private wealth clarity," delay={0.04} />
              <br />
              <SmoothKineticLine
                text="sculpted for every rupee."
                accentWord="rupee"
                delay={0.2}
              />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.36,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="max-w-xl font-manrope text-base leading-relaxed font-light text-(--text-secondary) sm:text-xl sm:leading-[1.6]"
            >
              Record outflows in seconds, govern category ceilings early, and
              monitor live cashflow velocity inside a protected workspace.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.48,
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
                  className="group inline-flex items-center gap-2.5 rounded-lg bg-(--accent-solid) px-7 py-3.5 font-machina text-[15px] font-bold tracking-[0.01em] text-(--accent-ink) transition-colors hover:bg-(--accent-solid-hover)"
                >
                  <span>Login to Vault</span>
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
                  className="group inline-flex items-center gap-1.5 rounded-lg border border-(--border-hairline) bg-(--bg-elevated) px-6 py-3.5 font-machina text-[15px] font-bold tracking-[0.01em] text-(--text-primary) shadow-xs transition-colors hover:border-(--border-strong) hover:bg-(--bg-subtle)"
                >
                  <span>Create Account</span>
                  <ArrowUpRight className="h-4 w-4 text-(--accent) transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </motion.div>
            </motion.div>

            {/* Clean Matte Proof Pillars (Zero numeric index clutter) */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.6,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3"
            >
              {HERO_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="rounded-xl border border-(--border-hairline) bg-(--bg-elevated)/90 p-4 shadow-xs transition-colors hover:border-(--border-strong)"
                  >
                    <div className="flex items-center gap-2 text-(--accent)">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="font-machina text-xs font-semibold tracking-tight text-(--text-primary)">
                        {pillar.title}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-(--text-muted)">
                      {pillar.detail}
                    </p>
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* Right: Crisp Matte Cashflow Specimen */}
          <div className="min-w-0 lg:col-span-5">
            <ProductSnapshotCard />
          </div>
        </div>
      </section>

      <ProductStorySlider />
      <ContinuousMarquee />
      <SheryiansShowcase />
    </>
  );
};

export default Home;
