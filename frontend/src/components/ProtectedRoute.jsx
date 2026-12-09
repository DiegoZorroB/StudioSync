/**
 * Guardia de rutas privadas (ProtectedRoute).
 * Redirige a /login si el usuario no tiene sesión activa.
 */
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./ProtectedRoute.css";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="protected-loader-container">
        <div className="spinner-border protected-spinner" role="status">
          <span className="visually-hidden">Verificando sesión...</span>
        </div>
        <p className="protected-loader-text">Verificando credenciales...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}