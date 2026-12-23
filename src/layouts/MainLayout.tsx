import { useCallback, useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Header } from "../components/Header";
import { AuraPreloader } from "../components/PageLoader";
import { ScrollProgressBar } from "../components/ScrollProgressBar";
import { SheryiansFooter } from "../components/SheryiansFooter";
import { useAppSession } from "../context/sessionStore";

gsap.registerPlugin(ScrollTrigger);

/**
 * Root shell with Lenis + GSAP ScrollTrigger smooth scroll, Y-axis scroll rail,
 * ChaiCode live-motion warm background, fresh-load vault preloader, and Sheryians VISHAL HUB footer.
 */
const MainLayout = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const lenisRef = useRef<Lenis | null>(null);
  const {
    isAuthenticated,
    user,
    colorMode,
    toggleColorMode,
    logout,
    setQuickAddOpen,
  } = useAppSession();

  const [showPreloader, setShowPreloader] = useState(true);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.05,
      anchors: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    const rafId = window.requestAnimationFrame(() => {
      lenisRef.current?.resize();
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pathname]);

  const handleScrubTo = useCallback((targetY: number, immediate = true) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { immediate });
    } else {
      window.scrollTo({
        top: targetY,
        behavior: immediate ? "instant" : "smooth",
      });
    }
    ScrollTrigger.update();
  }, []);

  const handleLogEntryClick = () => {
    setQuickAddOpen(true);
    navigate("/dashboard");
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative isolate flex min-h-screen w-full max-w-full flex-col overflow-x-clip bg-(--bg-canvas) text-(--text-primary)">
        {/* Interactive Vertical Y-Axis GSAP ScrollTrigger Rail */}
        <ScrollProgressBar onScrubTo={handleScrubTo} />

        {/* Fresh-Load Preloader Curtain (runs once per mount/refresh, never during client navigation) */}
        <AnimatePresence
          onExitComplete={() => {
            lenisRef.current?.resize();
            ScrollTrigger.refresh();
          }}
        >
          {showPreloader && (
            <AuraPreloader onComplete={() => setShowPreloader(false)} />
          )}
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

        <main className="relative z-10 w-full min-w-0 flex-1 overflow-x-clip">
          <Outlet />
        </main>

        <SheryiansFooter />
      </div>
    </MotionConfig>
  );
};

export default MainLayout;
