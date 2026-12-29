import { useEffect, useRef, useState, type PointerEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ScrollProgressBarProps {
  onScrubTo?: (targetY: number, immediate?: boolean) => void;
}

/**
 * Interactive vertical Y-axis GSAP ScrollTrigger scroll rail.
 * Reflects live scroll position and allows clicking or dragging with the mouse
 * to scrub smoothly along the Y axis.
 */
export function ScrollProgressBar({ onScrubTo }: ScrollProgressBarProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const isDraggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          if (isDraggingRef.current) return;
          const pct = Math.min(1, Math.max(0, self.progress));
          const rounded = Math.round(pct * 100);
          trackRef.current?.setAttribute("aria-valuenow", String(rounded));
          if (fillRef.current) {
            fillRef.current.style.transform = `scaleY(${pct})`;
          }
          if (thumbRef.current) {
            thumbRef.current.style.top = `${pct * 100}%`;
          }
          if (percentRef.current) {
            percentRef.current.textContent = `${rounded.toString().padStart(2, "0")}%`;
          }
        },
      });
    });

    return () => ctx.revert();
  }, []);

  const scrollFromPointer = (clientY: number, immediate: boolean) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.height <= 0) return;

    const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    const rounded = Math.round(ratio * 100);
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const targetY = ratio * maxScroll;

    track.setAttribute("aria-valuenow", String(rounded));
    if (fillRef.current) {
      fillRef.current.style.transform = `scaleY(${ratio})`;
    }
    if (thumbRef.current) {
      thumbRef.current.style.top = `${ratio * 100}%`;
    }
    if (percentRef.current) {
      percentRef.current.textContent = `${rounded.toString().padStart(2, "0")}%`;
    }

    if (onScrubTo) {
      onScrubTo(targetY, immediate);
    } else {
      window.scrollTo({
        top: targetY,
        behavior: immediate ? "instant" : "smooth",
      });
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    isDraggingRef.current = true;
    setIsDragging(true);
    scrollFromPointer(event.clientY, true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    scrollFromPointer(event.clientY, true);
  };

  const stopDragging = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    isDraggingRef.current = false;
    setIsDragging(false);
  };

  return (
    <aside
      aria-label="Vertical scroll control"
      className="fixed top-1/2 right-3.5 z-60 hidden -translate-y-1/2 flex-col items-center gap-2 select-none sm:flex md:right-4"
    >
      <span className="pointer-events-none font-mono text-[9px] uppercase tracking-widest text-(--text-muted)">
        Y
      </span>

      <div
        ref={trackRef}
        role="slider"
        aria-label="Drag to scroll vertically"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        title="Click or drag to scroll vertically"
        className={`group relative flex h-44 w-6 touch-none items-center justify-center ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <div className="relative h-full w-1.5 overflow-visible rounded-full bg-(--border-hairline) transition-all duration-200 group-hover:w-2">
          <div
            ref={fillRef}
            className="h-full w-full origin-top rounded-full bg-(--accent)"
            style={{ transform: "scaleY(0)" }}
          />
          <div
            ref={thumbRef}
            style={{ top: "0%" }}
            className={`absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-(--bg-canvas) bg-(--accent-bright) shadow-sm transition-transform duration-150 ${
              isDragging
                ? "scale-125"
                : "scale-90 group-hover:scale-115"
            }`}
          />
        </div>
      </div>

      <span
        ref={percentRef}
        className="pointer-events-none font-mono text-[9px] tabular-nums text-(--accent)"
      >
        00%
      </span>
    </aside>
  );
}
