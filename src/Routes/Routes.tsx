import { createBrowserRouter, Navigate } from "react-router";
import MainLayout from "../layouts/MainLayout";
import Home from "../Pages/Home";
import SignUp from "../Hooks/SignUp";
import Login from "../Hooks/Login";
import Dashboard from "../services/Dashboard";
import LoaderPage from "../components/PageLoader";
import { ProtectedRoute } from "../components/ProtectedRoute";

export const routes = createBrowserRouter([
  {
    path: "/loader",
    element: <LoaderPage />,
  },
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/signup",
        element: <SignUp />,
      },
      {
        path: "/dashboard",
        element: (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: "*",
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
