import { useEffect, useRef } from "react";
import gsap from "gsap";

const MARQUEE_ITEMS = [
  "Instant Expense Capture",
  "Category Budget Ceilings",
  "Real-Time Cashflow Curves",
  "Safe-to-Spend Reserve",
  "CSV Ledger Export",
  "Persistent Vault Sessions",
  "Multi-Lens Spend Breakdown",
];

/**
 * GSAP continuous infinite horizontal ticker with GPU compositing and anti-aliased
 * Manrope Medium typography so text glides cleanly without subpixel jitter.
 */
export function ContinuousMarquee() {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const ctx = gsap.context(() => {
      tweenRef.current = gsap.to(track, {
        xPercent: -50,
        duration: 30,
        repeat: -1,
        ease: "none",
        force3D: true,
      });
    }, containerRef);

    return () => {
      tweenRef.current = null;
      ctx.revert();
    };
  }, []);

  const repeatedItems = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => tweenRef.current?.timeScale(0.35)}
      onMouseLeave={() => tweenRef.current?.timeScale(1)}
      className="w-full overflow-hidden border-y border-(--border-hairline)/75 bg-(--bg-canvas)/55 py-4"
    >
      <div
        ref={trackRef}
        className="flex w-max transform-gpu items-center gap-10 whitespace-nowrap will-change-transform [backface-visibility:hidden] select-none"
      >
        {repeatedItems.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center gap-10">
            <span className="font-machina text-[14.5px] font-medium tracking-normal text-(--text-secondary) antialiased transition-colors hover:text-(--text-primary)">
              {label}
            </span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-(--accent)"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
