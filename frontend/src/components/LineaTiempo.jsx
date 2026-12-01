import { fechaLocal } from "../services/api";
import BadgeEstado from "./BadgeEstado";

export default function LineaTiempo({ historial }) {
  return (
    <ol className="timeline">
      {historial.map((h, i) => (
        <li key={i}>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <BadgeEstado estado={h.estado} />
            <small className="text-muted"><i className="bi bi-clock me-1" />{fechaLocal(h.fecha)}</small>
          </div>
          {h.comentario && <p className="mb-0 mt-1 small text-body-secondary">{h.comentario}</p>}
        </li>
      ))}
    </ol>
  );
}