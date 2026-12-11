import React, { useEffect, useState } from "react";
import { apiFetch } from "../services/api";
import "./ModulePlaceholder.css";

const FORM_INICIAL = {
  estudio_id: "",
  artista: "",
  fecha: "",
  hora_inicio: "10:00",
  hora_fin: "13:00",
  estado: "Programada",
};

export default function SesionesPage() {
  const [sesiones, setSesiones] = useState([]);
  const [estudios, setEstudios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Estados de filtros
  const [filtroEstudio, setFiltroEstudio] = useState("");
  const [filtroFecha, setFiltroFecha] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");

  // Estados del modal CRUD
  const [modalAbierto, setModalAbierto] = useState(false);
  const [sesionEditando, setSesionEditando] = useState(null);
  const [formData, setFormData] = useState(FORM_INICIAL);
  const [errorModal, setErrorModal] = useState("");
  const [guardando, setGuardando] = useState(false);

  // Función para recargar después de crear, editar, cancelar o eliminar
  const recargarDatos = async () => {
    setCargando(true);
    try {
      const [dataSesiones, dataEstudios] = await Promise.all([
        apiFetch("/sesiones"),
        apiFetch("/estudios"),
      ]);
      setSesiones(dataSesiones);
      setEstudios(dataEstudios);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  // Carga inicial al montar el componente (sin setState síncrono)
  useEffect(() => {
    let activo = true;

    Promise.all([apiFetch("/sesiones"), apiFetch("/estudios")])
      .then(([dataSesiones, dataEstudios]) => {
        if (!activo) return;
        setSesiones(dataSesiones);
        setEstudios(dataEstudios);
        setError("");
      })
      .catch((err) => {
        if (activo) setError(err.message);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  // Calcula costo dada una tarifa por hora y rango horario
  const calcularMonto = (horaInicio, horaFin, tarifaHora) => {
    if (!horaInicio || !horaFin) return 0;
    const [hIni, mIni] = horaInicio.split(":").map(Number);
    const [hFin, mFin] = horaFin.split(":").map(Number);
    const horas = hFin + mFin / 60 - (hIni + mIni / 60);
    return Math.max(0, horas) * Number(tarifaHora || 0);
  };

  // KPIs superiores
  const fechaHoy = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD local
  const sesionesHoy = sesiones.filter(
    (s) => s.fecha === fechaHoy && s.estado !== "Cancelada"
  ).length;

  const ingresosEstimados = sesiones
    .filter((s) => s.estado !== "Cancelada")
    .reduce(
      (acc, s) => acc + calcularMonto(s.hora_inicio, s.hora_fin, s.estudio_tarifa_hora),
      0
    );

  // Filtrado en tabla
  const sesionesFiltradas = sesiones.filter((ses) => {
    const coincideEstudio = !filtroEstudio || String(ses.estudio_id) === filtroEstudio;
    const coincideFecha = !filtroFecha || ses.fecha === filtroFecha;
    const coincideEstado = !filtroEstado || ses.estado === filtroEstado;
    return coincideEstudio && coincideFecha && coincideEstado;
  });

  const limpiarFiltros = () => {
    setFiltroEstudio("");
    setFiltroFecha("");
    setFiltroEstado("");
  };

  // Abrir modal en modo creación
  const abrirModalCrear = () => {
    const estudioPorDefecto =
      estudios.find((e) => e.estado === "Disponible")?.id || estudios[0]?.id || "";
    setSesionEditando(null);
    setFormData({
      ...FORM_INICIAL,
      estudio_id: String(estudioPorDefecto),
      fecha: fechaHoy,
    });
    setErrorModal("");
    setModalAbierto(true);
  };

  // Abrir modal en modo edición
  const abrirModalEditar = (sesion) => {
    setSesionEditando(sesion);
    setFormData({
      estudio_id: String(sesion.estudio_id),
      artista: sesion.artista,
      fecha: sesion.fecha,
      hora_inicio: sesion.hora_inicio,
      hora_fin: sesion.hora_fin,
      estado: sesion.estado,
    });
    setErrorModal("");
    setModalAbierto(true);
  };

  // Guardar (POST o PUT)
  const handleGuardar = async (e) => {
    e.preventDefault();
    setErrorModal("");
    setGuardando(true);

    try {
      if (sesionEditando) {
        await apiFetch(`/sesiones/${sesionEditando.id}`, {
          method: "PUT",
          body: JSON.stringify(formData),
        });
      } else {
        await apiFetch("/sesiones", {
          method: "POST",
          body: JSON.stringify(formData),
        });
      }
      setModalAbierto(false);
      await recargarDatos();
    } catch (err) {
      setErrorModal(err.message);
    } finally {
      setGuardando(false);
    }
  };

  // Cancelación rápida desde la tabla
  const handleCancelarSesion = async (sesion) => {
    if (!window.confirm(`¿Deseas cancelar la sesión de ${sesion.artista}?`)) return;
    try {
      await apiFetch(`/sesiones/${sesion.id}`, {
        method: "PUT",
        body: JSON.stringify({
          estudio_id: sesion.estudio_id,
          artista: sesion.artista,
          fecha: sesion.fecha,
          hora_inicio: sesion.hora_inicio,
          hora_fin: sesion.hora_fin,
          estado: "Cancelada",
        }),
      });
      await recargarDatos();
    } catch (err) {
      alert(err.message);
    }
  };

  // Eliminación desde la tabla
  const handleEliminarSesion = async (sesion) => {
    if (
      !window.confirm(
        `¿Eliminar permanentemente la sesión #${sesion.id} de ${sesion.artista}?`
      )
    ) {
      return;
    }
    try {
      await apiFetch(`/sesiones/${sesion.id}`, { method: "DELETE" });
      await recargarDatos();
    } catch (err) {
      alert(err.message);
    }
  };

  // Costo calculado en tiempo real dentro del modal
  const estudioSeleccionado = estudios.find(
    (e) => String(e.id) === String(formData.estudio_id)
  );
  const costoPreview = calcularMonto(
    formData.hora_inicio,
    formData.hora_fin,
    estudioSeleccionado?.tarifa_hora || 0
  );

  const obtenerClaseEstado = (estado) => {
    if (estado === "Programada") return "status-programada";
    if (estado === "En Curso") return "status-curso";
    if (estado === "Completada") return "status-completada";
    return "status-cancelada";
  };

  return (
    <div>
      {/* Encabezado con botón + Nueva Sesión */}
      <div className="module-header">
        <h2 className="module-title">Sesiones de Grabación</h2>
        <button type="button" className="btn-miku-rosa" onClick={abrirModalCrear}>
          + Nueva Sesión
        </button>
      </div>

      {/* Tarjetas KPI */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Sesiones Hoy</div>
          <div className="kpi-value turquesa">{sesionesHoy}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Ingresos Estimados</div>
          <div className="kpi-value rosa">
            ${ingresosEstimados.toLocaleString("es-CO")}
          </div>
        </div>
      </div>

      {/* Barra de filtros */}
      <div className="filters-bar">
        <select
          className="filter-control"
          value={filtroEstudio}
          onChange={(e) => setFiltroEstudio(e.target.value)}
        >
          <option value="">Filtrar por Estudio: todos</option>
          {estudios.map((est) => (
            <option key={est.id} value={est.id}>
              {est.nombre}
            </option>
          ))}
        </select>

        <input
          type="date"
          className="filter-control"
          value={filtroFecha}
          onChange={(e) => setFiltroFecha(e.target.value)}
        />

        <select
          className="filter-control"
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
        >
          <option value="">Todos</option>
          <option value="Programada">Programada</option>
          <option value="En Curso">En Curso</option>
          <option value="Completada">Completada</option>
          <option value="Cancelada">Cancelada</option>
        </select>

        <button type="button" className="btn-limpiar-filtros" onClick={limpiarFiltros}>
          Limpiar filtros
        </button>
      </div>

      {/* Tabla de sesiones */}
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
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {sesionesFiltradas.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center text-muted py-4">
                      No hay sesiones que coincidan con los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  sesionesFiltradas.map((ses) => {
                    const costo = calcularMonto(
                      ses.hora_inicio,
                      ses.hora_fin,
                      ses.estudio_tarifa_hora
                    );
                    const puedeCancelar =
                      ses.estado === "Programada" || ses.estado === "En Curso";

                    return (
                      <tr key={ses.id}>
                        <td className="text-muted">#{ses.id}</td>
                        <td className="estudio-link-rosa">{ses.estudio_nombre}</td>
                        <td className="fw-semibold">{ses.artista}</td>
                        <td>{ses.fecha}</td>
                        <td>
                          {ses.hora_inicio} - {ses.hora_fin}
                        </td>
                        <td className="fw-semibold text-success">
                          ${costo.toLocaleString("es-CO")}
                        </td>
                        <td>
                          <span className={`status-pill ${obtenerClaseEstado(ses.estado)}`}>
                            <span className="status-dot"></span>
                            {ses.estado}
                          </span>
                        </td>
                        <td>
                          <div className="acciones-group">
                            <button
                              type="button"
                              className="btn-accion btn-accion-editar"
                              onClick={() => abrirModalEditar(ses)}
                            >
                              Editar
                            </button>
                            {puedeCancelar && (
                              <button
                                type="button"
                                className="btn-accion btn-accion-cancelar"
                                onClick={() => handleCancelarSesion(ses)}
                              >
                                Cancelar
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn-accion btn-accion-eliminar"
                              onClick={() => handleEliminarSesion(ses)}
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Nueva / Editar Sesión */}
      {modalAbierto && (
        <div className="figma-modal-backdrop" onClick={() => setModalAbierto(false)}>
          <div className="figma-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="figma-modal-header">
              <h4 className="fw-bold mb-0">
                {sesionEditando ? "Editar sesión" : "Nueva sesión"}
              </h4>
              <button
                type="button"
                className="btn-close"
                aria-label="Cerrar"
                onClick={() => setModalAbierto(false)}
              ></button>
            </div>

            {errorModal && (
              <div className="alert alert-danger py-2 px-3 small">{errorModal}</div>
            )}

            <form onSubmit={handleGuardar}>
              <div className="mb-3">
                <label className="figma-modal-label">Estudio</label>
                <select
                  className="figma-modal-input"
                  value={formData.estudio_id}
                  onChange={(e) =>
                    setFormData({ ...formData, estudio_id: e.target.value })
                  }
                  required
                >
                  <option value="">Selecciona un estudio...</option>
                  {estudios.map((est) => (
                    <option key={est.id} value={est.id}>
                      {est.nombre} — ${Number(est.tarifa_hora).toLocaleString("es-CO")}/hr
                      {est.estado !== "Disponible" ? ` (${est.estado})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="figma-modal-label">Artista / Banda *</label>
                <input
                  type="text"
                  className="figma-modal-input"
                  placeholder="Los Rumberos"
                  value={formData.artista}
                  onChange={(e) =>
                    setFormData({ ...formData, artista: e.target.value })
                  }
                  required
                />
              </div>

              <div className="row g-2 mb-3">
                <div className="col-5">
                  <label className="figma-modal-label">Fecha *</label>
                  <input
                    type="date"
                    className="figma-modal-input"
                    value={formData.fecha}
                    onChange={(e) =>
                      setFormData({ ...formData, fecha: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="col-3">
                  <label className="figma-modal-label">Inicio</label>
                  <input
                    type="time"
                    className="figma-modal-input"
                    value={formData.hora_inicio}
                    onChange={(e) =>
                      setFormData({ ...formData, hora_inicio: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="col-4">
                  <label className="figma-modal-label">Fin</label>
                  <input
                    type="time"
                    className="figma-modal-input"
                    value={formData.hora_fin}
                    onChange={(e) =>
                      setFormData({ ...formData, hora_fin: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="figma-modal-label">Estado</label>
                <select
                  className="figma-modal-input"
                  value={formData.estado}
                  onChange={(e) =>
                    setFormData({ ...formData, estado: e.target.value })
                  }
                >
                  <option value="Programada">Programada</option>
                  <option value="En Curso">En Curso</option>
                  <option value="Completada">Completada</option>
                  <option value="Cancelada">Cancelada</option>
                </select>
              </div>

              <div className="costo-preview-box">
                <span className="text-secondary small">Costo total calculado</span>
                <span
                  className="fw-bold fs-5"
                  style={{ color: "var(--miku-turquesa-oscuro)" }}
                >
                  ${costoPreview.toLocaleString("es-CO")}
                </span>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setModalAbierto(false)}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-miku-rosa" disabled={guardando}>
                  {guardando ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}