import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import gsap from "gsap";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, RotateCcw } from "lucide-react";

const BOOT_PHASES = [
  "Initializing Private Vault",
  "Calibrating Category Caps",
  "Syncing Live Ledger",
  "Ready",
];

interface LoaderOverlayProps {
  onComplete: () => void;
  standalone?: boolean;
}

/**
 * Deliberately paced GSAP + Framer Motion preloader sequence for AuraSpend.
 */
export function AuraPreloader({
  onComplete,
  standalone = false,
}: LoaderOverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let holdTimeout: number | undefined;
    const progress = { value: 0 };

    const ctx = gsap.context(() => {
      gsap.from(".loader-crest", {
        scale: 0.9,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
      });

      gsap.to(progress, {
        value: 100,
        delay: 0.25,
        duration: 2.25,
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
        onComplete: () => {
          setIsDone(true);
          if (!standalone) {
            holdTimeout = window.setTimeout(onComplete, 550);
          }
        },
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
      className="fixed inset-0 z-70 flex flex-col justify-between overflow-hidden bg-[#0b0a09] px-6 py-8 text-white sm:px-12 sm:py-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[35%] left-1/2 h-[75%] w-[120%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(236,226,212,0.16)_0%,rgba(214,170,132,0.14)_40%,transparent_100%)] blur-3xl"
      />

      {/* Top Row */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-machina text-lg tracking-tight text-white">
            AuraSpend
          </span>
          <span className="rounded-full border border-white/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#d6aa84]">
            Private Ledger
          </span>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/80 transition hover:border-white/30 hover:text-white"
        >
          {standalone ? "Enter App" : "Skip"}
        </button>
      </div>

      {/* Center Vault Dial */}
      <div className="loader-crest relative z-10 mx-auto flex max-w-2xl flex-col items-center text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="mb-8 flex h-24 w-24 items-center justify-center rounded-full border border-dashed border-[#d6aa84]/45"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#d6aa84]/70 bg-[#141311]">
            <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
              <path
                d="M8.5 19.5L14 7.5L19.5 19.5"
                stroke="#d6aa84"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M10.75 15.5H17.25"
                stroke="#ffffff"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </motion.div>

        <div className="flex items-baseline gap-1 font-machina text-6xl font-normal tracking-tight tabular-nums sm:text-8xl">
          <span ref={countRef}>00</span>
          <span className="text-2xl text-[#d6aa84] sm:text-3xl">%</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.p
            key={phaseIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="mt-4 font-mono text-xs uppercase tracking-[0.22em] text-white/70"
          >
            {BOOT_PHASES[phaseIndex]}
          </motion.p>
        </AnimatePresence>

        {standalone && isDone && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            onClick={onComplete}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#d4af6a] px-6 py-3 text-sm font-semibold text-[#0b0a09] transition-colors hover:bg-[#e5c486]"
          >
            <span>Continue to AuraSpend</span>
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        )}
      </div>

      {/* Bottom Progress Sweep */}
      <div className="relative z-10 space-y-3">
        <div className="h-px w-full overflow-hidden bg-white/10">
          <div
            ref={barRef}
            className="h-full w-full origin-left bg-[#d6aa84]"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
        <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/45">
          <span>Personal Cashflow System</span>
          <span>VISHAL HUB</span>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Standalone /loader route allowing users to preview or replay the preloader animation.
 */
const LoaderPage = () => {
  const navigate = useNavigate();
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0b0a09]">
      <AuraPreloader
        key={replayKey}
        standalone
        onComplete={() => navigate("/")}
      />
      <button
        type="button"
        onClick={() => setReplayKey((k) => k + 1)}
        className="fixed bottom-16 left-1/2 z-80 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider text-white/75 transition hover:border-white/30 hover:text-white"
      >
        <RotateCcw className="h-3 w-3" />
        <span>Replay Loader</span>
      </button>
    </div>
  );
};

export default LoaderPage;
