import { useEffect, useRef } from "react";
import { Link } from "react-router";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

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

const BRAND_LETTERS = "VISHAL HUB".split("");

/**
 * Exact Sheryians-style multi-column footer with GSAP ScrollTrigger split-letter
 * upward reveal for the giant edge-to-edge VISHAL HUB brand signature.
 */
export function SheryiansFooter() {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = footerRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      gsap.from(".shery-footer-col", {
        y: 30,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: root,
          start: "top 88%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".shery-footer-letter", {
        y: 160,
        opacity: 0,
        duration: 1.05,
        stagger: 0.045,
        ease: "power4.out",
        scrollTrigger: {
          trigger: ".shery-big-text-wrap",
          start: "top 95%",
          toggleActions: "play none none reverse",
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={footerRef}
      className="relative z-10 overflow-hidden border-t border-(--border-hairline) bg-(--bg-glass) pt-16 pb-6 backdrop-blur-xl"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Exact Multi-Column Sheryians Footer Structure */}
        <div className="grid gap-10 pb-14 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand & GitHub */}
          <div className="shery-footer-col space-y-5 lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="font-machina text-xl font-normal text-(--text-primary)">
                AuraSpend
              </span>
              <span className="rounded-full border border-(--border-hairline) bg-(--bg-subtle) px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-(--accent)">
                Private Ledger
              </span>
            </div>
            <p className="max-w-sm font-manrope text-sm leading-relaxed font-light text-(--text-secondary)">
              Let&apos;s build disciplined financial clarity and high-precision
              expense workflows together.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://github.com/Vecnar46"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="VISHAL HUB GitHub"
                className="group inline-flex items-center gap-2.5 rounded-full border border-(--border-hairline) bg-(--bg-elevated) px-4 py-2 text-xs font-medium text-(--text-primary) transition-all duration-200 hover:-translate-y-0.5 hover:border-(--border-strong)"
              >
                <span className="text-(--accent)">
                  <GithubMark />
                </span>
                <span>GitHub · Vecnar46</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-(--text-muted) transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="shery-footer-col space-y-4 lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-primary)">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm font-light text-(--text-secondary)">
              <li>
                <Link
                  to="/"
                  className="inline-block transition-all duration-200 hover:-translate-y-0.5 hover:text-(--text-primary)"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="inline-block transition-all duration-200 hover:-translate-y-0.5 hover:text-(--text-primary)"
                >
                  Client Vault
                </Link>
              </li>
              <li>
                <Link
                  to="/signup"
                  className="inline-block transition-all duration-200 hover:-translate-y-0.5 hover:text-(--text-primary)"
                >
                  Open Account
                </Link>
              </li>
              <li>
                <Link
                  to="/loader"
                  className="inline-block transition-all duration-200 hover:-translate-y-0.5 hover:text-(--text-primary)"
                >
                  Vault Loader
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Community & Socials */}
          <div className="shery-footer-col space-y-4 lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-primary)">
              Community
            </h3>
            <ul className="space-y-2.5 text-sm font-light text-(--text-secondary)">
              <li>
                <a
                  href="https://github.com/Vecnar46"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-all duration-200 hover:-translate-y-0.5 hover:text-(--text-primary)"
                >
                  <GithubMark />
                  <span>GitHub</span>
                </a>
              </li>
              <li>
                <a
                  href="#architecture"
                  className="inline-block transition-all duration-200 hover:-translate-y-0.5 hover:text-(--text-primary)"
                >
                  Capabilities
                </a>
              </li>
              <li>
                <Link
                  to="/login"
                  className="inline-block transition-all duration-200 hover:-translate-y-0.5 hover:text-(--text-primary)"
                >
                  Access Ledger
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Get In Touch */}
          <div className="shery-footer-col space-y-4 lg:col-span-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-primary)">
              Developed By
            </h3>
            <p className="font-machina text-lg font-normal text-(--accent)">
              VishaldevHUB
            </p>
            <p className="font-mono text-xs text-(--text-secondary)">
              vishalChanda503@gmail.com
            </p>
            <p className="font-mono text-[11px] text-(--text-muted)">
              © {new Date().getFullYear()} VISHAL HUB. All rights reserved.
            </p>
          </div>
        </div>

        {/* Sheryians Big-Text GSAP Split-Letter Reveal */}
        <div className="shery-big-text-wrap overflow-hidden border-t border-(--border-hairline) pt-6 text-center">
          <h2
            aria-label="VISHAL HUB"
            className="font-machina text-[14vw] leading-[0.86] font-normal tracking-[-0.05em] text-(--text-primary) uppercase select-none sm:text-[13.5vw]"
          >
            {BRAND_LETTERS.map((char, idx) => (
              <span
                key={`${char}-${idx}`}
                className="shery-footer-letter inline-block will-change-transform"
              >
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </h2>
        </div>
      </div>
    </footer>
  );
}
