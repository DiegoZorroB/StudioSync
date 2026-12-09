/**
 * Página de Registro de Usuarios (/register).
 * Utiliza la identidad visual de Figma (logo PNG, etiquetas en mayúsculas y botón rosa Miku).
 */
import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authService } from "../services/authService";
import "./AuthPages.css";

export default function RegisterPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [mensajeExito, setMensajeExito] = useState("");
  const [cargando, setCargando] = useState(false);

  // Si el usuario ya tiene sesión iniciada, redirige directamente al panel
  if (isAuthenticated) {
    return <Navigate to="/estudios" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMensajeExito("");

    // Validación de longitud mínima exigida por Supabase Auth
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    // Validación de coincidencia de contraseñas
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);
    try {
      const data = await authService.registrarUsuario({
        nombre: nombre.trim(),
        email: email.trim(),
        password,
      });

      // Si Supabase inicia sesión inmediatamente (sin confirmación de correo activa), entra al panel
      if (data.session) {
        navigate("/estudios", { replace: true });
      } else {
        setMensajeExito(
          "Cuenta creada correctamente. Revisa tu correo electrónico para confirmar tu cuenta antes de iniciar sesión."
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card">
        {/* Encabezado con el logo PNG exportado de Figma */}
        <div className="auth-brand-row">
          <img
            src="/logo-studiosync.png"
            alt="Logo StudioSync"
            className="auth-logo-img"
          />
          <h1 className="auth-brand-title">
            Crear <span>cuenta</span>
          </h1>
        </div>

        <p className="auth-subtitle">
          Únete a StudioSync para administrar estudios musicales.
        </p>

        {/* Alertas de error o confirmación */}
        {error && (
          <div className="alert alert-danger py-2 px-3 small" role="alert">
            {error}
          </div>
        )}

        {mensajeExito && (
          <div className="alert alert-success py-2 px-3 small" role="alert">
            {mensajeExito}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="regNombre" className="auth-label-upper">
              Nombre completo
            </label>
            <input
              id="regNombre"
              type="text"
              className="form-control auth-input"
              placeholder="Ej. Nicold Molina :P"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="regEmail" className="auth-label-upper">
              Correo electrónico
            </label>
            <input
              id="regEmail"
              type="email"
              className="form-control auth-input"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="regPassword" className="auth-label-upper">
              Contraseña
            </label>
            <input
              id="regPassword"
              type="password"
              className="form-control auth-input"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="regConfirm" className="auth-label-upper">
              Confirmar contraseña
            </label>
            <input
              id="regConfirm"
              type="password"
              className="form-control auth-input"
              placeholder="Repite tu contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn-miku-rosa"
            disabled={cargando}
          >
            {cargando ? "Registrando..." : "Crear cuenta"}
          </button>
        </form>

        <div className="auth-footer-links">
          ¿Ya tienes una cuenta?{" "}
          <Link to="/login" className="auth-link-miku">
            Iniciar sesión
          </Link>
        </div>
      </div>
    </div>
  );
}