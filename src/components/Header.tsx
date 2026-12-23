import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Plus,
  Sun,
  X,
} from "lucide-react";

export interface FloodHeaderProps {
  isAuthenticated?: boolean;
  userName?: string;
  userEmail?: string;
  colorMode?: "light" | "dark";
  onToggleColorMode?: () => void;
  onLogout?: () => void;
  onAddExpense?: () => void;
}

const EASE_LUXURY: [number, number, number, number] = [0.22, 1, 0.36, 1];

function AuraCrest() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="0.75"
        y="0.75"
        width="26.5"
        height="26.5"
        rx="8"
        stroke="var(--border-strong)"
        strokeWidth="1"
      />
      <path
        d="M8.5 19.5L14 7.5L19.5 19.5"
        stroke="var(--accent)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.75 15.5H17.25"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Luxury private-banking navigation bar.
 * When unauthenticated, exposes only landing section anchors and auth triggers
 * so internal workspace routes remain completely hidden.
 */
export function Header({
  isAuthenticated = false,
  userName = "Vishal",
  userEmail = "vishal@auraspend.app",
  colorMode = "dark",
  onToggleColorMode,
  onLogout,
  onAddExpense,
}: FloodHeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [profileOpenPath, setProfileOpenPath] = useState<string | null>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const mobileOpen = mobileOpenPath === location.pathname;
  const profileOpen = profileOpenPath === location.pathname;
  const setMobileOpen = (open: boolean) =>
    setMobileOpenPath(open ? location.pathname : null);
  const setProfileOpen = (open: boolean) =>
    setProfileOpenPath(open ? location.pathname : null);

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  useEffect(() => {
    if (!mobileOpen && !profileOpen) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpenPath(null);
        setProfileOpenPath(null);
      }
    };

    const handlePointer = (event: MouseEvent) => {
      if (
        profileOpen &&
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpenPath(null);
      }
    };

    window.addEventListener("keydown", handleKey);
    window.addEventListener("mousedown", handlePointer);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("mousedown", handlePointer);
    };
  }, [mobileOpen, profileOpen]);

  const handleAnchorClick = (sectionId: string) => {
    setMobileOpenPath(null);
    if (location.pathname !== "/") {
      navigate("/");
      window.setTimeout(() => {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: "smooth" });
      }, 120);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
  };

  const handleLogoutClick = () => {
    setProfileOpenPath(null);
    setMobileOpenPath(null);
    onLogout?.();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-hairline)] bg-[var(--bg-glass)] backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        {/* Brand Crest */}
        <Link
          to={isAuthenticated ? "/dashboard" : "/"}
          className="group flex items-center gap-3 text-[var(--text-primary)] focus:outline-none"
        >
          <span className="transition-transform duration-300 group-hover:scale-105">
            <AuraCrest />
          </span>
          <span className="flex items-baseline gap-2">
            <span className="text-[16px] font-semibold tracking-[-0.03em]">
              AuraSpend
            </span>
            <span className="hidden font-serif text-[15px] italic text-[var(--accent)] sm:inline">
              Private
            </span>
          </span>
        </Link>

        {/* Center Navigation */}
        {!isAuthenticated ? (
          <nav
            aria-label="Landing navigation"
            className="hidden items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1 md:flex"
          >
            <button
              type="button"
              onClick={() => handleAnchorClick("hero-stage")}
              className={`relative rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
                location.pathname === "/"
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {location.pathname === "/" && (
                <motion.span
                  layoutId="auraspend-nav-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="absolute inset-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)]"
                />
              )}
              <span className="relative z-10">Overview</span>
            </button>
            <button
              type="button"
              onClick={() => handleAnchorClick("architecture")}
              className="rounded-full px-4 py-1.5 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              Architecture
            </button>
            <Link
              to="/login"
              className={`relative rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
                location.pathname === "/login"
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {location.pathname === "/login" && (
                <motion.span
                  layoutId="auraspend-nav-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="absolute inset-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)]"
                />
              )}
              <span className="relative z-10">Client Vault</span>
            </Link>
          </nav>
        ) : (
          <nav
            aria-label="Workspace navigation"
            className="hidden items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1 md:flex"
          >
            <Link
              to="/dashboard"
              className="relative rounded-full px-4 py-1.5 text-[13px] font-medium text-[var(--text-primary)]"
            >
              <motion.span
                layoutId="auraspend-nav-pill"
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
                className="absolute inset-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)]"
              />
              <span className="relative z-10">Executive Ledger</span>
            </Link>
          </nav>
        )}

        {/* Right Controls */}
        <div className="hidden items-center gap-2.5 md:flex">
          {onToggleColorMode && (
            <button
              type="button"
              onClick={onToggleColorMode}
              aria-label={
                colorMode === "dark"
                  ? "Switch to alabaster light mode"
                  : "Switch to obsidian dark mode"
              }
              title={colorMode === "dark" ? "Alabaster mode" : "Obsidian mode"}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              {colorMode === "dark" ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>
          )}

          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="group inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-solid)] px-4 py-1.5 text-[13px] font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-solid-hover)] active:scale-[0.98]"
              >
                <span>Open Account</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  if (onAddExpense) {
                    onAddExpense();
                  } else {
                    navigate("/dashboard");
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-solid)] px-3.5 py-1.5 text-[13px] font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-solid-hover)] active:scale-[0.98]"
              >
                <Plus className="h-3.5 w-3.5 stroke-[2.25]" />
                <span>Log entry</span>
              </button>

              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-1 pr-2.5 pl-1 transition hover:border-[var(--border-strong)]"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-soft)] font-mono text-[10px] font-semibold text-[var(--accent)]">
                    {initials || "U"}
                  </span>
                  <span className="max-w-[100px] truncate text-[13px] font-medium text-[var(--text-primary)]">
                    {userName}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[var(--text-muted)] transition-transform duration-200 ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.97 }}
                      transition={{ duration: 0.16, ease: EASE_LUXURY }}
                      className="absolute right-0 mt-2 w-56 origin-top-right rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1.5 shadow-2xl"
                    >
                      <div className="border-b border-[var(--border-hairline)] px-3 py-2">
                        <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                          {userName}
                        </p>
                        <p className="truncate font-mono text-[11px] text-[var(--text-muted)]">
                          {userEmail}
                        </p>
                      </div>
                      <div className="pt-1">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleLogoutClick}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-medium text-[var(--danger)] transition hover:bg-[var(--danger-soft)]"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Sign out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="flex items-center gap-2 md:hidden">
          {onToggleColorMode && (
            <button
              type="button"
              onClick={onToggleColorMode}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
            >
              {colorMode === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE_LUXURY }}
            className="overflow-hidden border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)] md:hidden"
          >
            <div className="space-y-1 px-5 pt-3 pb-5">
              {!isAuthenticated ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleAnchorClick("hero-stage")}
                    className="block w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-[var(--text-primary)]"
                  >
                    Overview
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAnchorClick("architecture")}
                    className="block w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-[var(--text-secondary)]"
                  >
                    Architecture
                  </button>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-[var(--border-hairline)] pt-3">
                    <Link
                      to="/login"
                      className="flex items-center justify-center rounded-full border border-[var(--border-hairline)] px-4 py-2 text-sm font-medium text-[var(--text-primary)]"
                    >
                      Sign in
                    </Link>
                    <Link
                      to="/signup"
                      className="flex items-center justify-center rounded-full bg-[var(--accent-solid)] px-4 py-2 text-sm font-semibold text-[var(--accent-ink)]"
                    >
                      Open Account
                    </Link>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between pt-1">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {userName}
                    </p>
                    <p className="truncate font-mono text-xs text-[var(--text-muted)]">
                      {userEmail}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogoutClick}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium text-[var(--danger)]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export { Header as FloodHeader };
export default Header;
