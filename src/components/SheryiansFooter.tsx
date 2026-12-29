import { useEffect, useRef, type MouseEvent } from "react";
import { Link } from "react-router";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useAppSession } from "../context/sessionStore";

gsap.registerPlugin(ScrollTrigger);

const GITHUB_URL = "https://github.com/VishaldevHub46";
const GITHUB_HANDLE = "VishaldevHub46";

function GithubMark() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.64 3.01 8.58 7.18 9.97.52.1.72-.23.72-.5 0-.25-.01-1.08-.01-1.96-2.92.63-3.54-1.24-3.54-1.24-.48-1.21-1.17-1.53-1.17-1.53-.96-.65.07-.64.07-.64 1.06.08 1.62 1.09 1.62 1.09.94 1.61 2.47 1.15 3.07.88.1-.68.37-1.15.67-1.41-2.33-.26-4.78-1.16-4.78-5.18 0-1.14.41-2.08 1.08-2.81-.11-.27-.47-1.33.1-2.77 0 0 .88-.28 2.89 1.07a10.05 10.05 0 0 1 5.26 0c2-1.35 2.88-1.07 2.88-1.07.57 1.44.21 2.5.1 2.77.67.73 1.08 1.67 1.08 2.81 0 4.03-2.46 4.91-4.8 5.17.38.33.72.97.72 1.96 0 1.42-.01 2.56-.01 2.91 0 .28.19.61.73.5A10.5 10.5 0 0 0 22.5 12c0-5.8-4.7-10.5-10.5-10.5Z" />
    </svg>
  );
}

const DEVELOPER_ROWS = ["VISHAL", "HUB"] as const;

/**
 * Large architectural Footer: directory columns remain visible while ONLY the
 * 100vh Developer Name showcase reveals smoothly on scroll using pure GPU transforms.
 * Theme-aware cursor spotlight works in both Dark Mode and ResourceBoy Light Mode.
 */
