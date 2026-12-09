/**
 * Página de Inicio de Sesión (/login) - Diseño idéntico al prototipo Figma.
 */
import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authService } from "../services/authService";
import "./AuthPages.css";

export default function LoginPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [recordarme, setRecordarme] = useState(true);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/estudios" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      await authService.iniciarSesion({ email: email.trim(), password });
      navigate("/estudios", { replace: true });
    } catch (err) {
      setError(
        err.message === "Invalid login credentials"
          ? "Correo electrónico o contraseña incorrectos."
          : err.message
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card">
        <div className="auth-brand-row">
          <img
            src="/logo-studiosync.png"
            alt="Logo StudioSync"
            className="auth-logo-img"
          />
          <h1 className="auth-brand-title">
            Studio<span>Sync</span>
          </h1>
        </div>

        <p className="auth-subtitle">
          Gestiona tus estudios y sesiones de grabación.
        </p>

        {error && (
          <div className="alert alert-danger py-2 px-3 small" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="loginEmail" className="auth-label-upper">
              Correo electrónico
            </label>
            <input
              id="loginEmail"
              type="email"
              className="form-control auth-input"
              placeholder="productor@studiosync.co"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="loginPassword" className="auth-label-upper">
              Contraseña
            </label>
            <input
              id="loginPassword"
              type="password"
              className="form-control auth-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="auth-options-row">
            <label className="auth-remember-label" htmlFor="checkRecordarme">
              <input
                id="checkRecordarme"
                type="checkbox"
                className="auth-remember-checkbox"
                checked={recordarme}
                onChange={(e) => setRecordarme(e.target.checked)}
              />
              <span>Recordarme</span>
            </label>

            <Link to="/forgot-password" className="auth-link-miku">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          <button
            type="submit"
            className="btn-miku-rosa"
            disabled={cargando}
          >
            {cargando ? "Ingresando..." : "Ingresar"}
          </button>
        </form>

        <div className="auth-footer-links">
          ¿No tienes cuenta?{" "}
          <Link to="/register" className="auth-link-miku">
            Crear cuenta
          </Link>
        </div>
      </div>
    </div>
  );
}