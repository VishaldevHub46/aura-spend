import { Outlet, useNavigate } from "react-router";
import { MotionConfig } from "motion/react";
import { Header } from "../components/Header";
import { useAppSession } from "../context/sessionStore";

/**
 * Root shell using solid Sheryians-style #0c0c0c background, sticky Header,
 * and clean footer.
 */
const MainLayout = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, colorMode, toggleColorMode, logout } =
    useAppSession();

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <Header
          isAuthenticated={isAuthenticated}
          userName={user.name}
          userEmail={user.email}
          colorMode={colorMode}
          onToggleColorMode={toggleColorMode}
          onLogout={logout}
          onAddExpense={() => navigate("/dashboard#quick-add")}
        />

        <main className="flex-1">
          <Outlet />
        </main>

        <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-5 py-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:px-8">
            <div className="flex items-center gap-2.5">
              <span className="font-machina text-sm font-normal text-[var(--text-primary)]">
                AuraSpend
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-manrope font-light">
                Private cashflow &amp; expense ledger
              </span>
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
