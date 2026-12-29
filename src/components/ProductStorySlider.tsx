import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Lock,
  PieChart,
  Receipt,
} from "lucide-react";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";

interface WorkflowPreviewMetric {
  label: string;
  value: string;
  sublabel: string;
  percent: number;
}

interface ProductSlide {
  id: string;
  tag: string;
  title: string;
  summary: string;
  highlight: string;
  icon: typeof Receipt;
  preview: WorkflowPreviewMetric;
}

const PRODUCT_SLIDES: readonly ProductSlide[] = [
  {
    id: "capture",
    tag: "Expense Logging",
    title: "Capture every rupee in seconds",
    summary:
      "Record card charges, lease retainers, and travel receipts cleanly with Zod-validated integer precision — zero spreadsheet friction.",
    highlight: "Instant category tagging & integer precision",
    icon: Receipt,
    preview: {
      label: "Indian Accent · Private Dining & Travel",
      value: "₹6,450",
      sublabel: "Logged in 1.8s · Verified integer amount",
      percent: 100,
    },
  },
  {
    id: "ceilings",
    tag: "Budget Ceilings",
    title: "Enforce limits before month-end",
    summary:
      "Configure dedicated monthly caps across Housing, Dining, Cloud, and Lifestyle so category drift shows up weeks early.",
    highlight: "Live pacing bars across every spend bucket",
    icon: Compass,
    preview: {
      label: "Housing & Retainers Monthly Ceiling",
      value: "76% Utilized",
      sublabel: "₹24,500 spent of ₹32,000 configured limit",
      percent: 76,
    },
  },
  {
    id: "telemetry",
    tag: "Live Telemetry",
    title: "Watch spending velocity in real time",
    summary:
      "Interactive cumulative trajectories and allocation charts recalculate immediately every time you log or trim an entry.",
    highlight: "Clear safe-to-spend balance every morning",
    icon: PieChart,
    preview: {
      label: "Projected Cycle Safe-to-Spend Reserve",
      value: "₹38,580",
      sublabel: "16.4% leaner than previous monthly trajectory",
      percent: 54,
    },
  },
  {
    id: "vault",
    tag: "Private Vault",
    title: "Persistent & strictly private access",
    summary:
      "Your authenticated workspace, recorded expenses, and preferences remain synced in Firebase behind masked session handles.",
    highlight: "UID-scoped Firestore storage & CSV export",
    icon: Lock,
    preview: {
      label: "Active Vault Session Status",
      value: "Protected",
      sublabel: "Personal credentials masked behind handle",
      percent: 100,
    },
  },
];

/**
 * Transparent-backdrop Interactive Workflow Showcase: lets the Three.js 3D sculptural
 * canvas breathe smoothly behind floating frosted-paper architectural containers.
 */
export function ProductStorySlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  const activeSlide = PRODUCT_SLIDES[activeIndex] ?? PRODUCT_SLIDES[0];
  const ActiveIcon = activeSlide.icon;

  useEffect(() => {
    const bar = progressRef.current;
    if (!bar) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        { scaleX: 1, duration: 5.5, ease: "none" }
      );
    });

    return () => ctx.revert();
  }, [activeIndex]);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PRODUCT_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handlePrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + PRODUCT_SLIDES.length) % PRODUCT_SLIDES.length
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % PRODUCT_SLIDES.length);
  };

  return (
    <section
      aria-label="What AuraSpend does"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-(--accent)">
              Workflow Architecture
            </p>
            <h2 className="mt-2 font-machina text-3xl font-normal tracking-tight text-(--text-primary) sm:text-5xl">
              How AuraSpend structures your cashflow
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Previous workflow step"
              onClick={handlePrev}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Next workflow step"
              onClick={handleNext}
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Floating Split Showcase over live 3D Background */}
        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          {/* Left Interactive Pillar Selector */}
          <div className="flex flex-col justify-between gap-3 lg:col-span-5">
            {PRODUCT_SLIDES.map((slide, idx) => {
              const Icon = slide.icon;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "touch") setActiveIndex(idx);
                  }}
                  className={`group flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all ${
                    isActive
                      ? "border-(--border-strong) bg-(--bg-elevated)/94 shadow-xs"
                      : "border-(--border-hairline)/80 bg-(--bg-card)/65 hover:border-(--border-hairline) hover:bg-(--bg-elevated)/85"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                      isActive
                        ? "border-(--border-strong) bg-(--accent-soft) text-(--accent)"
                        : "border-(--border-hairline) bg-(--bg-canvas)/60 text-(--text-muted) group-hover:text-(--text-primary)"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`font-mono text-[10.5px] uppercase tracking-[0.16em] ${
                        isActive ? "text-(--accent)" : "text-(--text-muted)"
                      }`}
                    >
                      {slide.tag}
                    </p>
                    <p className="mt-1 font-machina text-base font-medium tracking-tight text-(--text-primary)">
                      {slide.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Dynamic Stage Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-(--border-hairline) bg-(--bg-elevated)/94 p-7 shadow-xs sm:p-10 lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-(--border-hairline) bg-(--bg-subtle)/70 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-(--accent)">
                    <ActiveIcon className="h-3.5 w-3.5" />
                    {activeSlide.tag}
                  </span>
                  <span className="font-mono text-[11px] text-(--text-muted)">
                    {activeSlide.highlight}
                  </span>
                </div>

                <div>
                  <h3 className="font-machina text-2xl font-normal tracking-tight text-(--text-primary) sm:text-4xl">
                    {activeSlide.title}
                  </h3>
                  <p className="mt-3 max-w-2xl font-manrope text-base leading-relaxed font-light text-(--text-secondary) sm:text-lg">
                    {activeSlide.summary}
                  </p>
                </div>

                {/* Live Specimen Sub-Card */}
                <div className="space-y-3.5 rounded-xl border border-(--border-hairline) bg-(--bg-canvas)/75 p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <span className="text-xs font-medium text-(--text-secondary)">
                      {activeSlide.preview.label}
                    </span>
                    <span className="font-manrope text-2xl font-semibold tabular-nums text-(--text-primary)">
                      {activeSlide.preview.value}
                    </span>
                  </div>
                  <Progress value={activeSlide.preview.percent} />
                  <p className="font-mono text-[11px] text-(--text-muted)">
                    {activeSlide.preview.sublabel}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Bottom Auto-Cycle Progress */}
            <div className="mt-8 flex items-center justify-between gap-4 border-t border-(--border-hairline) pt-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-(--text-muted)">
                {isPaused ? "Paused on hover" : "Auto-advancing workflow"}
              </span>
              <div className="h-1 w-36 overflow-hidden rounded-full bg-(--bg-subtle)">
                <div
                  ref={progressRef}
                  className="h-full w-full origin-left bg-(--accent)"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
