import React from "react";
import { Navigate, useLocation } from "react-router-dom";

function ProtectedRoute({ children, adminOnly = false }) {
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  const location = useLocation();

  // 1. If no token or user, they aren't logged in
  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. If it's an admin route but the user is just a "user"
  if (adminOnly && user.role !== "admin") {
    // Better to send them to their own dashboard than back to login
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default ProtectedRoute;