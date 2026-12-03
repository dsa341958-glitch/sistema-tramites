import { useEffect, useState } from "react";
import { api } from "../../services/api";
import TablaTramites from "../../components/TablaTramites";
import LineaTiempo from "../../components/LineaTiempo";
import BadgeEstado, { etiquetaEstado } from "../../components/BadgeEstado";
import BadgePrioridad from "../../components/BadgePrioridad";
import Alerta from "../../components/Alerta";

const ESTADOS = ["EN_REVISION", "OBSERVADO", "FINALIZADO", "RECHAZADO"];

export default function Tramites() {
  const [lista, setLista] = useState([]);
  const [estado, setEstado] = useState("");
  const [soloAnomalias, setSoloAnomalias] = useState(false);
  const [sel, setSel] = useState(null);
  const [nuevo, setNuevo] = useState("EN_REVISION");
  const [comentario, setComentario] = useState("");
  const [error, setError] = useState("");

  const cargar = () => {
    const ruta = soloAnomalias ? "/admin/anomalias" : `/admin/cola${estado ? `?estado=${estado}` : ""}`;
    api.get(ruta).then(setLista).catch(e => setError(e.message));
  };
  useEffect(() => { cargar(); }, [estado, soloAnomalias]);

  const ver = (c) => api.get(`/admin/tramites/${c}`).then(setSel).catch(e => setError(e.message));
  const abrir = (ruta) => api.abrir(ruta).catch(e => setError(e.message));

  async function cambiar(e) {
    e.preventDefault();
    setError("");
    try {
      await api.patch(`/admin/tramites/${sel.codigo}/estado`, { estado: nuevo, comentario });
      setComentario(""); setSel(null); cargar();
    } catch (err) { setError(err.message); }
  }

  return (
    <div className="row g-4">
      <div className={sel ? "col-xl-7" : "col-12"}>
        <section className="card">
          <div className="card-body p-4">
            <h2 className="h5 fw-bold mb-3">Cola de trámites <small className="text-muted fw-normal">(por prioridad)</small></h2>
            <div className="row g-3 align-items-center mb-3">
              <div className="col-sm-5 col-md-4">
                <select className="form-select" value={estado} onChange={e => setEstado(e.target.value)}
                        disabled={soloAnomalias}>
                  <option value="">Abiertos</option>
                  {["REGISTRADO", ...ESTADOS].map(s => <option key={s} value={s}>{etiquetaEstado(s)}</option>)}
                </select>
              </div>
              <div className="col-sm-7 col-md-8">
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox" role="switch" id="anomalias"
                         checked={soloAnomalias} onChange={e => setSoloAnomalias(e.target.checked)} />
                  <label className="form-check-label" htmlFor="anomalias">
                    Solo anomalías detectadas por ML
                  </label>
                </div>
              </div>
            </div>
            {!sel && <Alerta>{error}</Alerta>}
            <TablaTramites tramites={lista} onVer={ver} verCiudadano />
          </div>
        </section>
      </div>

      {sel && (
        <div className="col-xl-5">
          <section className="card sticky-xl-top sticky-detalle">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <h3 className="h5 fw-bold font-monospace mb-0">{sel.codigo}</h3>
                  <p className="text-capitalize text-muted mb-0">{sel.tipo.replaceAll("_", " ")}</p>
                </div>
                <button className="btn-close" aria-label="Cerrar" onClick={() => setSel(null)} />
              </div>

              <div className="d-flex flex-wrap gap-2 mb-3">
                <BadgeEstado estado={sel.estado} />
                <BadgePrioridad prioridad={sel.prioridad} />
              </div>

              <dl className="small mb-3">
                <dt className="text-muted fw-semibold">Ciudadano</dt><dd>{sel.ciudadano}</dd>
                <dt className="text-muted fw-semibold">Asunto</dt><dd>{sel.asunto}</dd>
                {sel.motivo_prioridad && (
                  <><dt className="text-muted fw-semibold">Motivo de prioridad</dt><dd>{sel.motivo_prioridad}</dd></>
                )}
              </dl>

              <div className="d-flex justify-content-between align-items-center mb-2">
                <h4 className="h6 fw-bold mb-0">Documentos</h4>
                <button className="btn btn-sm btn-outline-secondary" onClick={() => abrir(`/admin/tramites/${sel.codigo}/constancia`)}>
                  <i className="bi bi-file-earmark-pdf me-1" />Constancia de solicitud
                </button>
              </div>
              <ul className="list-unstyled small mb-3">
                {sel.documentos_requeridos.map(d => {
                  const falta = sel.documentos_faltantes.includes(d);
                  const archivos = (sel.documentos || []).filter(x => x.tipo_documento === d);
                  return (
                    <li key={d} className="mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <i className={`bi ${falta ? "bi-x-circle-fill text-danger" : "bi-check-circle-fill text-success"}`} />
                        <span className="text-capitalize">{d.replaceAll("_", " ")}</span>
                        {falta && <span className="badge text-bg-danger ms-auto">Falta</span>}
                      </div>
                      {archivos.map(x => (
                        <div key={x.id} className="d-flex align-items-center gap-2 ms-4 mt-1">
                          <i className="bi bi-paperclip text-muted" />
                          <span className="text-truncate text-muted" title={x.nombre_original}>{x.nombre_original}</span>
                          <button className="btn btn-sm btn-outline-primary py-0 ms-auto flex-shrink-0"
                                  onClick={() => abrir(`/admin/documentos/${x.id}`)}>
                            <i className="bi bi-eye me-1" />Ver
                          </button>
                        </div>
                      ))}
                    </li>
                  );
                })}
              </ul>

              <h4 className="h6 fw-bold mb-3">Historial</h4>
              <div className="mb-4"><LineaTiempo historial={sel.historial} /></div>

              <Alerta>{error}</Alerta>
              <form onSubmit={cambiar} className="bg-crema rounded-3 p-3">
                <p className="fw-semibold small mb-2">Cambiar estado</p>
                <select className="form-select mb-2" value={nuevo} onChange={e => setNuevo(e.target.value)}>
                  {ESTADOS.map(s => <option key={s} value={s}>{etiquetaEstado(s)}</option>)}
                </select>
                <textarea className="form-control mb-2" rows={2}
                          placeholder="Comentario (obligatorio si observa o rechaza)"
                          value={comentario} onChange={e => setComentario(e.target.value)} />
                <div className="d-flex gap-2">
                  <button className="btn btn-primary flex-grow-1"><i className="bi bi-check2-circle me-1" />Aplicar</button>
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setSel(null)}>Cerrar</button>
                </div>
              </form>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}