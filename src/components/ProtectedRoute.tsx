import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useAppSession } from "../context/sessionStore";

/**
 * Prevents unauthenticated visitors from viewing internal workspace routes
 * while waiting cleanly for initial Firebase Auth session restoration on page refresh.
 */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isAuthLoading } = useAppSession();
  if (isAuthLoading) {
    return null;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}
