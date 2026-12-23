import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const PILLARS = [
  {
    index: "01",
    kicker: "Instant Ledger",
    title: "Frictionless daily capture",
    copy: "Record card spend, private retainers, and recurring bills in under three seconds—validated strictly and stored without clutter.",
  },
  {
    index: "02",
    kicker: "Bespoke Ceilings",
    title: "Disciplined category caps",
    copy: "Monitor housing, dining, subscriptions, and concierge limits through clean Chart.js telemetry before overspending compounds.",
  },
  {
    index: "03",
    kicker: "Cashflow Velocity",
    title: "One honest runway figure",
    copy: "Fixed commitments separate cleanly from discretionary outflow, surfacing your true safe-to-spend reserve every morning.",
  },
];

/**
 * GSAP + ScrollTrigger editorial showcase on solid #0c0c0c surfaces.
 */
export function ScrollStoryBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const balanceCounterRef = useRef<HTMLSpanElement>(null);
  const rateCounterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      if (ruleRef.current) {
        gsap.fromTo(
          ruleRef.current,
          { scaleX: 0.08 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top 80%",
              end: "top 25%",
              scrub: 0.9,
            },
          }
        );
      }

      gsap.from(".gsap-pillar-card", {
        y: 32,
        opacity: 0,
        duration: 0.85,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".gsap-pillar-grid",
          start: "top 82%",
          once: true,
        },
      });

      const metricsState = { volume: 0, velocity: 0 };
      gsap.to(metricsState, {
        volume: 284500,
        velocity: 34.2,
        duration: 1.4,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".gsap-metrics-strip",
          start: "top 85%",
          once: true,
        },
        onUpdate: () => {
          if (balanceCounterRef.current) {
            balanceCounterRef.current.textContent = `₹${Math.round(
              metricsState.volume
            ).toLocaleString("en-IN")}`;
          }
          if (rateCounterRef.current) {
            rateCounterRef.current.textContent = `${metricsState.velocity.toFixed(
              1
            )}%`;
          }
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="architecture"
      ref={sectionRef}
      aria-labelledby="auraspend-architecture-heading"
      className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
              Private Banking Architecture
            </p>
            <h2
              id="auraspend-architecture-heading"
              className="mt-3 font-machina text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[61px] lg:leading-[64px]"
            >
              Crafted like an{" "}
              <span className="text-[var(--accent)]">atelier ledger</span>,
              built for discipline.
            </h2>
          </div>

          <p className="max-w-sm font-manrope text-sm leading-relaxed font-light text-[var(--text-secondary)]">
            Every surface strips away decorative clutter to show where capital
            moved today and what remains safely intact.
          </p>
        </div>

        {/* GSAP Scrubbed Hairline */}
        <div className="mt-10 h-px w-full overflow-hidden bg-[var(--border-hairline)]">
          <div
            ref={ruleRef}
            className="h-full w-full origin-left bg-[var(--accent)]"
          />
        </div>

        {/* Scroll-Triggered Telemetry Strip */}
        <div className="gsap-metrics-strip mt-10 grid gap-6 border-b border-[var(--border-hairline)] pb-10 sm:grid-cols-3">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Tracked Quarterly Flow
            </p>
            <p className="mt-2 font-manrope text-4xl font-light tabular-nums text-[var(--text-primary)]">
              <span ref={balanceCounterRef}>₹2,84,500</span>
            </p>
          </div>
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Average Savings Velocity
            </p>
            <p className="mt-2 font-manrope text-4xl font-light tabular-nums text-[var(--accent)]">
              <span ref={rateCounterRef}>34.2%</span>
            </p>
          </div>
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Precision Validation
            </p>
            <p className="mt-2 font-manrope text-4xl font-light text-[var(--text-primary)]">
              Zero <span className="text-[var(--text-secondary)]">drift</span>
            </p>
          </div>
        </div>

        {/* Staggered Pillars */}
        <div className="gsap-pillar-grid mt-12 grid gap-8 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.index}
              className="gsap-pillar-card group border-l border-[var(--border-hairline)] pl-6 transition-colors hover:border-[var(--accent)]"
            >
              <div className="flex items-baseline justify-between">
                <span className="font-machina text-3xl text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent)]">
                  {pillar.index}
                </span>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  {pillar.kicker}
                </span>
              </div>
              <h3 className="mt-5 font-machina text-xl font-normal tracking-tight text-[var(--text-primary)]">
                {pillar.title}
              </h3>
              <p className="mt-2.5 font-manrope text-sm leading-relaxed font-light text-[var(--text-secondary)]">
                {pillar.copy}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
