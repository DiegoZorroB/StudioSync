/**
 * Vista de Gestión de Sesiones de Grabación (/sesiones).
 * Incluye KPIs y tabla estilizada según Figma, lista para que Diego Zorro conecte los modales CRUD.
 */
import React, { useEffect, useState } from "react";
import { apiFetch } from "../services/api";
import "./ModulePlaceholder.css";

export default function SesionesPage() {
  const [sesiones, setSesiones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/sesiones")
      .then((data) => setSesiones(data))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  // Calcula el costo total de una sesión según horas x tarifa del estudio
  const calcularCosto = (sesion) => {
    const [hIni, mIni] = sesion.hora_inicio.split(":").map(Number);
    const [hFin, mFin] = sesion.hora_fin.split(":").map(Number);
    const horas = hFin + mFin / 60 - (hIni + mIni / 60);
    return Math.max(0, horas) * Number(sesion.estudio_tarifa_hora || 0);
  };

  const ingresosEstimados = sesiones
    .filter((s) => s.estado !== "Cancelada")
    .reduce((acc, s) => acc + calcularCosto(s), 0);

  const obtenerClaseEstado = (estado) => {
    if (estado === "Programada") return "status-programada";
    if (estado === "En Curso") return "status-curso";
    if (estado === "Completada") return "status-completada";
    return "status-cancelada";
  };

  return (
    <div>
      <div className="module-header">
        <h2 className="module-title">Sesiones de Grabación</h2>
      </div>

      {/* Indicadores KPI del Figma */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Sesiones Registradas</div>
          <div className="kpi-value turquesa">{sesiones.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Ingresos Estimados</div>
          <div className="kpi-value rosa">
            ${ingresosEstimados.toLocaleString("es-CO")}
          </div>
        </div>
      </div>

      <div className="module-card">
        {cargando && <p className="text-secondary mb-0">Cargando sesiones...</p>}
        {error && <div className="alert alert-danger mb-0">{error}</div>}

        {!cargando && !error && (
          <div className="table-responsive">
            <table className="table figma-table align-middle mb-0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Estudio Asociado</th>
                  <th>Artista / Banda</th>
                  <th>Fecha</th>
                  <th>Horario</th>
                  <th>Costo Total</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {sesiones.map((ses) => (
                  <tr key={ses.id}>
                    <td className="text-muted">#{ses.id}</td>
                    <td className="fw-semibold">{ses.estudio_nombre}</td>
                    <td>{ses.artista}</td>
                    <td>{ses.fecha}</td>
                    <td>
                      {ses.hora_inicio} - {ses.hora_fin}
                    </td>
                    <td className="fw-semibold">
                      ${calcularCosto(ses).toLocaleString("es-CO")}
                    </td>
                    <td>
                      <span className={`status-pill ${obtenerClaseEstado(ses.estado)}`}>
                        <span className="status-dot"></span>
                        {ses.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}