import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../services/api";
import Alerta from "../../components/Alerta";

export default function NuevoTramite() {
  const ir = useNavigate();
  const [tipos, setTipos] = useState([]);
  const [tipo, setTipo] = useState("");
  const [asunto, setAsunto] = useState("");
  const [vulnerable, setVulnerable] = useState(false);
  const [sugerido, setSugerido] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/publico/tipos").then(t => { setTipos(t); setTipo(t[0]?.nombre || ""); });
  }, []);

  async function sugerir() {
    if (asunto.trim().length < 5) return;
    try { setSugerido(await api.get(`/publico/sugerir-tipo?asunto=${encodeURIComponent(asunto)}`)); }
    catch { /* la sugerencia es opcional */ }
  }

  async function enviar(e) {
    e.preventDefault();
    setError("");
    try {
      const t = await api.post("/tramites", { tipo, asunto, vulnerable });
        ir(`/seguimiento/${t.codigo}`, { state: { nuevo: true } });
    } catch (err) { setError(err.message); }
  }

  const actual = tipos.find(t => t.nombre === tipo);

  return (
    <div className="row g-4">
      <div className="col-lg-7">
        <form className="card" onSubmit={enviar}>
          <div className="card-body p-4 p-md-5">
            <h1 className="h3 fw-bold mb-1">
              <i className="bi bi-pencil-square text-primary me-2" />Nuevo trámite
            </h1>
            <p className="text-muted mb-4">Describa su solicitud y elija el tipo de trámite.</p>

            <div className="mb-3">
              <label className="form-label fw-semibold small mb-1">Asunto</label>
              <input className="form-control" placeholder="Describa su trámite" minLength={5} required
                     value={asunto} onChange={e => setAsunto(e.target.value)} onBlur={sugerir} />
            </div>

            {sugerido && sugerido.tipo !== tipo && (
              <div className="alert alert-warning d-flex flex-wrap align-items-center gap-2 py-2 small">
                <i className="bi bi-stars" />
                <span>
                  El sistema sugiere <b className="text-capitalize">{sugerido.tipo.replaceAll("_", " ")}</b>{" "}
                  ({Math.round(sugerido.confianza * 100)} %)
                </span>
                <button type="button" className="btn btn-sm btn-warning ms-auto"
                        onClick={() => setTipo(sugerido.tipo)}>Usar</button>
              </div>
            )}

            <div className="mb-3">
              <label className="form-label fw-semibold small mb-1">Tipo de trámite</label>
              <select className="form-select" value={tipo} onChange={e => setTipo(e.target.value)}>
                {tipos.map(t => <option key={t.nombre} value={t.nombre}>{t.nombre.replaceAll("_", " ")}</option>)}
              </select>
            </div>

            <div className="form-check mb-4">
              <input className="form-check-input" type="checkbox" id="vulnerable" checked={vulnerable}
                     onChange={e => setVulnerable(e.target.checked)} />
              <label className="form-check-label small" htmlFor="vulnerable">
                Soy adulto mayor, persona con discapacidad o gestante (el personal lo verificará)
              </label>
            </div>

            <Alerta>{error}</Alerta>
            <button className="btn btn-primary btn-lg w-100">
              <i className="bi bi-send me-2" />Registrar trámite
            </button>
          </div>
        </form>
      </div>

      <div className="col-lg-5">
        <aside className="card bg-crema shadow-none sticky-lg-top sticky-detalle">
          <div className="card-body p-4">
            <h2 className="h6 fw-bold text-uppercase text-muted mb-3">Requisitos del trámite</h2>
            {actual ? (
              <>
                <p className="fw-bold text-capitalize fs-5 mb-1">{actual.nombre.replaceAll("_", " ")}</p>
                <p className="small text-muted mb-3">
                  <i className="bi bi-building me-1" />{actual.area}
                </p>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <span className="icono-circulo"><i className="bi bi-clock-history" /></span>
                  <div>
                    <div className="small text-muted">Plazo legal</div>
                    <div className="fw-bold">{actual.plazo_dias} días</div>
                  </div>
                </div>
                <div className="small text-muted mb-1">Documentos a presentar</div>
                <ul className="list-unstyled mb-0">
                  {actual.documentos_requeridos.map(d => (
                    <li key={d} className="d-flex gap-2 mb-1">
                      <i className="bi bi-file-earmark-check text-primary" />
                      <span className="text-capitalize">{d.replaceAll("_", " ")}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-muted small mb-0">Elija un tipo de trámite para ver sus requisitos.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}