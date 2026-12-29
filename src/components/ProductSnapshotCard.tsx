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
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react";
import { ArrowDownRight } from "lucide-react";
import { useAppSession } from "../context/sessionStore";
import { Progress } from "./ui/progress";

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
      {
        name: "Housing & Retainers",
        spent: "₹24,500",
        cap: "₹32,000",
        percent: 76,
      },
      {
        name: "Private Dining & Travel",
        spent: "₹6,450",
        cap: "₹18,000",
        percent: 36,
      },
      {
        name: "Cloud & Subscriptions",
        spent: "₹4,290",
        cap: "₹12,000",
        percent: 36,
      },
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
      {
        name: "Oberoi Residency",
        spent: "₹24,500",
        cap: "₹26,000",
        percent: 94,
      },
      {
        name: "Firebase + Google Auth",
        spent: "₹4,290",
        cap: "₹6,000",
        percent: 72,
      },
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
      {
        name: "Chef's Table & Lounge",
        spent: "₹6,450",
        cap: "₹12,000",
        percent: 54,
      },
      { name: "Concierge Care", spent: "₹2,180", cap: "₹6,000", percent: 36 },
      { name: "Chauffeur & Flights", spent: "₹0", cap: "₹8,000", percent: 0 },
    ],
  },
};

/**
 * Pixel-locked Swiss cashflow specimen adapting colors cleanly across Dark and Light themes.
 */
export function ProductSnapshotCard() {
  const { colorMode } = useAppSession();
  const [activeLens, setActiveLens] = useState<LensKey>("overview");
  const current = LENS_DATA[activeLens];

  const isLight = colorMode === "light";
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const hoverAlpha = useMotionValue(0);

  const spotX = useSpring(px, { stiffness: 200, damping: 26 });
  const spotY = useSpring(py, { stiffness: 200, damping: 26 });
  const spotOpacity = useSpring(hoverAlpha, { stiffness: 150, damping: 24 });

  const sheenDark = useMotionTemplate`radial-gradient(280px circle at ${spotX}px ${spotY}px, rgba(251, 146, 60, 0.06) 0%, transparent 75%)`;
  const sheenLight = useMotionTemplate`radial-gradient(280px circle at ${spotX}px ${spotY}px, rgba(184, 60, 12, 0.04) 0%, transparent 75%)`;

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    px.set(event.clientX - rect.left);
    py.set(event.clientY - rect.top);
    hoverAlpha.set(1);
  };

  const handleMouseLeave = () => {
    hoverAlpha.set(0);
  };

  const chartData = useMemo<ChartData<"line">>(
    () => ({
      labels: current.labels,
      datasets: [
        {
          label: "Cumulative Outflow",
          data: current.points,
          borderColor: isLight ? "#b83c0c" : "#fb923c",
          backgroundColor: isLight
            ? "rgba(184, 60, 12, 0.085)"
            : "rgba(251, 146, 60, 0.12)",
          borderWidth: 1.8,
          tension: 0.3,
          fill: true,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: isLight ? "#121214" : "#fb923c",
          pointBorderColor: isLight ? "#fcfcfb" : "#090807",
          pointBorderWidth: 1.5,
        },
      ],
    }),
    [current, isLight]
  );

  const chartOptions = useMemo<ChartOptions<"line">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isLight ? "#0f172a" : "#111114",
          titleColor: "#d4d4d8",
          bodyColor: "#f8fafc",
          borderColor: isLight ? "#27272a" : "#27272a",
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
            color: isLight ? "#52525b" : "#8b8b96",
            font: { family: "JetBrains Mono", size: 10 },
          },
        },
        y: {
          grid: {
            color: isLight
              ? "rgba(9, 9, 11, 0.07)"
              : "rgba(255, 255, 255, 0.07)",
          },
          border: { display: false },
          ticks: {
            color: isLight ? "#52525b" : "#8b8b96",
            maxTicksLimit: 4,
            font: { family: "JetBrains Mono", size: 10 },
            callback: (val) => `₹${Math.round(Number(val) / 1000)}k`,
          },
        },
      },
    }),
    [isLight]
  );

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden rounded-2xl border border-(--border-hairline) bg-(--bg-elevated)/92 shadow-xs transition-colors hover:border-(--border-strong)"
    >
      <motion.div
        aria-hidden="true"
        style={{
          backgroundImage: isLight ? sheenLight : sheenDark,
          opacity: spotOpacity,
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Top Specimen Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-(--border-hairline) bg-(--bg-subtle) px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-10 items-center justify-center rounded border border-(--border-strong) bg-(--bg-canvas) font-mono text-[10px] font-semibold tracking-[0.16em] text-(--accent)">
            0482
          </div>
          <div>
            <p className="font-zen text-[11.5px] leading-tight font-normal tracking-[0.01em] text-(--text-primary)">
              Aura Spend Reserve
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-(--text-muted)">
              Private Reserve · INR
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Account lens"
          className="inline-flex flex-wrap rounded-lg border border-(--border-hairline) bg-(--bg-canvas) p-0.5"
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
                className={`relative rounded-md px-3 py-1.5 font-machina text-xs font-bold transition-colors sm:px-3.5 ${
                  isSelected
                    ? "bg-(--accent-solid) text-(--accent-ink)"
                    : "text-(--text-secondary) hover:text-(--text-primary)"
                }`}
              >
                {LENS_DATA[key].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Body Grid */}
      <div className="relative z-10 space-y-5 p-5 sm:p-6">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-(--text-muted)">
            {current.subtitle}
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <span className="font-editorial text-3xl font-bold tracking-tight tabular-nums text-(--text-primary) sm:text-5xl">
              {current.figure}
              <span className="font-mono text-base font-normal text-(--text-muted) sm:text-lg">
                {current.decimal}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 rounded border border-(--border-hairline) bg-(--accent-soft) px-2.5 py-0.5 font-mono text-[11px] font-medium text-(--accent)">
              <ArrowDownRight className="h-3 w-3" />
              {current.delta}
            </span>
          </div>
        </div>

        {/* Live Cashflow Curve */}
        <div className="h-36 rounded-lg border border-(--border-hairline) bg-(--bg-canvas) p-3">
          <Line data={chartData} options={chartOptions} />
        </div>

        {/* Category Ceilings via Radix UI Progress */}
        <div className="space-y-3 border-t border-(--border-hairline) pt-4">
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
              <Progress value={bar.percent} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
