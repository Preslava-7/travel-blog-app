import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AiPlannerPage from "../pages/AiPlannerPage";
import type { ReactNode } from "react";

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

export const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<div className="p-8 text-center text-xl text-slate-800">Login Page (Public)</div>} />
        <Route path="/ai-planner" element={<AiPlannerPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <div className="p-8 text-center text-xl text-emerald-600 font-bold">Protected Dashboard</div>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/ai-planner" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
