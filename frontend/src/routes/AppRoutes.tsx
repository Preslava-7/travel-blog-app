import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import AiPlannerPage from "../pages/AiPlannerPage";

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const PublicOnlyRoute = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/blogs" replace /> : children;
};

export const AppRoutes = () => {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <Navbar />
        <main>
          <Routes>
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <LoginPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <RegisterPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/blogs"
              element={
                <div className="mx-auto max-w-4xl px-4 py-12 text-center text-slate-600">
                  Blog Feed coming in Step 4 — try AI Planner or Write Story in the navbar!
                </div>
              }
            />
            <Route
              path="/blogs/new"
              element={
                <ProtectedRoute>
                  <div className="mx-auto max-w-4xl px-4 py-12 text-center text-slate-600">
                    Blog Editor coming in Step 4!
                  </div>
                </ProtectedRoute>
              }
            />
            <Route
              path="/ai-planner"
              element={
                <ProtectedRoute>
                  <AiPlannerPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/blogs" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
};