import { useMemo, useState } from "react";
import { Link } from "react-router";
import {
  ArcElement,
  Chart as ChartJS,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { Doughnut } from "react-chartjs-2";
import {
  ArrowRight,
  Calculator,
  PiggyBank,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { PointerSpotlightSurface } from "../components/PointerSpotlightSurface";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import { Slider } from "../components/ui/slider";
import { useAppSession } from "../context/sessionStore";

ChartJS.register(ArcElement, Tooltip);

const BUCKET_META = [
  { key: "housing", label: "Housing & Retainers", defaultAmt: 26000 },
  { key: "dining", label: "Private Dining & Travel", defaultAmt: 14000 },
  { key: "cloud", label: "Cloud & Subscriptions", defaultAmt: 8000 },
  { key: "concierge", label: "Lifestyle & Concierge", defaultAmt: 10000 },
] as const;

type BucketKey = (typeof BUCKET_META)[number]["key"];

/**
 * Interactive public Safe-to-Spend & Category Runway Calculator allowing visitors
 * to model monthly inflows, savings targets, and category caps before creating a vault.
 */
const Planner = () => {
  const { colorMode } = useAppSession();
  const isLight = colorMode === "light";

  const [monthlyIncome, setMonthlyIncome] = useState(120000);
  const [savingsPct, setSavingsPct] = useState(25);
  const [caps, setCaps] = useState<Record<BucketKey, number>>({
    housing: 26000,
    dining: 14000,
    cloud: 8000,
    concierge: 10000,
  });

  const targetSavings = Math.round((monthlyIncome * savingsPct) / 100);
  const spendableEnvelope = Math.max(0, monthlyIncome - targetSavings);
  const totalAllocated =
    caps.housing + caps.dining + caps.cloud + caps.concierge;
  const unallocatedBuffer = spendableEnvelope - totalAllocated;
  const dailySafeAllowance = Math.max(0, Math.round(spendableEnvelope / 30));
  const envelopeUsagePct = Math.min(
    100,
    Math.round((totalAllocated / Math.max(1, spendableEnvelope)) * 100)
  );

  const doughnutData = useMemo<ChartData<"doughnut">>(() => {
    const colors = isLight
      ? ["#b83c0c", "#d97706", "#45454d", "#71717a"]
      : ["#f97316", "#fbbf24", "#b5aca3", "#665c54"];

    return {
      labels: BUCKET_META.map((b) => b.label),
      datasets: [
        {
          data: BUCKET_META.map((b) => caps[b.key]),
          backgroundColor: colors,
          borderColor: isLight ? "#fcfcfb" : "#14110f",
          borderWidth: 3,
        },
      ],
    };
  }, [caps, isLight]);

  const doughnutOptions = useMemo<ChartOptions<"doughnut">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: "72%",
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isLight ? "#181310" : "#14110f",
          titleColor: "#faf6f1",
          bodyColor: "#e7e1d8",
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) =>
              `₹${Number(ctx.parsed ?? 0).toLocaleString("en-IN")}`,
          },
        },
      },
    }),
    [isLight]
  );

  const handleReset = () => {
    setMonthlyIncome(120000);
    setSavingsPct(25);
    setCaps({
      housing: 26000,
      dining: 14000,
      cloud: 8000,
      concierge: 10000,
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-5 pt-10 pb-24 sm:px-8 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-(--border-hairline) pb-8">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-(--border-hairline) bg-(--bg-elevated) px-3 py-1 font-zen text-[10px] font-normal uppercase tracking-[0.08em] text-(--accent)">
            <Calculator className="h-3.5 w-3.5" />
            <span>Interactive Runway Simulator</span>
          </div>
          <h1 className="font-editorial text-4xl leading-[1.05] font-semibold tracking-tight text-(--text-primary) sm:text-5xl lg:text-[56px]">
            Model your Safe-to-Spend envelope before locking caps.
          </h1>
          <p className="text-base leading-relaxed text-(--text-secondary) sm:text-lg">
            Test monthly income, reserve goals, and category limits publicly with zero sign-up required.
          </p>
        </div>

        <Button type="button" variant="outline" size="sm" onClick={handleReset}>
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Scenario</span>
        </Button>
      </div>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-6 rounded-2xl border border-(--border-hairline) bg-(--bg-elevated)/92 p-6 shadow-xs sm:p-8 lg:col-span-7">
          <div className="space-y-3 border-b border-(--border-hairline) pb-6">
            <div className="flex items-center justify-between gap-4">
              <span className="font-machina text-base font-semibold text-(--text-primary)">
                Monthly Net Inflow
              </span>
              <span className="font-mono text-base font-semibold tabular-nums text-(--accent)">
                ₹{monthlyIncome.toLocaleString("en-IN")}
              </span>
            </div>
            <Slider
              min={30000}
              max={500000}
              step={5000}
              value={[monthlyIncome]}
              onValueChange={(vals) => {
                if (typeof vals[0] === "number") setMonthlyIncome(vals[0]);
              }}
              aria-label="Monthly net inflow"
            />
          </div>

          <div className="space-y-3 border-b border-(--border-hairline) pb-6">
            <div className="flex items-center justify-between gap-4">
              <span className="font-machina text-base font-semibold text-(--text-primary)">
                Protected Savings Target
              </span>
              <span className="font-mono text-base font-semibold tabular-nums text-(--accent)">
                {savingsPct}% (₹{targetSavings.toLocaleString("en-IN")})
              </span>
            </div>
            <Slider
              min={10}
              max={60}
              step={5}
              value={[savingsPct]}
              onValueChange={(vals) => {
                if (typeof vals[0] === "number") setSavingsPct(vals[0]);
              }}
              aria-label="Protected savings percentage"
            />
          </div>

          <div className="space-y-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-(--text-muted)">
              Category Ceiling Calibration
            </p>
            {BUCKET_META.map((bucket) => (
              <div key={bucket.key} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-(--text-primary)">
                    {bucket.label}
                  </span>
                  <span className="font-mono font-medium tabular-nums text-(--text-secondary)">
                    ₹{caps[bucket.key].toLocaleString("en-IN")}
                  </span>
                </div>
                <Slider
                  min={2000}
                  max={120000}
                  step={1000}
                  value={[caps[bucket.key]]}
                  onValueChange={(vals) => {
                    if (typeof vals[0] === "number") {
                      setCaps((prev) => ({
                        ...prev,
                        [bucket.key]: vals[0]!,
                      }));
                    }
                  }}
                  aria-label={`${bucket.label} ceiling`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right Live Output Cohort Card */}
        <div className="space-y-6 lg:col-span-5">
          <PointerSpotlightSurface
            hoverLift={-5}
            spotRadius={300}
            className="rounded-2xl border border-(--border-hairline) bg-(--bg-elevated)/94 p-6 shadow-xs sm:p-8"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-(--border-hairline) bg-(--bg-canvas) px-3 py-1 font-mono text-[10.5px] text-(--text-primary)">
                  <span className="h-1.5 w-1.5 rounded-full bg-(--accent)" />
                  Live Projection
                </span>
                <Badge
                  variant={unallocatedBuffer >= 0 ? "secondary" : "destructive"}
                >
                  {unallocatedBuffer >= 0 ? "Balanced" : "Over-Allocated"}
                </Badge>
              </div>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-(--text-muted)">
                  Daily Safe-to-Spend
                </p>
                <p className="mt-1 font-editorial text-4xl font-bold tracking-tight tabular-nums text-(--text-primary) sm:text-5xl">
                  ₹{dailySafeAllowance.toLocaleString("en-IN")}
                  <span className="ml-2 font-mono text-sm font-normal text-(--text-muted)">
                    / day
                  </span>
                </p>
              </div>

              <div className="relative mx-auto h-44 w-44">
                <Doughnut data={doughnutData} options={doughnutOptions} />
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-editorial text-2xl font-bold tabular-nums text-(--text-primary)">
                    {envelopeUsagePct}%
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-(--text-muted)">
                    Allocated
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 rounded-xl border border-(--border-hairline) bg-(--bg-canvas) p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-(--text-secondary)">
                    <PiggyBank className="h-3.5 w-3.5 text-(--accent)" />
                    Spendable Envelope
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-(--text-primary)">
                    ₹{spendableEnvelope.toLocaleString("en-IN")}
                  </span>
                </div>
                <Progress
                  value={envelopeUsagePct}
                  indicatorClassName={
                    unallocatedBuffer < 0 ? "bg-(--danger)" : undefined
                  }
                />
                <div className="flex items-center justify-between font-mono text-[11px] text-(--text-muted)">
                  <span>
                    Allocated: ₹{totalAllocated.toLocaleString("en-IN")}
                  </span>
                  <span
                    className={
                      unallocatedBuffer < 0 ? "text-(--danger)" : undefined
                    }
                  >
                    {unallocatedBuffer >= 0
                      ? `Buffer: ₹${unallocatedBuffer.toLocaleString("en-IN")}`
                      : `Over by ₹${Math.abs(unallocatedBuffer).toLocaleString("en-IN")}`}
                  </span>
                </div>
              </div>

              <div className="border-t border-(--border-hairline) pt-5">
                <Link
                  to="/signup"
                  className="group flex w-full items-center justify-center gap-2 rounded-lg bg-(--accent-solid) px-5 py-3 font-machina text-sm font-bold text-(--accent-ink) transition-colors hover:bg-(--accent-solid-hover)"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Save This Strategy in Vault</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </PointerSpotlightSurface>
        </div>
      </div>
    </section>
  );
};

export default Planner;
