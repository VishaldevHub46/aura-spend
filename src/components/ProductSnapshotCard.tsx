import { useMemo, useState, type MouseEvent } from "react";
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowDownRight } from "lucide-react";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip
);

type LensKey = "overview" | "retainers" | "living";

interface LensData {
  label: string;
  figure: string;
  decimal: string;
  subtitle: string;
  delta: string;
  labels: string[];
  points: number[];
  bars: { name: string; spent: string; cap: string; percent: number }[];
}

const LENS_DATA: Record<LensKey, LensData> = {
  overview: {
    label: "Overview",
    figure: "₹38,580",
    decimal: ".00",
    subtitle: "Safe-to-Spend Reserve · 12 Days Left",
    delta: "16.4% under forecast",
    labels: ["D01", "D05", "D10", "D15", "D20", "D25", "Close"],
    points: [6200, 14800, 18900, 24500, 29400, 34100, 37420],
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
    labels: ["D01", "D05", "D10", "D15", "D20", "D25", "Close"],
    points: [24500, 24500, 26790, 26790, 28790, 28790, 28790],
    bars: [
      { name: "Oberoi Residency", spent: "₹24,500", cap: "₹26,000", percent: 94 },
      { name: "Vercel + Supabase", spent: "₹4,290", cap: "₹6,000", percent: 72 },
      { name: "Wealth Custody Fee", spent: "₹0", cap: "₹5,000", percent: 0 },
    ],
  },
  living: {
    label: "Living",
    figure: "₹8,630",
    decimal: ".00",
    subtitle: "Dining, Travel & Concierge Spend",
    delta: "21% leaner vs Nov",
    labels: ["D01", "D05", "D10", "D15", "D20", "D25", "Close"],
    points: [1200, 2400, 3850, 5100, 6450, 7400, 8630],
    bars: [
      { name: "Chef's Table & Lounge", spent: "₹6,450", cap: "₹12,000", percent: 54 },
      { name: "Concierge Care", spent: "₹2,180", cap: "₹6,000", percent: 36 },
      { name: "Chauffeur & Flights", spent: "₹0", cap: "₹8,000", percent: 0 },
    ],
  },
};

/**
 * Interactive live cashflow specimen embedded in the Landing & Login Hero.
 */
export function ProductSnapshotCard() {
  const [activeLens, setActiveLens] = useState<LensKey>("overview");
  const current = LENS_DATA[activeLens];

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [3.5, -3.5]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-4.5, 4.5]), {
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

  const chartData = useMemo<ChartData<"line">>(
    () => ({
      labels: current.labels,
      datasets: [
        {
          label: "Cumulative Outflow",
          data: current.points,
          borderColor: "#d6aa84",
          backgroundColor: "rgba(214, 170, 132, 0.14)",
          borderWidth: 2,
          tension: 0.36,
          fill: true,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: "#d6aa84",
          pointBorderColor: "#0b0a09",
          pointBorderWidth: 1.5,
        },
      ],
    }),
    [current]
  );

  const chartOptions = useMemo<ChartOptions<"line">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#141311",
          titleColor: "#b5afa6",
          bodyColor: "#ffffff",
          borderColor: "#272420",
          borderWidth: 1,
          padding: 10,
          displayColors: false,
          callbacks: {
            label: (ctx) => {
              const val = typeof ctx.parsed.y === "number" ? ctx.parsed.y : 0;
              return `₹${val.toLocaleString("en-IN")}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: "#7b756d",
            font: { family: "JetBrains Mono", size: 10 },
          },
        },
        y: {
          grid: { color: "rgba(236,226,212,0.06)" },
          border: { display: false },
          ticks: {
            color: "#7b756d",
            maxTicksLimit: 4,
            font: { family: "JetBrains Mono", size: 10 },
            callback: (val) => `₹${Math.round(Number(val) / 1000)}k`,
          },
        },
      },
    }),
    []
  );

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
      className="relative overflow-hidden rounded-3xl border border-(--border-hairline) bg-(--bg-card) p-6 shadow-2xl backdrop-blur-xl sm:p-7"
    >
      {/* Top Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-(--border-hairline) bg-(--bg-elevated) px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-11 items-center justify-center rounded-md border border-(--border-strong) bg-(--bg-canvas) font-mono text-[10px] tracking-[0.18em] text-(--accent)">
            0482
          </div>
          <div>
            <p className="font-machina text-xs font-normal tracking-tight text-(--text-primary)">
              AuraSpend Obsidian
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-(--text-muted)">
              Private Reserve · INR
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Account lens"
          className="inline-flex rounded-full border border-(--border-hairline) bg-(--bg-canvas) p-1"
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
                    ? "text-(--text-primary)"
                    : "text-(--text-secondary) hover:text-(--text-primary)"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="snapshot-lens-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full border border-(--border-hairline) bg-(--bg-subtle-hover)"
                  />
                )}
                <span className="relative z-10">{LENS_DATA[key].label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Balance Header */}
      <div>
        <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-(--text-muted)">
          {current.subtitle}
        </p>
        <div className="mt-2 flex flex-wrap items-baseline gap-3">
          <span className="font-manrope text-4xl font-light tracking-tight tabular-nums text-(--text-primary) sm:text-5xl">
            {current.figure}
            <span className="font-mono text-lg font-normal text-(--text-muted)">
              {current.decimal}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-(--border-hairline) bg-(--accent-soft) px-2.5 py-0.5 font-mono text-[11px] font-medium text-(--accent)">
            <ArrowDownRight className="h-3 w-3" />
            {current.delta}
          </span>
        </div>
      </div>

      {/* Live Cashflow Curve */}
      <div className="mt-5 h-36 rounded-2xl border border-(--border-hairline) bg-(--bg-elevated) p-3">
        <Line data={chartData} options={chartOptions} />
      </div>

      {/* Category Ceilings */}
      <div className="mt-5 space-y-3">
        {current.bars.map((bar) => (
          <div key={bar.name} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-(--text-primary)">
                {bar.name}
              </span>
              <span className="font-mono text-[11px] tabular-nums text-(--text-secondary)">
                {bar.spent}{" "}
                <span className="text-(--text-muted)">/ {bar.cap}</span>
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-(--bg-subtle)">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${bar.percent}%` }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-(--accent)"
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
