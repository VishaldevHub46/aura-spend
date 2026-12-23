import { useEffect, useRef } from "react";
import gsap from "gsap";
import { motion } from "motion/react";

interface SmoothKineticLineProps {
  text: string;
  accentWord?: string;
  className?: string;
  delay?: number;
}

/**
 * Word-by-word masked GSAP kinetic text reveal inspired by smooth.federic.ooo.
 */
export function SmoothKineticLine({
  text,
  accentWord,
  className = "",
  delay = 0,
}: SmoothKineticLineProps) {
  const lineRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.from(".smoooth-word", {
        yPercent: 120,
        skewY: 4,
        opacity: 0,
        duration: 0.95,
        stagger: 0.055,
        delay,
        ease: "expo.out",
      });
    }, el);

    return () => ctx.revert();
  }, [delay]);

  const words = text.split(" ");

  return (
    <span ref={lineRef} className={`inline-block ${className}`}>
      {words.map((word, index) => {
        const clean = word.replace(/[.,]/g, "");
        const isAccent =
          accentWord !== undefined &&
          clean.toLowerCase() === accentWord.toLowerCase();

        return (
          <span
            key={`${word}-${index}`}
            className="mr-[0.26em] inline-block overflow-hidden align-bottom"
          >
            <span
              className={`smoooth-word inline-block will-change-transform ${
                isAccent ? "text-[var(--accent)]" : ""
              }`}
            >
              {word}
            </span>
          </span>
        );
      })}
    </span>
  );
}

const STREAM_ITEMS = [
  { label: "Zero Turquoise", metric: "Solid Obsidian #0c0c0c" },
  { label: "Typography", metric: "Neue Machina · Manrope 300" },
  { label: "Live Telemetry", metric: "Chart.js Real-Time Curves" },
  { label: "Validation", metric: "Strict Zod + Integer INR" },
  { label: "Security", metric: "Private Vault Protection" },
];

/**
 * Draggable horizontal inertia ticker inspired by smooth.federic.ooo ("Smooothy").
 */
export function SmoothInertiaStrip() {
  const trackRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={trackRef}
      className="overflow-hidden border-y border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-4"
    >
      <motion.div
        drag="x"
        dragConstraints={trackRef}
        dragElastic={0.18}
        whileTap={{ cursor: "grabbing" }}
        className="mx-auto flex w-max cursor-grab items-center gap-10 px-6 select-none"
      >
        {STREAM_ITEMS.map((item) => (
          <div key={item.label} className="flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
              {item.label}
            </span>
            <span className="font-manrope text-sm font-normal text-[var(--text-primary)]">
              {item.metric}
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
