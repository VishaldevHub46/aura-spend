import type { MouseEvent, ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react";
import { cn } from "../lib/utils";

interface PointerSpotlightSurfaceProps {
  children: ReactNode;
  className?: string;
  hoverLift?: number;
  spotRadius?: number;
}

/**
 * Reusable cursor-reactive Swiss surface that softly illuminates under mouse hover
 * and responds with smooth Framer Motion spring motion without boundary clipping.
 */
export function PointerSpotlightSurface({
  children,
  className,
  hoverLift = 0,
  spotRadius = 260,
}: PointerSpotlightSurfaceProps) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawAlpha = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 200, damping: 26 });
  const springY = useSpring(rawY, { stiffness: 200, damping: 26 });
  const opacity = useSpring(rawAlpha, { stiffness: 150, damping: 24 });

  const surfaceGlow = useMotionTemplate`radial-gradient(${spotRadius}px circle at ${springX}px ${springY}px, rgba(214, 170, 132, 0.085) 0%, transparent 76%)`;

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    rawX.set(event.clientX - rect.left);
    rawY.set(event.clientY - rect.top);
    rawAlpha.set(1);
  };

  const handleMouseLeave = () => {
    rawAlpha.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={hoverLift !== 0 ? { y: hoverLift } : undefined}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={cn("relative overflow-hidden", className)}
    >
      <motion.div
        aria-hidden="true"
        style={{ backgroundImage: surfaceGlow, opacity }}
        className="pointer-events-none absolute inset-0"
      />
      <div className="relative z-10 flex h-full flex-col justify-between">
        {children}
      </div>
    </motion.div>
  );
}
