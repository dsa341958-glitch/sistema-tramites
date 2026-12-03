import { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { api } from "../../services/api";
import BadgePrioridad from "../../components/BadgePrioridad";
import BadgeEstado from "../../components/BadgeEstado";
import LineaTiempo from "../../components/LineaTiempo";
import Alerta from "../../components/Alerta";

const CERRADOS = ["FINALIZADO", "RECHAZADO"];

export default function Seguimiento() {
  const { codigo } = useParams();
  const { state } = useLocation();
  const [t, setT] = useState(null);
  const [doc, setDoc] = useState("");
  const [archivo, setArchivo] = useState(null);
  const [nota, setNota] = useState(5);
  const [comentario, setComentario] = useState("");
  const [msg, setMsg] = useState(state?.nuevo
    ? "Trámite registrado correctamente. Se generó su constancia de solicitud en PDF: descárguela con el botón «Descargar constancia»."
    : "");
  const [bajando, setBajando] = useState(false);
  const [error, setError] = useState("");

  const cargar = () => api.get(`/tramites/${codigo}`)
    .then(d => { setT(d); setDoc(d.documentos_faltantes[0] || ""); })
    .catch(e => setError(e.message));
  useEffect(() => { cargar(); }, [codigo]);

  async function subir(e) {
    e.preventDefault();
    const formulario = e.target;
    setMsg(""); setError("");
    const datos = new FormData();
    datos.append("tipo_documento", doc);
    datos.append("archivo", archivo);
    try {
      await api.form(`/tramites/${codigo}/documentos`, datos);
      setMsg("Documento adjuntado correctamente");
      formulario.reset();
      setArchivo(null);
      cargar();
    } catch (err) { setError(err.message); }
  }

  async function bajarConstancia() {
    setError(""); setBajando(true);
    try { await api.descargar(`/tramites/${codigo}/constancia`, `constancia_${codigo}.pdf`); }
    catch (err) { setError(err.message); }
    finally { setBajando(false); }
  }

  async function calificar(e) {
    e.preventDefault();
    setMsg(""); setError("");
    try {
      const r = await api.post(`/tramites/${codigo}/encuesta`, { calificacion: +nota, comentario });
      setMsg(r.mensaje);
    } catch (err) { setError(err.message); }
  }

  if (!t)
    return error
      ? <Alerta>{error}</Alerta>
      : <div className="text-center py-5"><div className="spinner-border text-primary" role="status" /></div>;

  const abierto = !CERRADOS.includes(t.estado);
  const riesgo = Math.round((t.prob_error || 0) * 100);
  const colorRiesgo = riesgo >= 66 ? "danger" : riesgo >= 33 ? "warning" : "success";

  return (
    <>
      <Link className="btn btn-link px-0 mb-2" to="/mis-tramites">
        <i className="bi bi-arrow-left me-1" />Mis trámites
      </Link>

      <section className="card mb-4">
        <div className="card-body p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
            <div>
              <p className="text-muted small mb-0">Código de seguimiento</p>
              <h1 className="h3 fw-bold font-monospace mb-1">{t.codigo}</h1>
              <p className="text-capitalize mb-0">{t.tipo.replaceAll("_", " ")}</p>
            </div>
            <div className="d-flex flex-column align-items-md-end gap-2">
              <div className="d-flex flex-wrap gap-2">
                <BadgeEstado estado={t.estado} />
                <BadgePrioridad prioridad={t.prioridad} />
              </div>
              <button className="btn btn-sm btn-outline-primary" onClick={bajarConstancia} disabled={bajando}>
                <i className="bi bi-file-earmark-pdf me-1" />
                {bajando ? "Descargando..." : "Descargar constancia (PDF)"}
              </button>
            </div>
          </div>
          {t.motivo_prioridad && <p className="small text-muted mt-3 mb-0">{t.motivo_prioridad}</p>}

          <div className="row g-3 mt-1">
            <div className="col-md-6">
              <div className="kpi card h-100 bg-crema shadow-none">
                <div className="card-body">
                  <div className="small text-muted"><i className="bi bi-hourglass-split me-1" />Atención estimada</div>
                  <div className="kpi-valor">{t.dias_estimados} días</div>
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="kpi card h-100 bg-crema shadow-none">
                <div className="card-body">
                  <div className="small text-muted"><i className="bi bi-exclamation-diamond me-1" />Riesgo de observación</div>
                  <div className="kpi-valor mb-2">{riesgo} %</div>
                  <div className="progress" style={{ height: 6 }}>
                    <div className={`progress-bar bg-${colorRiesgo}`} style={{ width: `${riesgo}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Alerta tipo="success">{msg}</Alerta>
      <Alerta>{error}</Alerta>

      <div className="row g-4">
        <div className="col-lg-7">
          <section className="card mb-4">
            <div className="card-body p-4">
              <h2 className="h5 fw-bold mb-3"><i className="bi bi-folder2-open text-primary me-2" />Documentos</h2>
              <ul className="list-group list-group-flush mb-3">
                {t.documentos_requeridos.map(d => {
                  const falta = t.documentos_faltantes.includes(d);
                  return (
                    <li key={d} className="list-group-item d-flex align-items-center gap-2 px-0">
                      <i className={`bi ${falta ? "bi-circle text-muted" : "bi-check-circle-fill text-success"}`} />
                      <span className="text-capitalize flex-grow-1">{d.replaceAll("_", " ")}</span>
                      <span className={`badge ${falta ? "text-bg-light border" : "text-bg-success"}`}>
                        {falta ? "Pendiente" : "Presentado"}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {abierto && t.documentos_faltantes.length > 0 && (
                <form onSubmit={subir} className="bg-crema rounded-3 p-3">
                  <p className="fw-semibold small mb-2">Adjuntar documento faltante</p>
                  <div className="row g-2">
                    <div className="col-md-4">
                      <select className="form-select" value={doc} onChange={e => setDoc(e.target.value)}>
                        {t.documentos_faltantes.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div className="col-md-5">
                      <input className="form-control" type="file" accept=".pdf,.jpg,.jpeg,.png" required
                             onChange={e => setArchivo(e.target.files[0])} />
                    </div>
                    <div className="col-md-3 d-grid">
                      <button className="btn btn-primary"><i className="bi bi-upload me-1" />Adjuntar</button>
                    </div>
                  </div>
                  <div className="form-text">PDF, JPG o PNG de hasta 5 MB.</div>
                </form>
              )}
            </div>
          </section>

          {t.estado === "FINALIZADO" && (
            <section className="card">
              <div className="card-body p-4">
                <h2 className="h5 fw-bold mb-3"><i className="bi bi-star text-primary me-2" />Califique la atención</h2>
                <form onSubmit={calificar} className="row g-2">
                  <div className="col-md-3">
                    <select className="form-select" value={nota} onChange={e => setNota(e.target.value)}>
                      {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{"★".repeat(n)} ({n})</option>)}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <input className="form-control" placeholder="Comentario (opcional)" value={comentario}
                           onChange={e => setComentario(e.target.value)} />
                  </div>
                  <div className="col-md-3 d-grid">
                    <button className="btn btn-primary">Enviar</button>
                  </div>
                </form>
              </div>
            </section>
          )}
        </div>

        <div className="col-lg-5">
          <section className="card">
            <div className="card-body p-4">
              <h2 className="h5 fw-bold mb-4"><i className="bi bi-clock-history text-primary me-2" />Historial</h2>
              <LineaTiempo historial={t.historial} />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}