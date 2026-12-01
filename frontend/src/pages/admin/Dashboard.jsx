import { useEffect, useState } from "react";
import { api } from "../../services/api";
import BadgeEstado, { etiquetaEstado } from "../../components/BadgeEstado";
import Alerta from "../../components/Alerta";

const COLOR_ESTADO = {
  REGISTRADO: "secondary", EN_REVISION: "info", OBSERVADO: "warning",
  FINALIZADO: "success", RECHAZADO: "danger",
};

export default function Dashboard() {
  const [d, setD] = useState(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const cargar = () => api.get("/admin/dashboard").then(setD).catch(e => setError(e.message));
  useEffect(() => { cargar(); }, []);

  async function accion(ruta, texto) {
    setMsg(""); setError("");
    try {
      const r = await api.post(ruta);
      setMsg(`${texto}: ${Object.entries(r).map(([k, v]) => `${k.replaceAll("_", " ")} ${v}`).join(" · ")}`);
      cargar();
    } catch (e) { setError(e.message); }
  }

  if (!d)
    return error
      ? <Alerta>{error}</Alerta>
      : <div className="text-center py-5"><div className="spinner-border text-primary" role="status" /></div>;

  const k = d.kpis;
  const items = [
    ["file-earmark-text", "Trámites", k.total],
    ["check2-circle", "Finalizados", k.finalizados],
    ["clock-history", "Días promedio", k.dias_promedio_atencion],
    ["exclamation-diamond", "Observados (%)", k.tasa_observados_pct],
    ["star-fill", "Satisfacción", k.satisfaccion_promedio ?? "—"],
  ];
  const estados = Object.entries(d.por_estado);
  const total = estados.reduce((s, [, n]) => s + n, 0);

  return (
    <>
      <div className="row g-3 mb-4">
        {items.map(([icono, t, v]) => (
          <div className="col-6 col-md-4 col-xl" key={t}>
            <div className="kpi card h-100">
              <div className="card-body">
                <i className={`bi bi-${icono} kpi-icono`} />
                <div className="kpi-valor mt-1">{v}</div>
                <div className="small text-muted">{t}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <section className="card mb-4">
        <div className="card-body p-4">
          <h2 className="h5 fw-bold mb-3">Trámites por estado</h2>
          {total === 0 ? (
            <p className="text-muted mb-0">Sin datos.</p>
          ) : (
            <>
              <div className="progress mb-3" style={{ height: 14 }}>
                {estados.map(([e, n]) => (
                  <div key={e} className={`progress-bar bg-${COLOR_ESTADO[e] || "secondary"}`}
                       style={{ width: `${(n / total) * 100}%` }} title={`${etiquetaEstado(e)}: ${n}`} />
                ))}
              </div>
              <div className="d-flex flex-wrap gap-3">
                {estados.map(([e, n]) => (
                  <span key={e} className="d-flex align-items-center gap-2">
                    <BadgeEstado estado={e} /><b>{n}</b>
                  </span>
                ))}
              </div>
            </>
          )}

          <hr />
          <div className="d-flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => accion("/admin/reevaluar", "Reevaluados")}>
              <i className="bi bi-cpu me-2" />Reevaluar prioridades (ML)
            </button>
            <button className="btn btn-outline-primary" onClick={() => accion("/admin/alertas/ejecutar", "Alertas enviadas")}>
              <i className="bi bi-bell me-2" />Ejecutar alertas de vencimiento
            </button>
          </div>
          <Alerta tipo="success" className="mt-3 mb-0">{msg}</Alerta>
          <Alerta className="mt-3 mb-0">{error}</Alerta>
        </div>
      </section>

      <section className="card">
        <div className="card-body p-4">
          <h2 className="h5 fw-bold mb-3">Cuellos de botella por área</h2>
          {!d.cuellos_de_botella.length ? (
            <div className="text-center text-muted py-4">
              <i className="bi bi-emoji-smile fs-1 d-block mb-2" />No hay trámites abiertos.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr><th>Área</th><th className="text-end">Abiertos</th><th className="text-end">Vencidos</th>
                      <th className="text-end">Antigüedad prom. (días)</th></tr>
                </thead>
                <tbody>
                  {d.cuellos_de_botella.map(a => (
                    <tr key={a.area}>
                      <td className="fw-semibold">{a.area}</td>
                      <td className="text-end">{a.abiertos}</td>
                      <td className="text-end">
                        <span className={`badge rounded-pill text-bg-${a.vencidos > 0 ? "danger" : "light border"}`}>
                          {a.vencidos}
                        </span>
                      </td>
                      <td className="text-end">{a.antiguedad_promedio_dias}</td>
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