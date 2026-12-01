import { useEffect, useState } from "react";
import { api, fechaLocal } from "../../services/api";
import Alerta from "../../components/Alerta";

const colorAccion = (a) =>
  /FALLID|RECHAZ/.test(a) ? "danger" : /ELIMIN/.test(a) ? "warning" : /LOGIN/.test(a) ? "info" : "secondary";

export default function Auditoria() {
  const [lista, setLista] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/auditoria?limite=200").then(setLista).catch(e => setError(e.message));
  }, []);

  return (
    <section className="card">
      <div className="card-body p-4">
        <h2 className="h5 fw-bold mb-1"><i className="bi bi-shield-check text-primary me-2" />Bitácora de auditoría</h2>
        <p className="text-muted small mb-3">
          Registro de las acciones realizadas en el sistema (Ley 29733 y transparencia).
        </p>
        <Alerta>{error}</Alerta>
        <div className="table-responsive tabla-scroll">
          <table className="table table-sm table-hover align-middle mb-0 small">
            <thead>
              <tr><th>Fecha</th><th>Usuario</th><th>Acción</th><th>Entidad</th><th>Detalle</th><th>IP</th></tr>
            </thead>
            <tbody>
              {lista.map((r, i) => (
                <tr key={i}>
                  <td className="text-nowrap">{fechaLocal(r.fecha)}</td>
                  <td>{r.usuario_id ?? "—"}</td>
                  <td><span className={`badge text-bg-${colorAccion(r.accion)}`}>{r.accion}</span></td>
                  <td>{r.entidad}</td><td>{r.detalle}</td><td className="font-monospace">{r.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}