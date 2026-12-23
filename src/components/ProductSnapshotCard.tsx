import { useState, type MouseEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowDownRight } from "lucide-react";

type LensKey = "overview" | "retainers" | "discretionary";

interface LensData {
  label: string;
  figure: string;
  decimal: string;
  subtitle: string;
  delta: string;
  path: string;
  areaPath: string;
  bars: { name: string; spent: string; cap: string; percent: number }[];
}

const LENS_DATA: Record<LensKey, LensData> = {
  overview: {
    label: "Overview",
    figure: "₹38,580",
    decimal: ".00",
    subtitle: "Safe-to-Spend Reserve · 12 Days Left",
    delta: "16.4% under forecast",
    path: "M 0 90 C 48 82, 74 68, 114 70 C 154 72, 184 42, 226 46 C 268 50, 302 24, 344 22 C 378 20, 400 14, 420 11",
    areaPath:
      "M 0 90 C 48 82, 74 68, 114 70 C 154 72, 184 42, 226 46 C 268 50, 302 24, 344 22 C 378 20, 400 14, 420 11 L 420 116 L 0 116 Z",
    bars: [
      { name: "Housing & Retainers", spent: "₹24,500", cap: "₹32,000", percent: 76 },
      { name: "Private Dining & Travel", spent: "₹6,450", cap: "₹18,000", percent: 36 },
      { name: "Cloud & Subscriptions", spent: "₹4,290", cap: "₹12,000", percent: 36 },
    ],
  },
  retainers: {
    label: "Retainers",
    figure: "₹28,790",
    decimal: ".00",
    subtitle: "Scheduled Leases & Infrastructure",
    delta: "Locked for Dec cycle",
    path: "M 0 82 C 64 82, 98 62, 154 62 C 214 62, 244 44, 304 44 C 352 44, 386 30, 420 28",
    areaPath:
      "M 0 82 C 64 82, 98 62, 154 62 C 214 62, 244 44, 304 44 C 352 44, 386 30, 420 28 L 420 116 L 0 116 Z",
    bars: [
      { name: "Oberoi Residency", spent: "₹24,500", cap: "₹26,000", percent: 94 },
      { name: "Vercel + Supabase", spent: "₹4,290", cap: "₹6,000", percent: 72 },
      { name: "Wealth Custody Fee", spent: "₹0", cap: "₹5,000", percent: 0 },
    ],
  },
  discretionary: {
    label: "Living",
    figure: "₹8,630",
    decimal: ".00",
    subtitle: "Dining, Travel & Concierge Spend",
    delta: "21% leaner vs Nov",
    path: "M 0 98 C 46 92, 82 84, 130 68 C 178 52, 208 66, 258 46 C 306 28, 362 34, 420 16",
    areaPath:
      "M 0 98 C 46 92, 82 84, 130 68 C 178 52, 208 66, 258 46 C 306 28, 362 34, 420 16 L 420 116 L 0 116 Z",
    bars: [
      { name: "Chef's Table & Lounge", spent: "₹6,450", cap: "₹12,000", percent: 54 },
      { name: "Concierge Care", spent: "₹2,180", cap: "₹6,000", percent: 36 },
      { name: "Chauffeur & Flights", spent: "₹0", cap: "₹8,000", percent: 0 },
    ],
  },
};

/**
 * Interactive private-banking specimen with subtle 3D pointer tilt,
 * virtual obsidian metallic card, and Framer Motion cashflow curve.
 */
export function ProductSnapshotCard() {
  const [activeLens, setActiveLens] = useState<LensKey>("overview");
  const current = LENS_DATA[activeLens];

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [4, -4]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-5, 5]), {
    stiffness: 180,
    damping: 22,
  });

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
      className="relative overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 shadow-[inset_0_1px_0_rgba(212,175,106,0.16),0_32px_80px_-28px_rgba(0,0,0,0.75)] backdrop-blur-2xl sm:p-7"
    >
      {/* Brushed Gold Metallic Mini-Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-gradient-to-br from-[var(--bg-subtle-hover)] via-transparent to-[var(--accent-soft)] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-11 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-mono text-[10px] tracking-[0.18em] text-[var(--accent)]">
            0482
          </div>
          <div>
            <p className="text-xs font-semibold tracking-tight text-[var(--text-primary)]">
              AuraSpend Obsidian
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Private Reserve · INR
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Account lens"
          className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1"
        >
          {(Object.keys(LENS_DATA) as LensKey[]).map((key) => {
            const isSelected = activeLens === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveLens(key)}
                className={`relative rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  isSelected
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="snapshot-lens-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)]"
                  />
                )}
                <span className="relative z-10">{LENS_DATA[key].label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Headline Balance */}
      <div>
        <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
          {current.subtitle}
        </p>
        <div className="mt-2 flex flex-wrap items-baseline gap-3">
          <span className="font-serif text-4xl font-medium tracking-[-0.02em] tabular-nums text-[var(--text-primary)] sm:text-5xl">
            {current.figure}
            <span className="font-mono text-lg font-normal text-[var(--text-muted)]">
              {current.decimal}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent)]">
            <ArrowDownRight className="h-3 w-3" />
            {current.delta}
          </span>
        </div>
      </div>

      {/* Champagne-Gold SVG Cashflow Trajectory */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 pt-4 pb-2">
        <svg
          viewBox="0 0 420 116"
          className="h-28 w-full overflow-visible"
          role="img"
          aria-label="Private cashflow trajectory"
        >
          <defs>
            <linearGradient id="goldAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.32" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
          </defs>

          <line
            x1="0"
            y1="32"
            x2="420"
            y2="32"
            stroke="var(--border-hairline)"
            strokeDasharray="3 4"
          />
          <line
            x1="0"
            y1="72"
            x2="420"
            y2="72"
            stroke="var(--border-hairline)"
            strokeDasharray="3 4"
          />

          <motion.path
            key={`area-${activeLens}`}
            d={current.areaPath}
            fill="url(#goldAreaFill)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45 }}
          />
          <motion.path
            key={`line-${activeLens}`}
            d={current.path}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0.12, opacity: 0.5 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <div className="mt-1 flex justify-between font-mono text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
          <span>Day 01</span>
          <span>Day 10</span>
          <span>Day 20</span>
          <span>Cycle Close</span>
        </div>
      </div>

      {/* Category Ceilings */}
      <div className="mt-5 space-y-3">
        {current.bars.map((bar) => (
          <div key={bar.name} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--text-primary)]">
                {bar.name}
              </span>
              <span className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
                {bar.spent}{" "}
                <span className="text-[var(--text-muted)]">/ {bar.cap}</span>
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle-hover)]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${bar.percent}%` }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-[var(--accent-solid)] to-[var(--accent-bright)]"
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
