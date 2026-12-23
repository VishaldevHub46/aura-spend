import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Compass, Lock, PieChart, Receipt } from "lucide-react";
import { PointerSpotlightSurface } from "./PointerSpotlightSurface";
import { Button } from "./ui/button";

interface ProductSlide {
  index: string;
  tag: string;
  title: string;
  summary: string;
  highlight: string;
  icon: typeof Receipt;
}

const PRODUCT_SLIDES: readonly ProductSlide[] = [
  {
    index: "01",
    tag: "Expense Logging",
    title: "Capture every rupee in seconds",
    summary:
      "Record everyday card charges, lease retainers, and travel receipts without wrestling with multi-tab spreadsheets.",
    highlight: "Instant category tagging & integer precision",
    icon: Receipt,
  },
  {
    index: "02",
    tag: "Budget Ceilings",
    title: "Enforce limits before month-end",
    summary:
      "Set dedicated monthly ceilings across Housing, Dining, Cloud, and Lifestyle so category drift shows up weeks early.",
    highlight: "Live pacing bars across every spend bucket",
    icon: Compass,
  },
  {
    index: "03",
    tag: "Live Telemetry",
    title: "Watch spending velocity in real time",
    summary:
      "Interactive cumulative curves and category allocation charts recalculate immediately every time you log or trim an entry.",
    highlight: "Clear safe-to-spend balance every morning",
    icon: PieChart,
  },
  {
    index: "04",
    tag: "Private Vault",
    title: "Persistent & strictly private access",
    summary:
      "Your session and recorded transactions stay saved across browser refreshes while internal dashboards remain hidden until sign-in.",
    highlight: "CSV ledger export & persistent account state",
    icon: Lock,
  },
];

/**
 * GSAP-powered interactive product slider enhanced with cursor-follow hover illumination.
 */
export function ProductStorySlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const ctx = gsap.context(() => {
      gsap.to(track, {
        xPercent: -activeIndex * 100,
        duration: 0.72,
        ease: "power3.out",
      });

      if (progressRef.current) {
        gsap.fromTo(
          progressRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 5.5, ease: "none" }
        );
      }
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
      className="border-y border-(--border-hairline) bg-(--bg-elevated) py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-(--border-hairline) pb-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-(--accent)">
              02 / Workflow Brief
            </p>
            <h2 className="mt-2 font-machina text-3xl font-normal tracking-tight text-(--text-primary) sm:text-5xl">
              What this expense tracker does
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Previous slide"
              onClick={handlePrev}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Next slide"
              onClick={handleNext}
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* GSAP Track wrapped with mouse spotlight */}
        <PointerSpotlightSurface
          spotRadius={340}
          className="mt-8 rounded-xl border border-(--border-hairline) bg-(--bg-card)"
        >
          <div ref={trackRef} className="flex">
            {PRODUCT_SLIDES.map((slide) => {
              const Icon = slide.icon;
              return (
                <div
                  key={slide.index}
                  className="w-full shrink-0 p-7 sm:p-10 lg:p-12"
                >
                  <div className="grid items-center gap-8 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-8">
                      <div className="flex items-center gap-3">
                        <span className="font-machina text-2xl text-(--accent)">
                          {slide.index}
                        </span>
                        <span className="rounded-full border border-(--border-hairline) bg-(--bg-subtle) px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-(--text-secondary)">
                          {slide.tag}
                        </span>
                      </div>

                      <h3 className="font-machina text-2xl font-normal tracking-tight text-(--text-primary) sm:text-4xl">
                        {slide.title}
                      </h3>

                      <p className="max-w-2xl font-manrope text-base leading-relaxed font-light text-(--text-secondary)">
                        {slide.summary}
                      </p>
                    </div>

                    <motion.div
                      whileHover={{ y: -4 }}
                      transition={{ type: "spring", stiffness: 360, damping: 24 }}
                      className="flex flex-col items-start justify-between gap-4 rounded-xl border border-(--border-hairline) bg-(--bg-elevated) p-6 transition-colors hover:border-(--border-strong) lg:col-span-4"
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-(--border-strong) bg-(--accent-soft) text-(--accent)">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-(--text-muted)">
                          Key Advantage
                        </p>
                        <p className="mt-1.5 text-sm font-medium text-(--text-primary)">
                          {slide.highlight}
                        </p>
                      </div>
                    </motion.div>
                  </div>
                </div>
              );
            })}
          </div>
        </PointerSpotlightSurface>

        {/* Slide Selector & GSAP Progress */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {PRODUCT_SLIDES.map((slide, idx) => (
              <motion.button
                key={slide.index}
                type="button"
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setActiveIndex(idx)}
                className={`rounded-full px-3.5 py-1 font-mono text-[11px] uppercase tracking-wider transition ${
                  activeIndex === idx
                    ? "bg-(--accent-solid) font-semibold text-(--accent-ink)"
                    : "border border-(--border-hairline) bg-(--bg-elevated) text-(--text-secondary) hover:text-(--text-primary)"
                }`}
              >
                {slide.index} · {slide.tag}
              </motion.button>
            ))}
          </div>

          <div className="h-1 w-36 overflow-hidden rounded-full bg-(--bg-subtle)">
            <div
              ref={progressRef}
              className="h-full w-full origin-left bg-(--accent)"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
