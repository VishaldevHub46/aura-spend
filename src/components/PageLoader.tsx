import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router";
import gsap from "gsap";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, RotateCcw } from "lucide-react";

const BOOT_PHASES = [
  "Initializing Private Vault",
  "Calibrating Category Caps",
  "Syncing Live Ledger",
  "Aura Spend Ready",
];

interface LoaderOverlayProps {
  onComplete: () => void;
  onReplay?: () => void;
  standalone?: boolean;
}

/**
 * GSAP countdown preloader that transitions at 100% into a 360-degree kinetic
 * circular brand wheeler advertising Aura Spend before revealing the app.
 */
export function AuraPreloader({
  onComplete,
  onReplay,
  standalone = false,
}: LoaderOverlayProps) {
  const orbitPathId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const wheelRingRef = useRef<HTMLDivElement>(null);
  const brandStampRef = useRef<HTMLDivElement>(null);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let holdTimeout: number | undefined;
    const progress = { value: 0 };

    const ctx = gsap.context(() => {
      gsap.from(".loader-crest", {
        scale: 0.92,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
      });

      const master = gsap.timeline();

      // Phase 1: Countdown 00 -> 100 while wheel pre-tracks gently
      master.to(
        progress,
        {
          value: 100,
          delay: 0.15,
          duration: 1.75,
          ease: "power2.inOut",
          onUpdate: () => {
            const val = Math.round(progress.value);
            if (countRef.current) {
              countRef.current.textContent = val.toString().padStart(2, "0");
            }
            if (barRef.current) {
              barRef.current.style.transform = `scaleX(${progress.value / 100})`;
            }
            if (val >= 85) setPhaseIndex(3);
            else if (val >= 55) setPhaseIndex(2);
            else if (val >= 25) setPhaseIndex(1);
          },
        },
        0
      );

      if (wheelRingRef.current) {
        master.to(
          wheelRingRef.current,
          {
            rotation: 45,
            duration: 1.75,
            delay: 0.15,
            ease: "power1.inOut",
          },
          0
        );

        // Phase 2: Countdown ends -> dedicated GSAP 360-degree brand wheeler spin
        master.to(wheelRingRef.current, {
          rotation: "+=360",
          scale: 1.07,
          duration: 1.05,
          ease: "power4.inOut",
        });
      }

      if (brandStampRef.current) {
        master.fromTo(
          brandStampRef.current,
          { opacity: 0.72, scale: 0.94 },
          {
            opacity: 1,
            scale: 1.04,
            duration: 0.75,
            ease: "back.out(1.6)",
          },
          "-=0.85"
        );
      }

      master.call(() => {
        setIsDone(true);
        if (!standalone) {
          holdTimeout = window.setTimeout(onComplete, 260);
        }
      });
    }, root);

    return () => {
      if (holdTimeout !== undefined) window.clearTimeout(holdTimeout);
      ctx.revert();
    };
  }, [onComplete, standalone]);

  return (
    <motion.div
      ref={rootRef}
      initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
      transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-70 flex flex-col justify-between overflow-hidden bg-[#090807] px-5 py-6 text-[#faf6f1] sm:px-12 sm:py-10"
    >
      {/* Top Row */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="whitespace-nowrap font-zen text-[13.5px] font-normal tracking-[0.01em] text-[#faf6f1] sm:text-[15px]">
            Aura Spend
          </span>
          <span className="hidden rounded-full border border-white/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#fb923c] sm:inline-flex">
            Private Ledger
          </span>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="shrink-0 rounded-lg border border-white/25 bg-white/10 px-3.5 py-1.5 font-machina text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:border-white/50 hover:bg-white/15 sm:px-4"
        >
          {standalone ? "Enter App" : "Skip"}
        </button>
      </div>

      {/* Center GSAP 360-Degree Kinetic Brand Wheeler */}
      <div className="loader-crest relative z-10 mx-auto flex max-w-2xl flex-col items-center text-center">
        <div className="relative mb-4 flex h-44 w-44 items-center justify-center sm:mb-6 sm:h-60 sm:w-60">
          {/* Rotating 360 Circular Typography Wheeler */}
          <div
            ref={wheelRingRef}
            className="absolute inset-0 will-change-transform"
          >
            <svg
              viewBox="0 0 240 240"
              className="h-full w-full overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <path
                  id={orbitPathId}
                  d="M 120, 120 m -92, 0 a 92,92 0 1,1 184,0 a 92,92 0 1,1 -184,0"
                />
              </defs>
              <circle
                cx="120"
                cy="120"
                r="108"
                fill="none"
                stroke="rgba(251, 146, 60, 0.34)"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
              <circle
                cx="120"
                cy="120"
                r="76"
                fill="none"
                stroke="rgba(250, 246, 241, 0.14)"
                strokeWidth="1"
              />
              <text
                fill="#fed7aa"
                fontSize="9.8"
                fontWeight="600"
                letterSpacing="3.1px"
                fontFamily="JetBrains Mono, ui-monospace, monospace"
              >
                <textPath href={`#${orbitPathId}`} startOffset="0%">
                  AURA SPEND · PRIVATE CAPITAL LEDGER · CALM CASHFLOW ·
                </textPath>
              </text>
            </svg>
          </div>

          {/* Center Emblem + Brand Stamp */}
          <div
            ref={brandStampRef}
            className="relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#fb923c]/60 bg-[#14110f] px-1.5 shadow-xs sm:h-32 sm:w-32 sm:px-2"
          >
            <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
              <path
                d="M8.5 19.5L14 7.5L19.5 19.5"
                stroke="#fb923c"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M10.75 15.5H17.25"
                stroke="#faf6f1"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <span className="mt-1.5 whitespace-nowrap font-zen text-[8.5px] font-normal tracking-[0.01em] text-[#faf6f1] sm:text-[9.5px]">
              Aura Spend
            </span>
          </div>
        </div>

        <div className="flex items-baseline gap-1 font-editorial text-5xl font-semibold tracking-tight tabular-nums sm:text-7xl">
          <span ref={countRef}>00</span>
          <span className="text-xl text-[#fb923c] sm:text-2xl">%</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.p
            key={phaseIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="mt-3 font-mono text-xs uppercase tracking-[0.22em] text-white/75"
          >
            {BOOT_PHASES[phaseIndex]}
          </motion.p>
        </AnimatePresence>

        {standalone && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:mt-7">
            {isDone && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={onComplete}
                className="inline-flex items-center gap-2 rounded-lg bg-[#fafafa] px-5 py-2.5 font-machina text-sm font-bold text-[#09090b] transition-colors hover:bg-[#e4e4e7] sm:px-6 sm:py-3 sm:text-[15px]"
              >
                <span>Continue to Aura Spend</span>
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            )}
            {onReplay && (
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-white/90 transition hover:border-white/50 hover:bg-white/15 sm:py-3"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay Loader</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Bottom Progress Sweep */}
      <div className="relative z-10 space-y-2.5 sm:space-y-3">
        <div className="h-px w-full overflow-hidden bg-white/15">
          <div
            ref={barRef}
            className="h-full w-full origin-left bg-[#fb923c]"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/70">
          <span>Personal Cashflow System</span>
          <span className="font-zen text-[10px] font-normal tracking-[0.04em] text-white/85">
            VISHAL HUB
          </span>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Standalone /loader route allowing users to preview or replay the preloader + 360 wheeler animation.
 */
const LoaderPage = () => {
  const navigate = useNavigate();
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#090807]">
      <AuraPreloader
        key={replayKey}
        standalone
        onReplay={() => setReplayKey((k) => k + 1)}
        onComplete={() => navigate("/")}
      />
    </div>
  );
};

export default LoaderPage;
