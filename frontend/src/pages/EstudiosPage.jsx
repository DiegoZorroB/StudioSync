/**
 * Página completa de Gestión de Estudios de Grabación (/estudios).
 * Incluye KPIs, filtros en tiempo real, tabla responsiva y modales CRUD (Ver, Crear, Editar, Eliminar).
 */
import React, { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../services/api";
import "./EstudiosPage.css";

const ESTADOS_ESTUDIO = ["Disponible", "En Mantenimiento", "Inactivo"];

const FORMULARIO_INICIAL = {
  nombre: "",
  ubicacion: "",
  tarifa_hora: "",
  estado: "Disponible",
};

export default function EstudiosPage() {
  const [estudios, setEstudios] = useState([]);
  const [sesiones, setSesiones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  // Filtros en tiempo real
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");

  // Estado de modales: null | "crear" | "editar" | "ver" | "eliminar"
  const [modalActivo, setModalActivo] = useState(null);
  const [estudioSeleccionado, setEstudioSeleccionado] = useState(null);
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
  const [errorModal, setErrorModal] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Notificación Toast
  const [toastMensaje, setToastMensaje] = useState("");

  const mostrarToast = (mensaje) => {
    setToastMensaje(mensaje);
    setTimeout(() => {
      setToastMensaje("");
    }, 3200);
  };

  // Cargar estudios y sesiones (para contar sesiones asociadas en el modal Ver)
  const cargarDatos = async () => {
    try {
      setErrorCarga("");
      const [dataEstudios, dataSesiones] = await Promise.all([
        apiFetch("/estudios"),
        apiFetch("/sesiones"),
      ]);
      setEstudios(dataEstudios);
      setSesiones(dataSesiones);
    } catch (err) {
      setErrorCarga(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // Filtrado combinado por nombre o ubicación y por estado
  const estudiosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return estudios.filter((est) => {
      const coincideTexto =
        !texto ||
        est.nombre.toLowerCase().includes(texto) ||
        est.ubicacion.toLowerCase().includes(texto);
      const coincideEstado = !filtroEstado || est.estado === filtroEstado;
      return coincideTexto && coincideEstado;
    });
  }, [estudios, busqueda, filtroEstado]);

  // Cálculos KPI
  const totalEstudios = estudios.length;
  const estudiosDisponibles = estudios.filter(
    (e) => e.estado === "Disponible"
  ).length;

  // Apertura de modales
  const abrirModalCrear = () => {
    setEstudioSeleccionado(null);
    setFormulario(FORMULARIO_INICIAL);
    setErrorModal("");
    setModalActivo("crear");
  };

  const abrirModalEditar = (estudio) => {
    setEstudioSeleccionado(estudio);
    setFormulario({
      nombre: estudio.nombre,
      ubicacion: estudio.ubicacion,
      tarifa_hora: String(estudio.tarifa_hora),
      estado: estudio.estado,
    });
    setErrorModal("");
    setModalActivo("editar");
  };

  const abrirModalVer = (estudio) => {
    setEstudioSeleccionado(estudio);
    setModalActivo("ver");
  };

  const abrirModalEliminar = (estudio) => {
    setEstudioSeleccionado(estudio);
    setErrorModal("");
    setModalActivo("eliminar");
  };

  const cerrarModal = () => {
    if (enviando) return;
    setModalActivo(null);
    setEstudioSeleccionado(null);
    setErrorModal("");
  };

  // Guardar (Crear o Editar)
  const handleGuardarEstudio = async (e) => {
    e.preventDefault();
    setErrorModal("");

    if (!formulario.nombre.trim() || !formulario.ubicacion.trim()) {
      setErrorModal("El nombre y la ubicación del estudio son obligatorios.");
      return;
    }

    const tarifaNum = Number(formulario.tarifa_hora);
    if (Number.isNaN(tarifaNum) || tarifaNum <= 0) {
      setErrorModal("La tarifa por hora debe ser un número mayor a 0.");
      return;
    }

    setEnviando(true);
    try {
      const payload = {
        nombre: formulario.nombre.trim(),
        ubicacion: formulario.ubicacion.trim(),
        tarifa_hora: tarifaNum,
        estado: formulario.estado,
      };

      if (modalActivo === "crear") {
        await apiFetch("/estudios", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        mostrarToast("Estudio registrado correctamente.");
      } else if (modalActivo === "editar" && estudioSeleccionado) {
        await apiFetch(`/estudios/${estudioSeleccionado.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        mostrarToast("Estudio actualizado correctamente.");
      }

      cerrarModal();
      await cargarDatos();
    } catch (err) {
      setErrorModal(err.message);
    } finally {
      setEnviando(false);
    }
  };

  // Confirmar eliminación
  const handleConfirmarEliminar = async () => {
    if (!estudioSeleccionado) return;
    setErrorModal("");
    setEnviando(true);

    try {
      await apiFetch(`/estudios/${estudioSeleccionado.id}`, {
        method: "DELETE",
      });
      cerrarModal();
      mostrarToast("Estudio eliminado correctamente.");
      await cargarDatos();
    } catch (err) {
      setErrorModal(err.message);
    } finally {
      setEnviando(false);
    }
  };

  // Clase visual del badge según estado
  const obtenerClaseBadge = (estado) => {
    if (estado === "Disponible") return "badge-disponible";
    if (estado === "En Mantenimiento") return "badge-mantenimiento";
    return "badge-inactivo";
  };

  // Cantidad de sesiones asociadas al estudio abierto en el modal Ver
  const contarSesionesEstudio = (estudioId) =>
    sesiones.filter((s) => s.estudio_id === estudioId).length;

  return (
    <div>
      {/* Notificación Toast */}
      {toastMensaje && <div className="studiosync-toast">{toastMensaje}</div>}

      {/* Encabezado principal */}
      <div className="estudios-header">
        <h2 className="estudios-title">Estudios de Grabación</h2>
        <button
          type="button"
          className="btn-nuevo-estudio"
          onClick={abrirModalCrear}
        >
          <span>+</span>
          <span>Nuevo Estudio</span>
        </button>
      </div>

      {/* Tarjetas KPI */}
      <div className="estudios-kpi-grid">
        <div className="estudios-kpi-card">
          <div className="estudios-kpi-label">Estudios Totales</div>
          <div className="estudios-kpi-value turquesa">{totalEstudios}</div>
        </div>
        <div className="estudios-kpi-card">
          <div className="estudios-kpi-label">Estudios Disponibles</div>
          <div className="estudios-kpi-value verde">{estudiosDisponibles}</div>
        </div>
      </div>

      {/* Barra de búsqueda y filtro por estado */}
      <div className="estudios-toolbar">
        <input
          type="text"
          className="estudios-search-input"
          placeholder="Buscar por nombre o ubicación..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />

        <select
          className="estudios-filter-select"
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          aria-label="Filtrar por estado"
        >
          <option value="">Todos</option>
          {ESTADOS_ESTUDIO.map((estado) => (
            <option key={estado} value={estado}>
              {estado}
            </option>
          ))}
        </select>
      </div>

      {/* Tabla de Estudios */}
      <div className="estudios-table-card">
        {cargando && (
          <p className="text-secondary mb-0">Cargando estudios de grabación...</p>
        )}

        {errorCarga && (
          <div className="alert alert-danger mb-0">{errorCarga}</div>
        )}

        {!cargando && !errorCarga && (
          <div className="table-responsive">
            <table className="estudios-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre del Estudio</th>
                  <th>Ubicación</th>
                  <th>Tarifa por Hora</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {estudiosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-secondary py-4">
                      No se encontraron estudios con los filtros aplicados.
                    </td>
                  </tr>
                ) : (
                  estudiosFiltrados.map((est) => (
                    <tr key={est.id}>
                      <td className="text-muted">#{est.id}</td>
                      <td className="fw-semibold">{est.nombre}</td>
                      <td>{est.ubicacion}</td>
                      <td>
                        ${Number(est.tarifa_hora).toLocaleString("es-CO")} / hr
                      </td>
                      <td>
                        <span
                          className={`estudio-badge ${obtenerClaseBadge(
                            est.estado
                          )}`}
                        >
                          <span className="estudio-badge-dot"></span>
                          {est.estado}
                        </span>
                      </td>
                      <td>
                        <div className="acciones-grupo">
                          <button
                            type="button"
                            className="btn-accion btn-accion-ver"
                            onClick={() => abrirModalVer(est)}
                          >
                            Ver
                          </button>
                          <button
                            type="button"
                            className="btn-accion btn-accion-editar"
                            onClick={() => abrirModalEditar(est)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn-accion btn-accion-eliminar"
                            onClick={() => abrirModalEliminar(est)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ====================================================================
          MODAL 1: VER DETALLE DEL ESTUDIO
         ==================================================================== */}
      {modalActivo === "ver" && estudioSeleccionado && (
        <div className="studiosync-modal-backdrop" onClick={cerrarModal}>
          <div
            className="studiosync-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="studiosync-modal-header">
              <h3 className="studiosync-modal-title">
                {estudioSeleccionado.nombre}
              </h3>
              <button
                type="button"
                className="studiosync-modal-close"
                onClick={cerrarModal}
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>

            <div className="detalle-lista">
              <div className="detalle-fila">
                <span className="detalle-clave">ID</span>
                <span className="detalle-valor">#{estudioSeleccionado.id}</span>
              </div>
              <div className="detalle-fila">
                <span className="detalle-clave">Ubicación</span>
                <span className="detalle-valor">
                  {estudioSeleccionado.ubicacion}
                </span>
              </div>
              <div className="detalle-fila">
                <span className="detalle-clave">Tarifa por hora</span>
                <span className="detalle-valor">
                  ${Number(estudioSeleccionado.tarifa_hora).toLocaleString("es-CO")}{" "}
                  / hr
                </span>
              </div>
              <div className="detalle-fila">
                <span className="detalle-clave">Sesiones asociadas</span>
                <span className="detalle-valor">
                  {contarSesionesEstudio(estudioSeleccionado.id)}
                </span>
              </div>
              <div className="detalle-fila">
                <span className="detalle-clave">Estado</span>
                <span
                  className={`estudio-badge ${obtenerClaseBadge(
                    estudioSeleccionado.estado
                  )}`}
                >
                  <span className="estudio-badge-dot"></span>
                  {estudioSeleccionado.estado}
                </span>
              </div>
            </div>

            <div className="studiosync-modal-footer">
              <button
                type="button"
                className="btn-modal-cancelar"
                onClick={cerrarModal}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL 2: CREAR O EDITAR ESTUDIO
         ==================================================================== */}
      {(modalActivo === "crear" || modalActivo === "editar") && (
        <div className="studiosync-modal-backdrop" onClick={cerrarModal}>
          <div
            className="studiosync-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="studiosync-modal-header">
              <h3 className="studiosync-modal-title">
                {modalActivo === "crear" ? "Nuevo estudio" : "Editar estudio"}
              </h3>
              <button
                type="button"
                className="studiosync-modal-close"
                onClick={cerrarModal}
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>

            {errorModal && (
              <div className="alert alert-danger py-2 px-3 small">
                {errorModal}
              </div>
            )}

            <form onSubmit={handleGuardarEstudio}>
              <div className="mb-3">
                <label htmlFor="estudioNombre" className="modal-field-label">
                  Nombre *
                </label>
                <input
                  id="estudioNombre"
                  type="text"
                  className="modal-field-input"
                  placeholder="Ej. Sala A - Abbey"
                  value={formulario.nombre}
                  onChange={(e) =>
                    setFormulario({ ...formulario, nombre: e.target.value })
                  }
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="estudioUbicacion" className="modal-field-label">
                  Ubicación *
                </label>
                <input
                  id="estudioUbicacion"
                  type="text"
                  className="modal-field-input"
                  placeholder="Ej. Piso 2 - Ala Norte, Bogotá"
                  value={formulario.ubicacion}
                  onChange={(e) =>
                    setFormulario({ ...formulario, ubicacion: e.target.value })
                  }
                  required
                />
              </div>

              <div className="row g-3">
                <div className="col-sm-6">
                  <label htmlFor="estudioTarifa" className="modal-field-label">
                    Tarifa por hora (COP) *
                  </label>
                  <input
                    id="estudioTarifa"
                    type="number"
                    min="1"
                    step="any"
                    className="modal-field-input"
                    placeholder="120000"
                    value={formulario.tarifa_hora}
                    onChange={(e) =>
                      setFormulario({
                        ...formulario,
                        tarifa_hora: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="col-sm-6">
                  <label htmlFor="estudioEstado" className="modal-field-label">
                    Estado
                  </label>
                  <select
                    id="estudioEstado"
                    className="modal-field-input"
                    value={formulario.estado}
                    onChange={(e) =>
                      setFormulario({ ...formulario, estado: e.target.value })
                    }
                  >
                    {ESTADOS_ESTUDIO.map((estado) => (
                      <option key={estado} value={estado}>
                        {estado}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="studiosync-modal-footer">
                <button
                  type="button"
                  className="btn-modal-cancelar"
                  onClick={cerrarModal}
                  disabled={enviando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-modal-guardar"
                  disabled={enviando}
                >
                  {enviando ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL 3: CONFIRMAR ELIMINACIÓN
         ==================================================================== */}
      {modalActivo === "eliminar" && estudioSeleccionado && (
        <div className="studiosync-modal-backdrop" onClick={cerrarModal}>
          <div
            className="studiosync-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="studiosync-modal-header">
              <h3 className="studiosync-modal-title">Eliminar estudio</h3>
              <button
                type="button"
                className="studiosync-modal-close"
                onClick={cerrarModal}
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>

            {errorModal && (
              <div className="alert alert-danger py-2 px-3 small">
                {errorModal}
              </div>
            )}

            <p className="text-secondary mb-0">
              ¿Seguro que deseas eliminar{" "}
              <strong className="text-dark">
                “{estudioSeleccionado.nombre}”
              </strong>
              ? Esta acción no se puede deshacer.
            </p>

            <div className="studiosync-modal-footer">
              <button
                type="button"
                className="btn-modal-cancelar"
                onClick={cerrarModal}
                disabled={enviando}
              >
                Volver
              </button>
              <button
                type="button"
                className="btn-modal-eliminar-confirm"
                onClick={handleConfirmarEliminar}
                disabled={enviando}
              >
                {enviando ? "Eliminando..." : "Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}