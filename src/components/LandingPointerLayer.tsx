import { useEffect } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react";

/**
 * Full-page Swiss architectural mouse-hover layer:
 * illuminates structural grid lines and subtle 1px coordinate axes around the pointer
 * cleanly without blurry background clutter.
 */
export function LandingPointerLayer() {
  const rawX = useMotionValue(-1000);
  const rawY = useMotionValue(-1000);
  const rawVisible = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 210, damping: 28 });
  const springY = useSpring(rawY, { stiffness: 210, damping: 28 });
  const opacity = useSpring(rawVisible, { stiffness: 120, damping: 24 });

  const gridMask = useMotionTemplate`radial-gradient(280px circle at ${springX}px ${springY}px, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.4) 48%, transparent 80%)`;
  const auraGlow = useMotionTemplate`radial-gradient(420px circle at ${springX}px ${springY}px, rgba(214, 170, 132, 0.08) 0%, transparent 72%)`;

  useEffect(() => {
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
  }, [rawX, rawY, rawVisible]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Base Swiss International Grid */}
      <div className="swiss-grid-matrix absolute inset-0" />

      {/* Pointer-Illuminated Active Swiss Grid Intersections */}
      <motion.div
        style={{
          opacity,
          WebkitMaskImage: gridMask,
          maskImage: gridMask,
        }}
        className="swiss-grid-matrix-active absolute inset-0"
      />

      {/* Crisp Subtle Surface Wash Tracking Cursor */}
      <motion.div
        style={{
          opacity,
          backgroundImage: auraGlow,
        }}
        className="absolute inset-0"
      />

      {/* Architectural 1px Coordinate Hairlines Following Pointer */}
      <motion.div
        style={{
          x: springX,
          opacity,
        }}
        className="absolute top-0 bottom-0 left-0 w-px bg-(--accent)/10"
      />
      <motion.div
        style={{
          y: springY,
          opacity,
        }}
        className="absolute right-0 left-0 top-0 h-px bg-(--accent)/10"
      />
    </div>
  );
}