export function SheryiansFooter() {
  const { colorMode } = useAppSession();
  const nameStageRef = useRef<HTMLDivElement>(null);
  const nameRevealRef = useRef<HTMLDivElement>(null);
  const textBoxRef = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const textRawX = useMotionValue(0);
  const textRawY = useMotionValue(0);
  const rawOpacity = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 160, damping: 24 });
  const springY = useSpring(rawY, { stiffness: 160, damping: 24 });
  const textSpringX = useSpring(textRawX, { stiffness: 160, damping: 24 });
  const textSpringY = useSpring(textRawY, { stiffness: 160, damping: 24 });
  const spotlightOpacity = useSpring(rawOpacity, {
    stiffness: 110,
    damping: 22,
  });

  const spotlightGradientDark = useMotionTemplate`radial-gradient(360px circle at ${textSpringX}px ${textSpringY}px, #faf6f1 0%, #fed7aa 32%, rgba(251, 146, 60, 0.56) 56%, transparent 82%)`;
  const spotlightGradientLight = useMotionTemplate`radial-gradient(360px circle at ${textSpringX}px ${textSpringY}px, #121214 0%, #b43e12 38%, rgba(180, 62, 18, 0.36) 64%, transparent 84%)`;

  const stageHaloDark = useMotionTemplate`radial-gradient(460px circle at ${springX}px ${springY}px, rgba(251, 146, 60, 0.09) 0%, transparent 72%)`;
  const stageHaloLight = useMotionTemplate`radial-gradient(460px circle at ${springX}px ${springY}px, rgba(184, 60, 12, 0.045) 0%, transparent 72%)`;

  useEffect(() => {
    const stageEl = nameStageRef.current;
    const revealEl = nameRevealRef.current;
    if (!stageEl || !revealEl) return;

    const ctx = gsap.context(() => {
      // Pure GPU opacity + transform scroll reveal (no heavy clipPath repaints)
      gsap.fromTo(
        revealEl,
        { opacity: 0, y: 90 },
        {
          opacity: 1,
          y: 0,
          ease: "power3.out",
          scrollTrigger: {
            trigger: stageEl,
            start: "top 92%",
            end: "top 24%",
            scrub: 0.55,
          },
        }
      );

      gsap.fromTo(
        [".shery-stage-rule-top", ".shery-stage-rule-bottom"],
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: stageEl,
            start: "top 86%",
            end: "top 22%",
            scrub: 0.55,
          },
        }
      );

      gsap.fromTo(
        ".shery-meta-left",
        { x: -28, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: stageEl,
            start: "top 82%",
            end: "top 22%",
            scrub: 0.55,
          },
        }
      );

      gsap.fromTo(
        ".shery-meta-right",
        { x: 28, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: stageEl,
            start: "top 82%",
            end: "top 22%",
            scrub: 0.55,
          },
        }
      );

      gsap.fromTo(
        ".shery-stage-row-0",
        { x: -28 },
        {
          x: 0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: stageEl,
            start: "top 88%",
            end: "top 20%",
            scrub: 0.6,
          },
        }
      );

      gsap.fromTo(
        ".shery-stage-row-1",
        { x: 28 },
        {
          x: 0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: stageEl,
            start: "top 88%",
            end: "top 20%",
            scrub: 0.6,
          },
        }
      );

      [".shery-footer-base-letter", ".shery-footer-glow-letter"].forEach(
        (selector) => {
          gsap.fromTo(
            selector,
            {
              y: 110,
              rotateX: -45,
              opacity: 0,
              transformOrigin: "50% 100%",
            },
            {
              y: 0,
              rotateX: 0,
              opacity: 1,
              stagger: 0.035,
              ease: "power3.out",
              scrollTrigger: {
                trigger: stageEl,
                start: "top 86%",
                end: "top 18%",
                scrub: 0.55,
              },
            }
          );
        }
      );
    }, stageEl);

    return () => ctx.revert();
  }, []);

  const handleNameMove = (event: MouseEvent<HTMLDivElement>) => {
    const stageRect = event.currentTarget.getBoundingClientRect();
    rawX.set(event.clientX - stageRect.left);
    rawY.set(event.clientY - stageRect.top);
    const textEl = textBoxRef.current;
    if (textEl) {
      const textRect = textEl.getBoundingClientRect();
      textRawX.set(event.clientX - textRect.left);
      textRawY.set(event.clientY - textRect.top);
    }
    rawOpacity.set(1);
  };

  const handleNameLeave = () => {
    rawOpacity.set(0);
  };

  return (
    <footer className="relative z-10 border-t border-(--border-hairline) bg-(--bg-elevated)/92">
      {/* Always-Visible Large Directory Columns */}
      <div className="mx-auto max-w-7xl px-5 pt-16 pb-16 sm:px-8 sm:pt-24 sm:pb-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="flex items-center gap-3">
              <Link
                to="/"
                className="whitespace-nowrap font-zen text-[17px] leading-none font-normal tracking-[0.01em] text-(--text-primary) transition-opacity hover:opacity-80 sm:text-[20px]"
              >
                Aura Spend
              </Link>
              <span className="inline-flex items-center gap-1.5 rounded border border-(--border-hairline) bg-(--bg-subtle) px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-(--accent)">
                <motion.span
                  animate={{ scale: [1, 1.35, 1], opacity: [0.6, 1, 0.6] }}
                  transition={{
                    duration: 2.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="h-1.5 w-1.5 rounded-full bg-(--accent)"
                />
                <span>Private Ledger</span>
              </span>
            </div>
            <p className="max-w-md font-manrope text-base leading-relaxed font-normal text-(--text-secondary)">
              Structured expense telemetry and real-time cap discipline built
              for calm personal finance control.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <motion.a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="VISHAL HUB GitHub"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className="group inline-flex items-center gap-2.5 rounded-lg border border-(--border-strong) bg-(--bg-canvas) px-4 py-2.5 font-machina text-xs font-bold text-(--text-primary) transition-colors hover:bg-(--bg-subtle)"
              >
                <span className="text-(--accent) transition-transform duration-300 group-hover:rotate-12">
                  <GithubMark />
                </span>
                <span className="font-zen text-[11px] font-normal tracking-[0.02em]">
                  GitHub · {GITHUB_HANDLE}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-(--text-muted) transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-(--accent)" />
              </motion.a>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-primary)">
              Platform
            </h3>
            <ul className="space-y-3 text-sm font-medium text-(--text-secondary)">
              {[
                { label: "Home", to: "/" },
                { label: "Budget Planner", to: "/planner" },
                { label: "Architecture", to: "/architecture" },
                { label: "Releases", to: "/releases" },
                { label: "Vault Loader", to: "/loader" },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 transition-all duration-200 hover:translate-x-1 hover:text-(--text-primary)"
                  >
                    <span className="h-px w-0 bg-(--accent) transition-all duration-200 group-hover:w-2.5" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-primary)">
              Community
            </h3>
            <ul className="space-y-3 text-sm font-medium text-(--text-secondary)">
              <li>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 transition-all duration-200 hover:translate-x-1 hover:text-(--text-primary)"
                >
                  <span className="text-(--accent) transition-transform duration-200 group-hover:scale-110">
                    <GithubMark />
                  </span>
                  <span>GitHub</span>
                </a>
              </li>
              <li>
                <Link
                  to="/signup"
                  className="group inline-flex items-center gap-1.5 transition-all duration-200 hover:translate-x-1 hover:text-(--text-primary)"
                >
                  <span className="h-px w-0 bg-(--accent) transition-all duration-200 group-hover:w-2.5" />
                  <span>Create Account</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="group inline-flex items-center gap-1.5 transition-all duration-200 hover:translate-x-1 hover:text-(--text-primary)"
                >
                  <span className="h-px w-0 bg-(--accent) transition-all duration-200 group-hover:w-2.5" />
                  <span>Access Ledger</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 lg:col-span-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-primary)">
              Developed By
            </h3>
            <motion.p
              whileHover={{ x: 3 }}
              transition={{ type: "spring", stiffness: 360, damping: 24 }}
              className="inline-block font-zen text-[13.5px] font-normal tracking-[0.02em] text-(--accent) uppercase"
            >
              VishaldevHUB
            </motion.p>
            <p className="font-zen text-[11px] font-normal tracking-[0.01em] text-(--text-secondary)">
              github.com/VishaldevHub46
            </p>
            <p className="font-mono text-[11px] text-(--text-muted)">
              © {new Date().getFullYear()}{" "}
              <span className="font-zen text-[10px] font-normal tracking-[0.02em] text-(--text-primary)">
                VISHAL HUB
              </span>
              . All rights reserved.
            </p>
          </div>
        </div>
      </div>

      {/* Dedicated Full-100vh Padded Developer Name Reveal Stage */}
      <div
        ref={nameStageRef}
        className="relative overflow-hidden border-t border-(--border-hairline) bg-(--bg-canvas)"
      >
        <div
          ref={nameRevealRef}
          onMouseMove={handleNameMove}
          onMouseLeave={handleNameLeave}
          className="relative mx-auto flex min-h-screen max-w-[1440px] cursor-default flex-col justify-between px-4 pt-20 pb-14 opacity-0 sm:px-10 sm:py-24 lg:px-12 lg:py-28"
        >
          <motion.div
            aria-hidden="true"
            style={{
              backgroundImage:
                colorMode === "dark" ? stageHaloDark : stageHaloLight,
              opacity: spotlightOpacity,
            }}
            className="pointer-events-none absolute inset-0"
          />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 font-mono text-[11px] uppercase tracking-[0.2em] text-(--text-muted)">
              <span className="shery-meta-left">
                Developer Signature ·{" "}
                <span className="font-zen text-[10px] font-normal tracking-[0.04em] text-(--accent)">
                  {GITHUB_HANDLE}
                </span>
              </span>
              <span className="shery-meta-right">Private Ledger Engineering</span>
            </div>
            <div className="shery-stage-rule-top h-px w-full origin-left bg-(--border-hairline)" />
          </div>

          <div className="relative z-10 my-auto py-10 text-center [perspective:1200px] sm:py-16">
            <div ref={textBoxRef} className="relative mx-auto w-full">
              <h2
                aria-label="VISHAL HUB"
                className="flex flex-row flex-nowrap items-center justify-center gap-x-[0.26em] whitespace-nowrap font-zen text-[clamp(1.75rem,8.8vw,8.75rem)] leading-none font-normal tracking-[-0.02em] text-(--text-primary)/22 uppercase select-none"
              >
                {DEVELOPER_ROWS.map((word, rowIdx) => (
                  <span
                    key={`base-row-${word}`}
                    className={`shery-stage-row-${rowIdx} inline-flex shrink-0 whitespace-nowrap will-change-transform`}
                  >
                    {word.split("").map((char, idx) => (
                      <span
                        key={`base-${word}-${char}-${idx}`}
                        className="shery-footer-base-letter inline-block will-change-transform"
                      >
                        {char}
                      </span>
                    ))}
                  </span>
                ))}
              </h2>

              <motion.h2
                aria-hidden="true"
                style={{
                  backgroundImage:
                    colorMode === "dark"
                      ? spotlightGradientDark
                      : spotlightGradientLight,
                  opacity: spotlightOpacity,
                }}
                className="pointer-events-none absolute inset-0 flex flex-row flex-nowrap items-center justify-center gap-x-[0.26em] whitespace-nowrap bg-clip-text font-zen text-[clamp(1.75rem,8.8vw,8.75rem)] leading-none font-normal tracking-[-0.02em] text-transparent uppercase select-none"
              >
                {DEVELOPER_ROWS.map((word, rowIdx) => (
                  <span
                    key={`glow-row-${word}`}
                    className={`shery-stage-row-${rowIdx} inline-flex shrink-0 whitespace-nowrap will-change-transform`}
                  >
                    {word.split("").map((char, idx) => (
                      <span
                        key={`glow-${word}-${char}-${idx}`}
                        className="shery-footer-glow-letter inline-block will-change-transform"
                      >
                        {char}
                      </span>
                    ))}
                  </span>
                ))}
              </motion.h2>
            </div>
          </div>

          <div className="relative z-10">
            <div className="shery-stage-rule-bottom h-px w-full origin-right bg-(--border-hairline)" />
            <div className="flex flex-wrap items-center justify-between gap-4 pt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-(--text-muted)">
              <span className="shery-meta-left">
                Hover Across Signature To Illuminate
              </span>
              <motion.a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ x: -3 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className="shery-meta-right group inline-flex items-center gap-2 font-semibold text-(--accent) transition-colors hover:text-(--text-primary)"
              >
                <span className="transition-transform duration-300 group-hover:rotate-12">
                  <GithubMark />
                </span>
                <span className="font-zen text-[10.5px] font-normal tracking-[0.02em]">
                  github.com/{GITHUB_HANDLE}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </motion.a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
