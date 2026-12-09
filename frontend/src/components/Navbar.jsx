/**
 * Componente de navegación principal (Sidebar en escritorio, Topbar + Drawer en móvil).
 * Alterna los íconos PNG de Figma entre gris (inactivo) y turquesa oscuro (activo).
 */
import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authService } from "../services/authService";
import "./Navbar.css";

export default function Navbar() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { nombreUsuario } = useAuth();
  const navigate = useNavigate();

  // Obtiene hasta 2 iniciales para el avatar circular
  const iniciales = nombreUsuario
    .split(" ")
    .map((parte) => parte[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleCerrarSesion = async () => {
    try {
      await authService.cerrarSesion();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  const cerrarMenuMovil = () => setMenuAbierto(false);

  return (
    <>
      {/* Barra superior móvil */}
      <header className="mobile-topbar">
        <NavLink to="/estudios" className="mobile-brand" onClick={cerrarMenuMovil}>
          <img
            src="/logo-studiosync.png"
            alt="Logo StudioSync"
            className="sidebar-logo-img"
          />
          <div>
            Studio<span>Sync</span>
          </div>
        </NavLink>

        <button
          type="button"
          className="btn-hamburger"
          onClick={() => setMenuAbierto(true)}
          aria-label="Abrir menú"
        >
          ☰
        </button>
      </header>

      {/* Fondo oscuro al desplegar menú en móvil */}
      {menuAbierto && (
        <div className="sidebar-backdrop" onClick={cerrarMenuMovil} />
      )}

      {/* Barra lateral izquierda */}
      <aside className={`app-sidebar ${menuAbierto ? "open" : ""}`}>
        <div>
          <div className="sidebar-brand">
            <img
              src="/logo-studiosync.png"
              alt="Logo StudioSync"
              className="sidebar-logo-img"
            />
            <h1 className="brand-title">
              Studio<span>Sync</span>
            </h1>
            <button
              type="button"
              className="btn-close-mobile"
              onClick={cerrarMenuMovil}
              aria-label="Cerrar menú"
            >
              ✕
            </button>
          </div>

          <nav className="sidebar-nav" aria-label="Menú principal">
            <NavLink
              to="/estudios"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={cerrarMenuMovil}
            >
              {({ isActive }) => (
                <>
                  <img
                    src={
                      isActive
                        ? "/icono-estudios-turquesa-oscuro.png"
                        : "/icono-estudios-gris.png"
                    }
                    alt=""
                    className="sidebar-link-icon"
                  />
                  <span>Estudios de Grabación</span>
                </>
              )}
            </NavLink>

            <NavLink
              to="/sesiones"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={cerrarMenuMovil}
            >
              {({ isActive }) => (
                <>
                  <img
                    src={
                      isActive
                        ? "/icono-sesiones-turquesa-oscuro.png"
                        : "/icono-sesiones-gris.png"
                    }
                    alt=""
                    className="sidebar-link-icon"
                  />
                  <span>Sesiones</span>
                </>
              )}
            </NavLink>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-profile-pill" title={nombreUsuario}>
            <div className="user-avatar">{iniciales}</div>
            <span className="user-name-text">{nombreUsuario}</span>
          </div>

          <button
            type="button"
            className="btn-logout"
            onClick={handleCerrarSesion}
          >
            Cerrar Sesión
          </button>
        </div>
      </aside>
    </>
  );
}