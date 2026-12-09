/**
 * Vista de Gestión de Estudios de Grabación (/estudios).
 * Incluye KPIs y tabla estilizada según Figma, lista para que Gerald Molina conecte los modales CRUD.
 */
import React, { useEffect, useState } from "react";
import { apiFetch } from "../services/api";
import "./ModulePlaceholder.css";

export default function EstudiosPage() {
  const [estudios, setEstudios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/estudios")
      .then((data) => setEstudios(data))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  const totalEstudios = estudios.length;
  const disponibles = estudios.filter((e) => e.estado === "Disponible").length;

  const obtenerClaseEstado = (estado) => {
    if (estado === "Disponible") return "status-disponible";
    if (estado === "En Mantenimiento") return "status-mantenimiento";
    return "status-inactivo";
  };

  return (
    <div>
      <div className="module-header">
        <h2 className="module-title">Estudios de Grabación</h2>
      </div>

      {/* Indicadores KPI del Figma */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Estudios Totales</div>
          <div className="kpi-value turquesa">{totalEstudios}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Estudios Disponibles</div>
          <div className="kpi-value amarillo">{disponibles}</div>
        </div>
      </div>

      <div className="module-card">
        {cargando && <p className="text-secondary mb-0">Cargando estudios...</p>}
        {error && <div className="alert alert-danger mb-0">{error}</div>}

        {!cargando && !error && (
          <div className="table-responsive">
            <table className="table figma-table align-middle mb-0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre del Estudio</th>
                  <th>Ubicación</th>
                  <th>Tarifa por Hora</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {estudios.map((est) => (
                  <tr key={est.id}>
                    <td className="text-muted">#{est.id}</td>
                    <td className="fw-semibold">{est.nombre}</td>
                    <td>{est.ubicacion}</td>
                    <td>${Number(est.tarifa_hora).toLocaleString("es-CO")} / hr</td>
                    <td>
                      <span className={`status-pill ${obtenerClaseEstado(est.estado)}`}>
                        <span className="status-dot"></span>
                        {est.estado}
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