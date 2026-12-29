import { createBrowserRouter, Navigate, Outlet } from "react-router";
import MainLayout from "../layouts/MainLayout";
import LoaderPage from "../components/PageLoader";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { RouteFallback } from "../components/RouteFallback";

export const routes = createBrowserRouter([
  {
    path: "/loader",
    element: <LoaderPage />,
  },
  {
    path: "/",
    element: <MainLayout />,
    hydrateFallbackElement: <RouteFallback />,
    children: [
      {
        path: "/",
        lazy: async () => ({
          Component: (await import("../Pages/Home")).default,
        }),
      },
      {
        path: "/planner",
        lazy: async () => ({
          Component: (await import("../Pages/Planner")).default,
        }),
      },
      {
        path: "/architecture",
        lazy: async () => ({
          Component: (await import("../Pages/Architecture")).default,
        }),
      },
      {
        path: "/releases",
        lazy: async () => ({
          Component: (await import("../Pages/Releases")).default,
        }),
      },
      {
        path: "/login",
        lazy: async () => ({
          Component: (await import("../Hooks/Login")).default,
        }),
      },
      {
        path: "/signup",
        lazy: async () => ({
          Component: (await import("../Hooks/SignUp")).default,
        }),
      },
      {
        path: "/dashboard",
        element: (
          <ProtectedRoute>
            <Outlet />
          </ProtectedRoute>
        ),
        children: [
          {
            index: true,
            lazy: async () => ({
              Component: (await import("../services/Dashboard")).default,
            }),
          },
        ],
      },
      {
        path: "*",
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
