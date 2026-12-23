import { useEffect, useRef } from "react";
import gsap from "gsap";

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
