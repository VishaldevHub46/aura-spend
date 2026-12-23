import { useEffect, useRef } from "react";
import { Link } from "react-router";
import gsap from "gsap";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";
import { ProductSnapshotCard } from "../components/ProductSnapshotCard";
import { ScrollStoryBand } from "../components/ScrollStoryBand";

/**
 * Exclusive public landing page for AuraSpend.
 * Exposes only the luxury hero, live interactive cashflow specimen,
 * GSAP scroll-choreographed architecture band, and auth entry points.
 */
const Home = () => {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = heroRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.from(".gsap-hero-eyebrow", { y: 16, opacity: 0, duration: 0.7 })
        .from(
          ".gsap-hero-line",
          { yPercent: 115, opacity: 0, duration: 0.9, stagger: 0.1 },
          "-=0.45"
        )
        .from(
          ".gsap-hero-copy",
          { y: 18, opacity: 0, duration: 0.75 },
          "-=0.55"
        )
        .from(
          ".gsap-hero-cta",
          { y: 14, opacity: 0, duration: 0.65 },
          "-=0.5"
        )
        .from(
          ".gsap-hero-stage",
          { y: 26, opacity: 0, scale: 0.985, duration: 0.95 },
          "-=0.75"
        );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <section
        id="hero-stage"
        ref={heroRef}
        className="mx-auto max-w-7xl px-5 pt-12 pb-20 sm:px-8 sm:pt-16 lg:pt-20"
      >
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Luxury Editorial Hero */}
          <div className="space-y-8 lg:col-span-6">
            <div className="gsap-hero-eyebrow inline-flex items-center gap-2.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--text-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              <span>Private Banking Expense Ledger</span>
            </div>

            <h1 className="text-[2.85rem] leading-[0.98] font-medium tracking-[-0.035em] text-[var(--text-primary)] sm:text-6xl lg:text-[4.5rem]">
              <span className="block overflow-hidden pb-1">
                <span className="gsap-hero-line block">
                  Private wealth clarity,
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="gsap-hero-line block">
                  sculpted for{" "}
                  <span className="font-serif italic font-normal text-[var(--accent)]">
                    every rupee.
                  </span>
                </span>
              </span>
            </h1>

            <p className="gsap-hero-copy max-w-lg text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              AuraSpend unites effortless expense logging, bespoke category
              ceilings, and real-time cashflow forecasting inside an obsidian
              interface crafted without spreadsheet clutter.
            </p>

            <div className="gsap-hero-cta flex flex-wrap items-center gap-3.5 pt-1">
              <motion.div whileHover={{ scale: 1.015 }} whileTap={{ scale: 0.985 }}>
                <Link
                  to="/login"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[var(--accent-solid)] px-7 py-3.5 text-sm font-semibold text-[var(--accent-ink)] shadow-[0_12px_32px_-10px_rgba(212,175,106,0.45)] transition hover:bg-[var(--accent-solid-hover)]"
                >
                  <span>Enter Client Vault</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.015 }} whileTap={{ scale: 0.985 }}>
                <Link
                  to="/signup"
                  className="group inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-6 py-3.5 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle-hover)]"
                >
                  <span>Open Account</span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--accent)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </motion.div>
            </div>

            <div className="gsap-hero-cta flex items-center gap-2.5 pt-1 text-xs text-[var(--text-muted)]">
              <ShieldCheck className="h-4 w-4 text-[var(--accent)]" />
              <span>
                Strict client-only access · Workspace stays private until signed
                in
              </span>
            </div>
          </div>

          {/* Right: Interactive Private Card & Trajectory */}
          <div className="gsap-hero-stage lg:col-span-6">
            <ProductSnapshotCard />
          </div>
        </div>
      </section>

      <ScrollStoryBand />
    </>
  );
};

export default Home;
