import { Outlet, useNavigate } from "react-router";
import { MotionConfig } from "motion/react";
import { Header } from "../components/Header";
import { useAppSession } from "../context/sessionStore";

/**
 * Root shell providing ambient gold-obsidian lighting, print-grade grain,
 * luxury Header, and minimal footer.
 */
const MainLayout = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, colorMode, toggleColorMode, logout } =
    useAppSession();

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{ backgroundImage: "var(--ambient-glow)" }}
        />

        <div
          aria-hidden="true"
          className="editorial-grain pointer-events-none fixed inset-0 z-0 opacity-[0.03]"
        />

        <Header
          isAuthenticated={isAuthenticated}
          userName={user.name}
          userEmail={user.email}
          colorMode={colorMode}
          onToggleColorMode={toggleColorMode}
          onLogout={logout}
          onAddExpense={() => navigate("/dashboard#quick-add")}
        />

        <main className="relative z-10 flex-1">
          <Outlet />
        </main>

        <footer className="relative z-10 border-t border-[var(--border-hairline)]">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-5 py-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:px-8">
            <div className="flex items-center gap-2.5">
              <span className="font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                AuraSpend
              </span>
              <span className="font-serif italic text-[var(--accent)]">
                Private
              </span>
              <span aria-hidden="true">·</span>
              <span>High-precision personal cashflow</span>
            </div>
            <div className="font-mono text-[11px] tracking-wider uppercase">
              AES-256 Local Vault · Zero Third-Party Noise
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
};

export default MainLayout;
