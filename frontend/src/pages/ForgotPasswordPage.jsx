/**
 * Página de Solicitud de Recuperación de Contraseña (/forgot-password).
 * Envía un correo electrónico con el enlace de restablecimiento mediante Supabase Auth.
 */
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { authService } from "../services/authService";
import "./AuthPages.css";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setEnviado(false);
    setCargando(true);

    try {
      await authService.solicitarRecuperacion(email.trim());
      setEnviado(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card">
        {/* Encabezado con logo oficial */}
        <div className="auth-brand-row">
          <img
            src="/logo-studiosync.png"
            alt="Logo StudioSync"
            className="auth-logo-img"
          />
          <h1 className="auth-brand-title">
            Recuperar <span>clave</span>
          </h1>
        </div>

        <p className="auth-subtitle">
          Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.
        </p>

        {error && (
          <div className="alert alert-danger py-2 px-3 small" role="alert">
            {error}
          </div>
        )}

        {enviado && (
          <div className="alert alert-success py-2 px-3 small" role="alert">
            Enlace enviado. Revisa tu bandeja de entrada o carpeta de spam para continuar.
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="forgotEmail" className="auth-label-upper">
              Correo electrónico registrado
            </label>
            <input
              id="forgotEmail"
              type="email"
              className="form-control auth-input"
              placeholder="productor@studiosync.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn-miku-rosa"
            disabled={cargando}
          >
            {cargando ? "Enviando..." : "Enviar enlace de recuperación"}
          </button>
        </form>

        <div className="auth-footer-links">
          <Link to="/login" className="auth-link-miku">
            ← Volver a iniciar sesión
          </Link>
        </div>
      </div>
    </div>
  );
}