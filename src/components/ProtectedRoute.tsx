import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useAppSession } from "../context/sessionStore";

/**
 * Prevents unauthenticated visitors from viewing internal workspace routes.
 */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAppSession();
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}
