import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import AiPlannerPage from "../pages/AiPlannerPage";
import BlogFeedPage from "../pages/BlogFeedPage";
import BlogDetailPage from "../pages/BlogDetailPage";
import BlogEditorPage from "../pages/BlogEditorPage";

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
            <Route path="/blogs" element={<BlogFeedPage />} />
            <Route
              path="/blogs/new"
              element={
                <ProtectedRoute>
                  <BlogEditorPage />
                </ProtectedRoute>
              }
            />
            <Route path="/blogs/:id" element={<BlogDetailPage />} />
            <Route
              path="/blogs/:id/edit"
              element={
                <ProtectedRoute>
                  <BlogEditorPage />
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