import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getStoredUser } from "../lib/api";

function ProtectedRoute({ children, role, adminOnly = false }) {
  const user = getStoredUser();
  const token = localStorage.getItem("token");
  const location = useLocation();

  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const requiresAdmin = adminOnly || role === "admin";
  if (requiresAdmin && user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default ProtectedRoute;
