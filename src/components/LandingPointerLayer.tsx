import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

/**
 * Full-page Swiss architectural mouse-hover layer:
 * uses GPU-composited transforms (no viewport mask repaints) and skips tracking on touch devices.
 */
export function LandingPointerLayer() {
  const [finePointer] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );

  const rawX = useMotionValue(-1000);
  const rawY = useMotionValue(-1000);
  const rawVisible = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 210, damping: 28 });
  const springY = useSpring(rawY, { stiffness: 210, damping: 28 });
  const opacity = useSpring(rawVisible, { stiffness: 120, damping: 24 });

  useEffect(() => {
    if (!finePointer) return;

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      rawX.set(event.clientX);
      rawY.set(event.clientY);
      rawVisible.set(1);
    };

    const handlePointerLeave = () => {
      rawVisible.set(0);
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    document.addEventListener("mouseleave", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, [finePointer, rawX, rawY, rawVisible]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Base Swiss International Grid */}
      <div className="swiss-grid-matrix absolute inset-0" />

      {finePointer && (
        <>
          {/* GPU-Composited Surface Wash Tracking Cursor (theme-aware via --pointer-spot) */}
          <motion.div
            style={{
              x: springX,
              y: springY,
              opacity,
            }}
            className="pointer-events-none fixed top-0 left-0 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full will-change-transform"
          >
            <div
              className="h-full w-full rounded-full"
              style={{
                background:
                  "radial-gradient(circle, var(--pointer-spot) 0%, transparent 72%)",
              }}
            />
          </motion.div>

          {/* Architectural 1px Coordinate Hairlines Following Pointer */}
          <motion.div
            style={{
              x: springX,
              opacity,
            }}
            className="fixed top-0 bottom-0 left-0 w-px bg-(--accent)/12"
          />
          <motion.div
            style={{
              y: springY,
              opacity,
            }}
            className="fixed right-0 left-0 top-0 h-px bg-(--accent)/12"
          />
        </>
      )}
    </div>
  );
}
