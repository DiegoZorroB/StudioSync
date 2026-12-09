/**
 * Página para Establecer Nueva Contraseña (/reset-password).
 * Se abre al hacer clic en el enlace de recuperación enviado al correo del usuario.
 */
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../services/authService";
import "./AuthPages.css";

export default function ResetPasswordPage() {
  const navigate = useNavigate();

  const [nuevaContrasena, setNuevaContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [error, setError] = useState("");
  const [exito, setExito] = useState(false);
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (nuevaContrasena.length < 6) {
      setError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (nuevaContrasena !== confirmarContrasena) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);
    try {
      await authService.actualizarContrasena(nuevaContrasena);
      setExito(true);
      setTimeout(() => {
        navigate("/estudios", { replace: true });
      }, 1800);
    } catch (err) {
      setError(
        "El enlace de recuperación es inválido o ha expirado. Solicita uno nuevo."
      );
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
            Nueva <span>contraseña</span>
          </h1>
        </div>

        <p className="auth-subtitle">
          Define una nueva contraseña segura para acceder a tu cuenta.
        </p>

        {error && (
          <div className="alert alert-danger py-2 px-3 small" role="alert">
            {error}
          </div>
        )}

        {exito && (
          <div className="alert alert-success py-2 px-3 small" role="alert">
            ¡Contraseña actualizada con éxito! Redirigiendo al panel...
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="newPass" className="auth-label-upper">
              Nueva contraseña
            </label>
            <input
              id="newPass"
              type="password"
              className="form-control auth-input"
              placeholder="Mínimo 6 caracteres"
              value={nuevaContrasena}
              onChange={(e) => setNuevaContrasena(e.target.value)}
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="confirmNewPass" className="auth-label-upper">
              Confirmar nueva contraseña
            </label>
            <input
              id="confirmNewPass"
              type="password"
              className="form-control auth-input"
              placeholder="Repite la nueva contraseña"
              value={confirmarContrasena}
              onChange={(e) => setConfirmarContrasena(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn-miku-rosa"
            disabled={cargando || exito}
          >
            {cargando ? "Actualizando..." : "Actualizar contraseña"}
          </button>
        </form>

        <div className="auth-footer-links">
          <Link to="/login" className="auth-link-miku">
            Ir a iniciar sesión
          </Link>
        </div>
      </div>
    </div>
  );
}