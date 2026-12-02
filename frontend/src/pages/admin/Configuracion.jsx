import { useEffect, useState } from "react";
import { api, fechaLocal } from "../../services/api";
import Alerta from "../../components/Alerta";

export default function Configuracion() {
  const [areas, setAreas] = useState([]);
  const [modelos, setModelos] = useState([]);
  const [entrenando, setEntrenando] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const cargarModelos = () =>
    api.get("/admin/modelos").then(setModelos).catch(() => {});

  useEffect(() => {
    api.get("/admin/areas").then(setAreas).catch(e => setError(e.message));
    cargarModelos();
  }, []);

  const editar = (id, campo, valor) => setAreas(areas.map(a => ({
    ...a, tipos: a.tipos.map(t => (t.id === id ? { ...t, [campo]: valor } : t)),
  })));

  async function guardar(t) {
    setMsg(""); setError("");
    try {
      await api.patch(`/admin/tipos/${t.id}`,
        { plazo_dias: +t.plazo_dias, documentos_requeridos: t.documentos_requeridos });
      setMsg(`Guardado: ${t.nombre}`);
    } catch (e) { setError(e.message); }
  }

  async function reentrenar() {
    setMsg(""); setError(""); setEntrenando(true);
    try {
      const r = await api.post("/admin/reentrenar");
      setMsg(`Modelos reentrenados (versión ${r.version})`);
      cargarModelos();
    } catch (e) { setError(e.message); }
    finally { setEntrenando(false); }
  }

  return (
    <>
      <section className="card mb-4">
        <div className="card-body p-4">
          <h2 className="h5 fw-bold mb-1"><i className="bi bi-sliders text-primary me-2" />Flujos de trámites (TUPA)</h2>
          <p className="text-muted small mb-3">Documentos requeridos separados por coma, sin espacios.</p>
          <Alerta tipo="success">{msg}</Alerta>
          <Alerta>{error}</Alerta>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr><th>Área</th><th>Trámite</th><th>Plazo (días)</th><th>Documentos requeridos</th><th></th></tr>
              </thead>
              <tbody>
                {areas.flatMap(a => a.tipos.map(t => (
                  <tr key={t.id}>
                    <td className="text-nowrap">{a.nombre}</td>
                    <td className="text-nowrap fw-semibold text-capitalize">{t.nombre.replaceAll("_", " ")}</td>
                    <td>
                      <input className="form-control form-control-sm" type="number" min="1" style={{ width: 90 }}
                             value={t.plazo_dias} onChange={e => editar(t.id, "plazo_dias", e.target.value)} />
                    </td>
                    <td style={{ minWidth: 260 }}>
                      <input className="form-control form-control-sm" value={t.documentos_requeridos}
                             onChange={e => editar(t.id, "documentos_requeridos", e.target.value)} />
                    </td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-primary" onClick={() => guardar(t)}>
                        <i className="bi bi-save me-1" />Guardar
                      </button>
                    </td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-body p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h2 className="h5 fw-bold mb-1"><i className="bi bi-cpu text-primary me-2" />Modelos de Machine Learning</h2>
              <p className="text-muted small mb-0">Reentrene los modelos y revise las versiones registradas.</p>
            </div>
            <button className="btn btn-primary" onClick={reentrenar} disabled={entrenando}>
              <i className="bi bi-arrow-repeat me-1" />{entrenando ? "Entrenando..." : "Reentrenar modelos"}
            </button>
          </div>
          {modelos.length > 0 && (
            <div className="table-responsive">
              <table className="table table-sm table-hover align-middle mb-0 small">
                <thead>
                  <tr><th>Modelo</th><th>Versión</th><th>Métricas</th><th>Estado</th><th>Entrenado</th></tr>
                </thead>
                <tbody>
                  {modelos.map((m, i) => (
                    <tr key={i}>
                      <td className="fw-semibold text-capitalize">{m.nombre}</td>
                      <td className="font-monospace">{m.version}</td>
                      <td className="font-monospace">{JSON.stringify(m.metricas)}</td>
                      <td>
                        <span className={`badge rounded-pill text-bg-${m.activo ? "success" : "secondary"}`}>
                          {m.activo ? "Activo" : "Histórico"}
                        </span>
                      </td>
                      <td>{fechaLocal(m.entrenado)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}