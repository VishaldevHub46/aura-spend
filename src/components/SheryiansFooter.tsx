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
 * Large architectural Footer: directory columns stay permanently visible with rich
 * interactive micro-animations, while ONLY the full-100vh padded Developer Name
 * showcase hides initially and reveals on scroll via 3D staggered GSAP motion
 * plus a dual-layer cursor spotlight.
 */
export function SheryiansFooter() {
  const nameStageRef = useRef<HTMLDivElement>(null);
  const nameRevealRef = useRef<HTMLDivElement>(null);

  // Smooth spring coordinates for the mouse-follow color gradient + halo on VISHAL HUB
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawOpacity = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 150, damping: 24 });
  const springY = useSpring(rawY, { stiffness: 150, damping: 24 });
  const spotlightOpacity = useSpring(rawOpacity, {
    stiffness: 110,
    damping: 22,
  });

  const spotlightGradient = useMotionTemplate`radial-gradient(360px circle at ${springX}px ${springY}px, #fff6ea 0%, #e7be96 28%, rgba(214, 170, 132, 0.58) 56%, transparent 82%)`;
  const stageHaloGradient = useMotionTemplate`radial-gradient(460px circle at ${springX}px ${springY}px, rgba(214, 170, 132, 0.14) 0%, rgba(214, 170, 132, 0.04) 45%, transparent 75%)`;

  useEffect(() => {
    const stageEl = nameStageRef.current;
    const revealEl = nameRevealRef.current;
    if (!stageEl || !revealEl) return;

    const ctx = gsap.context(() => {
      // Reveal container curtain smoothly tied to downward scroll
      gsap.fromTo(
        revealEl,
        {
          opacity: 0,
          y: 120,
          clipPath: "inset(28% 0% 0% 0%)",
        },
        {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "power3.out",
          scrollTrigger: {
            trigger: stageEl,
            start: "top 92%",
            end: "top 24%",
            scrub: 0.7,
          },
        }
      );

      // Draw architectural top & bottom divider lines horizontally on scroll
      gsap.fromTo(
        [".shery-stage-rule-top", ".shery-stage-rule-bottom"],
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: stageEl,
            start: "top 86%",
            end: "top 20%",
            scrub: 0.75,
          },
        }
      );

      // Corner metadata slide convergence
      gsap.fromTo(
        ".shery-meta-left",
        { x: -32, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: stageEl,
            start: "top 82%",
            end: "top 22%",
            scrub: 0.7,
          },
        }
      );

      gsap.fromTo(
        ".shery-meta-right",
        { x: 32, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: stageEl,
            start: "top 82%",
            end: "top 22%",
            scrub: 0.7,
          },
        }
      );

      // Row horizontal drift convergence (synced identically for base & spotlight layers)
      gsap.fromTo(
        ".shery-stage-row-0",
        { x: -36 },
        {
          x: 0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: stageEl,
            start: "top 88%",
            end: "top 18%",
            scrub: 0.8,
          },
        }
      );

      gsap.fromTo(
        ".shery-stage-row-1",
        { x: 36 },
        {
          x: 0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: stageEl,
            start: "top 88%",
            end: "top 18%",
            scrub: 0.8,
          },
        }
      );

      // 3D character rise & perspective unfold (identical timing for base & glow layers)
      [".shery-footer-base-letter", ".shery-footer-glow-letter"].forEach(
        (selector) => {
          gsap.fromTo(
            selector,
            {
              y: 140,
              rotateX: -52,
              scale: 0.9,
              opacity: 0,
              transformOrigin: "50% 100%",
            },
            {
              y: 0,
              rotateX: 0,
              scale: 1,
              opacity: 1,
              stagger: 0.04,
              ease: "power4.out",
              scrollTrigger: {
                trigger: stageEl,
                start: "top 86%",
                end: "top 18%",
                scrub: 0.75,
              },
            }
          );
        }
      );
    }, stageEl);

    return () => ctx.revert();
  }, []);

  const handleNameMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    rawX.set(event.clientX - rect.left);
    rawY.set(event.clientY - rect.top);
    rawOpacity.set(1);
  };

  const handleNameLeave = () => {
    rawOpacity.set(0);
  };

  return (
    <footer className="relative z-10 border-t border-(--border-hairline) bg-(--bg-elevated)">
      {/* Always-Visible Large Swiss Footer Directory Columns with Tactile Motion */}
      <div className="mx-auto max-w-7xl px-5 pt-20 pb-20 sm:px-8 sm:pt-28 sm:pb-24">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand & Interactive GitHub Pill */}
          <div className="space-y-6 lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="font-machina text-2xl font-normal text-(--text-primary)">
                AuraSpend
              </span>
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
            <p className="max-w-md font-manrope text-base leading-relaxed font-light text-(--text-secondary)">
              Swiss-grid public ledger discipline paired with a Linear/Vercel
              minimalist financial workspace built for private cashflow clarity.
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
                className="group inline-flex items-center gap-2.5 rounded-lg border border-(--border-hairline) bg-(--bg-canvas) px-4 py-2.5 text-xs font-medium text-(--text-primary) transition-colors hover:border-(--border-strong) hover:bg-(--bg-subtle)"
              >
                <span className="text-(--accent) transition-transform duration-300 group-hover:rotate-12">
                  <GithubMark />
                </span>
                <span>GitHub · {GITHUB_HANDLE}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-(--text-muted) transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-(--accent)" />
              </motion.a>
            </div>
          </div>

          {/* Column 2: Platform Links */}
          <div className="space-y-5 lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-primary)">
              Company
            </h3>
            <ul className="space-y-3 text-sm font-light text-(--text-secondary)">
              {[
                { label: "Home", to: "/" },
                { label: "Client Vault", to: "/login" },
                { label: "Open Account", to: "/signup" },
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

          {/* Column 3: Community */}
          <div className="space-y-5 lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-primary)">
              Community
            </h3>
            <ul className="space-y-3 text-sm font-light text-(--text-secondary)">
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
                <a
                  href="#architecture"
                  className="group inline-flex items-center gap-1.5 transition-all duration-200 hover:translate-x-1 hover:text-(--text-primary)"
                >
                  <span className="h-px w-0 bg-(--accent) transition-all duration-200 group-hover:w-2.5" />
                  <span>Capabilities</span>
                </a>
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

          {/* Column 4: Developed By */}
          <div className="space-y-4 lg:col-span-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-primary)">
              Developed By
            </h3>
            <motion.p
              whileHover={{ x: 3 }}
              transition={{ type: "spring", stiffness: 360, damping: 24 }}
              className="inline-block font-machina text-xl font-normal text-(--accent)"
            >
              VishaldevHUB
            </motion.p>
            <p className="font-mono text-xs text-(--text-secondary)">
              vishalChanda503@gmail.com
            </p>
            <p className="font-mono text-[11px] text-(--text-muted)">
              © {new Date().getFullYear()} VISHAL HUB. All rights reserved.
            </p>
          </div>
        </div>
      </div>

      {/* Dedicated Full-100vh Padded Developer Name Reveal Stage (Hidden Until Scrolled Down) */}
      <div
        ref={nameStageRef}
        className="relative overflow-hidden border-t border-(--border-hairline) bg-(--bg-canvas)"
      >
        <div
          ref={nameRevealRef}
          onMouseMove={handleNameMove}
          onMouseLeave={handleNameLeave}
          className="relative mx-auto flex min-h-screen max-w-[1440px] cursor-default flex-col justify-between px-6 py-16 opacity-0 sm:px-14 sm:py-24 lg:px-24 lg:py-28"
        >
          {/* Subtle Ambient Radial Hover Halo Strictly Inside Stage Bounds */}
          <motion.div
            aria-hidden="true"
            style={{
              backgroundImage: stageHaloGradient,
              opacity: spotlightOpacity,
            }}
            className="pointer-events-none absolute inset-0"
          />

          {/* Top Stage Coordinate Line & Scroll-Drawn Rule */}
          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 font-mono text-[11px] uppercase tracking-[0.2em] text-(--text-muted)">
              <span className="shery-meta-left">
                Developer Signature · {GITHUB_HANDLE}
              </span>
              <span className="shery-meta-right">Scroll Reveal Showcase</span>
            </div>
            <div className="shery-stage-rule-top h-px w-full origin-left bg-(--border-hairline)" />
          </div>

          {/* Monumental Stacked Display Name (VISHAL + HUB, 3D Scroll Unfold + Mouse Spotlight) */}
          <div className="relative z-10 my-auto py-12 text-center [perspective:1200px] sm:py-16">
            <div className="relative mx-auto w-full">
              {/* Base Muted Typography Layer */}
              <h2
                aria-label="VISHAL HUB"
                className="flex flex-col items-center justify-center gap-y-2 font-machina text-[clamp(4.2rem,15.5vw,13.5rem)] leading-[0.84] font-normal tracking-[-0.045em] text-(--text-primary)/22 uppercase select-none"
              >
                {DEVELOPER_ROWS.map((word, rowIdx) => (
                  <span
                    key={`base-row-${word}`}
                    className={`shery-stage-row-${rowIdx} inline-flex whitespace-nowrap will-change-transform`}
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

              {/* Smooth Mouse-Follow Color Gradient Spotlight Layer */}
              <motion.h2
                aria-hidden="true"
                style={{
                  backgroundImage: spotlightGradient,
                  opacity: spotlightOpacity,
                }}
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-y-2 bg-clip-text font-machina text-[clamp(4.2rem,15.5vw,13.5rem)] leading-[0.84] font-normal tracking-[-0.045em] text-transparent uppercase select-none"
              >
                {DEVELOPER_ROWS.map((word, rowIdx) => (
                  <span
                    key={`glow-row-${word}`}
                    className={`shery-stage-row-${rowIdx} inline-flex whitespace-nowrap will-change-transform`}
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

          {/* Bottom Scroll-Drawn Rule & Animated GitHub Colophon Link */}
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
                className="shery-meta-right group inline-flex items-center gap-2 text-(--accent) transition-colors hover:text-(--text-primary)"
              >
                <span className="transition-transform duration-300 group-hover:rotate-12">
                  <GithubMark />
                </span>
                <span>github.com/{GITHUB_HANDLE}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </motion.a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
