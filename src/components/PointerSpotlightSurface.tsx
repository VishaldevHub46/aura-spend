import { useState, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { cn } from "../lib/utils";

interface PointerSpotlightSurfaceProps {
  children: ReactNode;
  className?: string;
  hoverLift?: number;
  spotRadius?: number;
  enableTilt?: boolean;
}

/**
 * ChaiCode Cohort-inspired interactive card surface: combines smooth spring 3D tilt,
 * warm ember perimeter glow, and tactile micro-lift (gated cleanly to fine mouse pointers).
 */
export function PointerSpotlightSurface({
  children,
  className,
  hoverLift = -6,
  spotRadius = 300,
  enableTilt = true,
}: PointerSpotlightSurfaceProps) {
  const [finePointer] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawNormX = useMotionValue(0.5);
  const rawNormY = useMotionValue(0.5);
  const rawAlpha = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 220, damping: 26 });
  const springY = useSpring(rawY, { stiffness: 220, damping: 26 });
  const normX = useSpring(rawNormX, { stiffness: 180, damping: 24 });
  const normY = useSpring(rawNormY, { stiffness: 180, damping: 24 });
  const opacity = useSpring(rawAlpha, { stiffness: 150, damping: 24 });

  const rotateX = useTransform(normY, [0, 1], [4.2, -4.2]);
  const rotateY = useTransform(normX, [0, 1], [-4.2, 4.2]);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!finePointer || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const localX = event.clientX - rect.left;
    const localY = event.clientY - rect.top;
    rawX.set(localX);
    rawY.set(localY);
    rawNormX.set(Math.min(1, Math.max(0, localX / Math.max(1, rect.width))));
    rawNormY.set(Math.min(1, Math.max(0, localY / Math.max(1, rect.height))));
    rawAlpha.set(1);
  };

  const handlePointerLeave = () => {
    rawAlpha.set(0);
    rawNormX.set(0.5);
    rawNormY.set(0.5);
  };

  return (
    <motion.div
      onPointerMove={finePointer ? handlePointerMove : undefined}
      onPointerLeave={finePointer ? handlePointerLeave : undefined}
      whileHover={finePointer && hoverLift !== 0 ? { y: hoverLift } : undefined}
      style={
        finePointer && enableTilt
          ? {
              transformPerspective: 1000,
              rotateX,
              rotateY,
            }
          : undefined
      }
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={cn("relative overflow-hidden will-change-transform", className)}
    >
      {finePointer && (
        <>
          <motion.div
            aria-hidden="true"
            style={{
              x: springX,
              y: springY,
              opacity,
              width: spotRadius * 2,
              height: spotRadius * 2,
              background:
                "radial-gradient(circle, var(--pointer-spot) 0%, transparent 70%)",
            }}
            className="pointer-events-none absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full"
          />
          <motion.div
            aria-hidden="true"
            style={{ opacity }}
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-(--accent)/75 to-transparent"
          />
        </>
      )}
      <div className="relative z-10 flex h-full flex-col justify-between">
        {children}
      </div>
    </motion.div>
  );
}
