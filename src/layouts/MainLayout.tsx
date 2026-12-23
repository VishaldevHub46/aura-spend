import { useState } from "react";
import { Link, Outlet, useNavigate } from "react-router";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Header } from "../components/Header";
import { AuraPreloader } from "../components/PageLoader";
import { ScrollProgressBar } from "../components/ScrollProgressBar";
import { useAppSession } from "../context/sessionStore";

const BOOT_SESSION_KEY = "auraspend_booted_v1";

/**
 * Root shell with ChaiCode-inspired live-motion warm radial glow background,
 * GSAP ScrollTrigger scroll progress bar, initial vault preloader, and VishaldevHUB footer.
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
          {showPreloader && (
            <AuraPreloader onComplete={handleFinishPreloader} />
          )}
        </AnimatePresence>

        {/* ChaiCode-Inspired Live Motion Warm Gradient Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          {/* Top-Right Warm Copper / Amber Orb */}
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

          {/* Bottom-Center Rising ChaiCode Warm Cream & Amber Glow */}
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

        <footer className="relative z-10 border-t border-(--border-hairline) bg-(--bg-glass) backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-5 py-7 sm:flex-row sm:items-center sm:px-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-machina text-sm font-normal text-(--text-primary)">
                AuraSpend
              </span>
              <span aria-hidden="true" className="text-(--text-muted)">
                ·
              </span>
              <span className="font-manrope text-xs font-light text-(--text-secondary)">
                Personal Cashflow &amp; Expense Ledger
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/loader"
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-(--text-muted) transition hover:text-(--accent)"
              >
                Vault Loader
              </Link>
              <span aria-hidden="true" className="text-(--border-strong)">
                |
              </span>
              <p className="font-manrope text-xs font-light text-(--text-secondary)">
                Developed by{" "}
                <span className="font-machina text-sm font-normal tracking-tight text-(--accent)">
                  VishaldevHUB
                </span>
              </p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
};

export default MainLayout;
