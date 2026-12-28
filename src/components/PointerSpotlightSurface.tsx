import { useState, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { cn } from "../lib/utils";

interface PointerSpotlightSurfaceProps {
  children: ReactNode;
  className?: string;
  hoverLift?: number;
  spotRadius?: number;
}

/**
 * Reusable cursor-reactive Swiss surface using pure GPU transform springs
 * and pointer capability gating so touch viewports experience zero animation lag.
 */
export function PointerSpotlightSurface({
  children,
  className,
  hoverLift = 0,
  spotRadius = 260,
}: PointerSpotlightSurfaceProps) {
  const [finePointer] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawAlpha = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 200, damping: 26 });
  const springY = useSpring(rawY, { stiffness: 200, damping: 26 });
  const opacity = useSpring(rawAlpha, { stiffness: 150, damping: 24 });

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!finePointer || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    rawX.set(event.clientX - rect.left);
    rawY.set(event.clientY - rect.top);
    rawAlpha.set(1);
  };

  const handlePointerLeave = () => {
    rawAlpha.set(0);
  };

  return (
    <motion.div
      onPointerMove={finePointer ? handlePointerMove : undefined}
      onPointerLeave={finePointer ? handlePointerLeave : undefined}
      whileHover={finePointer && hoverLift !== 0 ? { y: hoverLift } : undefined}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={cn("relative overflow-hidden", className)}
    >
      {finePointer && (
        <motion.div
          aria-hidden="true"
          style={{
            x: springX,
            y: springY,
            opacity,
            width: spotRadius * 2,
            height: spotRadius * 2,
            background:
              "radial-gradient(circle, var(--pointer-spot) 0%, transparent 72%)",
          }}
          className="pointer-events-none absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full"
        />
      )}
      <div className="relative z-10 flex h-full flex-col justify-between">
        {children}
      </div>
    </motion.div>
  );
}
