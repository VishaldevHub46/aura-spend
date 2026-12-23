import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Vertical Y-axis GSAP ScrollTrigger scroll rail replacing native browser scrollbars.
 */
export function ScrollProgressBar() {
  const fillRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fillEl = fillRef.current;
    if (!fillEl) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        fillEl,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.15,
            onUpdate: (self) => {
              if (percentRef.current) {
                const pct = Math.round(self.progress * 100);
                percentRef.current.textContent = `${pct.toString().padStart(2, "0")}%`;
              }
            },
          },
        }
      );
    });

    return () => ctx.revert();
  }, []);

  return (
    <aside
      aria-hidden="true"
      className="pointer-events-none fixed top-1/2 right-3.5 z-60 hidden -translate-y-1/2 flex-col items-center gap-2.5 lg:flex"
    >
      <span className="font-mono text-[9px] uppercase tracking-widest text-(--text-muted)">
        Y
      </span>
      <div className="h-36 w-1 overflow-hidden rounded-full bg-(--border-hairline)">
        <div
          ref={fillRef}
          className="h-full w-full origin-top rounded-full bg-(--accent)"
          style={{ transform: "scaleY(0)" }}
        />
      </div>
      <span
        ref={percentRef}
        className="font-mono text-[9px] tabular-nums text-(--accent)"
      >
        00%
      </span>
    </aside>
  );
}
