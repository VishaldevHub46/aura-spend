import { useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

function GithubMark() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0 text-(--accent)"
    >
      <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.64 3.01 8.58 7.18 9.97.52.1.72-.23.72-.5 0-.25-.01-1.08-.01-1.96-2.92.63-3.54-1.24-3.54-1.24-.48-1.21-1.17-1.53-1.17-1.53-.96-.65.07-.64.07-.64 1.06.08 1.62 1.09 1.62 1.09.94 1.61 2.47 1.15 3.07.88.1-.68.37-1.15.67-1.41-2.33-.26-4.78-1.16-4.78-5.18 0-1.14.41-2.08 1.08-2.81-.11-.27-.47-1.33.1-2.77 0 0 .88-.28 2.89 1.07a10.05 10.05 0 0 1 5.26 0c2-1.35 2.88-1.07 2.88-1.07.57 1.44.21 2.5.1 2.77.67.73 1.08 1.67 1.08 2.81 0 4.03-2.46 4.91-4.8 5.17.38.33.72.97.72 1.96 0 1.42-.01 2.56-.01 2.91 0 .28.19.61.73.5A10.5 10.5 0 0 0 22.5 12c0-5.8-4.7-10.5-10.5-10.5Z" />
    </svg>
  );
}
import { Header } from "../components/Header";
import { AuraPreloader } from "../components/PageLoader";
import { ScrollProgressBar } from "../components/ScrollProgressBar";
import { useAppSession } from "../context/sessionStore";

gsap.registerPlugin(ScrollTrigger);

const BOOT_SESSION_KEY = "auraspend_booted_v1";

/**
 * Root shell with Lenis + GSAP ScrollTrigger smooth scroll, ChaiCode live-motion
 * gradient background, initial vault preloader, and giant VISHAL HUB footer.
 */
const MainLayout = () => {
  const navigate = useNavigate();
  const {
    isAuthenticated,
    user,
    colorMode,
    toggleColorMode,
    logout,
    setQuickAddOpen,
  } = useAppSession();

  const [showPreloader, setShowPreloader] = useState(() => {
    try {
      return window.sessionStorage.getItem(BOOT_SESSION_KEY) !== "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  const handleFinishPreloader = () => {
    try {
      window.sessionStorage.setItem(BOOT_SESSION_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }
    setShowPreloader(false);
  };

  const handleLogEntryClick = () => {
    setQuickAddOpen(true);
    navigate("/dashboard");
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-(--bg-canvas) text-(--text-primary)">
        {/* GSAP ScrollTrigger Scroll Progress Indicator */}
        <ScrollProgressBar />

        {/* Initial Boot Preloader Curtain */}
        <AnimatePresence>
          {showPreloader && <AuraPreloader onComplete={handleFinishPreloader} />}
        </AnimatePresence>

        {/* ChaiCode-Inspired Live Motion Warm Gradient Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <motion.div
            animate={{
              x: [0, -32, 16, 0],
              y: [0, 22, -14, 0],
              scale: [1, 1.08, 0.96, 1],
            }}
            transition={{
              duration: 18,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`absolute -top-[24%] -right-[14%] h-[58%] w-[58%] rounded-full blur-3xl ${
              colorMode === "dark"
                ? "bg-[radial-gradient(closest-side,rgba(168,118,84,0.42),transparent)]"
                : "bg-[radial-gradient(closest-side,rgba(182,137,55,0.18),transparent)]"
            }`}
          />

          <motion.div
            animate={{
              scale: [1, 1.05, 0.98, 1],
              opacity: [0.85, 1, 0.85],
            }}
            transition={{
              duration: 14,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`absolute -bottom-[38%] left-1/2 h-[78%] w-[130%] -translate-x-1/2 rounded-full blur-3xl ${
              colorMode === "dark"
                ? "bg-[radial-gradient(closest-side,rgba(236,226,212,0.22)_0%,rgba(214,170,132,0.20)_35%,rgba(150,100,70,0.12)_65%,transparent)]"
                : "bg-[radial-gradient(closest-side,rgba(214,170,132,0.22)_0%,rgba(182,137,55,0.14)_45%,transparent)]"
            }`}
          />
        </div>

        <Header
          isAuthenticated={isAuthenticated}
          userName={user.name}
          userEmail={user.email}
          colorMode={colorMode}
          onToggleColorMode={toggleColorMode}
          onLogout={logout}
          onAddExpense={handleLogEntryClick}
        />

        <main className="relative z-10 flex-1">
          <Outlet />
        </main>

        {/* Sheryians-Style Giant Footer */}
        <footer className="relative z-10 overflow-hidden border-t border-(--border-hairline) bg-(--bg-glass) pt-14 pb-6 backdrop-blur-xl">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <div className="flex items-center gap-3">
                  <span className="font-machina text-lg font-normal text-(--text-primary)">
                    AuraSpend
                  </span>
                  <span className="rounded-full border border-(--border-hairline) bg-(--bg-subtle) px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-(--accent)">
                    Private Ledger
                  </span>
                </div>
                <p className="max-w-sm font-manrope text-sm leading-relaxed font-light text-(--text-secondary)">
                  Personal expense tracking and real-time cashflow visibility,
                  crafted with precision by VishaldevHUB.
                </p>

                <motion.a
                  href="https://github.com/Vecnar46"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  aria-label="VISHAL HUB GitHub profile"
                  className="inline-flex items-center gap-2.5 rounded-full border border-(--border-hairline) bg-(--bg-elevated) px-4 py-2 text-xs font-medium text-(--text-primary) transition hover:border-(--border-strong)"
                >
                  <GithubMark />
                  <span>github.com/Vecnar46</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-(--text-muted)" />
                </motion.a>
              </div>

              <div className="space-y-3 lg:col-span-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-muted)">
                  Navigation
                </p>
                <ul className="space-y-2 text-sm font-light text-(--text-secondary)">
                  <li>
                    <Link to="/" className="transition hover:text-(--text-primary)">
                      Overview
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/login"
                      className="transition hover:text-(--text-primary)"
                    >
                      Client Vault
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/signup"
                      className="transition hover:text-(--text-primary)"
                    >
                      Open Account
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/loader"
                      className="transition hover:text-(--text-primary)"
                    >
                      Vault Loader
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3 lg:col-span-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-muted)">
                  Creator
                </p>
                <p className="font-manrope text-sm font-light text-(--text-secondary)">
                  Developed by{" "}
                  <span className="font-machina font-normal text-(--accent)">
                    VishaldevHUB
                  </span>
                </p>
                <p className="font-mono text-[11px] text-(--text-muted)">
                  © {new Date().getFullYear()} VISHAL HUB. All rights reserved.
                </p>
              </div>
            </div>

            {/* Edge-to-Edge Giant Brand Display */}
            <div className="border-t border-(--border-hairline) pt-6">
              <p
                aria-label="VISHAL HUB"
                className="font-machina text-center text-[clamp(2.75rem,13.2vw,10.2rem)] leading-[0.88] font-normal tracking-[-0.04em] text-(--text-primary)/90 select-none"
              >
                VISHAL HUB
              </p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
};

export default MainLayout;
