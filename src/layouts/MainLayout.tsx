import { useCallback, useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, MotionConfig } from "motion/react";
import { Header } from "../components/Header";
import { ThreeBackgroundLayer } from "../components/ThreeBackgroundLayer";
import { AuraPreloader } from "../components/PageLoader";
import { ScrollProgressBar } from "../components/ScrollProgressBar";
import { SheryiansFooter } from "../components/SheryiansFooter";
import { TooltipProvider } from "../components/ui/tooltip";
import { useAppSession } from "../context/sessionStore";

gsap.registerPlugin(ScrollTrigger);

/**
 * Root shell enforcing fresh top-of-page scroll on reloads, Lenis + ScrollTrigger sync,
 * crisp Swiss International Grid backdrop (zero blurry glitter), preloader curtain, and footer.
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
    // Ensure reload always starts cleanly from the top instead of restoring old scroll position
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.05,
      anchors: true,
    });
    lenisRef.current = lenis;
    lenis.scrollTo(0, { immediate: true, force: true });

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
      lenisRef.current.scrollTo(0, { immediate: true, force: true });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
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
      <TooltipProvider delayDuration={180}>
        <div className="relative isolate flex min-h-screen w-full max-w-full flex-col overflow-x-clip bg-(--bg-canvas) text-(--text-primary)">
          {/* Interactive Vertical Y-Axis GSAP ScrollTrigger Rail */}
          <ScrollProgressBar onScrubTo={handleScrubTo} />

          {/* Fresh-Load Preloader Curtain (guarantees page starts at y=0 on exit) */}
          <AnimatePresence
            onExitComplete={() => {
              window.scrollTo({ top: 0, left: 0, behavior: "instant" });
              lenisRef.current?.scrollTo(0, { immediate: true, force: true });
              lenisRef.current?.resize();
              ScrollTrigger.refresh();
            }}
          >
            {showPreloader && (
              <AuraPreloader onComplete={() => setShowPreloader(false)} />
            )}
          </AnimatePresence>

          {/* Subtle Architectural Coordinate Grid (never glares in Light Mode) */}
          <div
            aria-hidden="true"
            className="syntax-grid-bg pointer-events-none fixed inset-0 -z-20"
          />

          {/* WebGL + Three.js 3D Architectural Geometric Background */}
          <ThreeBackgroundLayer colorMode={colorMode} />

          <Header
            isAuthenticated={isAuthenticated}
            userAlias={user.alias}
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
      </TooltipProvider>
    </MotionConfig>
  );
};

export default MainLayout;
