import BadgePrioridad from "./BadgePrioridad";
import BadgeEstado from "./BadgeEstado";

export default function TablaTramites({ tramites, onVer, verCiudadano = false }) {
  if (!tramites.length)
    return (
      <div className="text-center text-muted py-5">
        <i className="bi bi-inbox fs-1 d-block mb-2" />
        No hay trámites.
      </div>
    );
  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0">
        <thead>
          <tr>
            <th>Código</th><th>Tipo</th>
            {verCiudadano && <th>Ciudadano</th>}
            <th>Estado</th><th>Prioridad</th><th className="text-end">Días est.</th><th></th>
          </tr>
        </thead>
        <tbody>
          {tramites.map(t => (
            <tr key={t.codigo}>
              <td className="font-monospace fw-semibold">{t.codigo}</td>
              <td className="text-capitalize">{t.tipo.replaceAll("_", " ")}</td>
              {verCiudadano && <td>{t.ciudadano}</td>}
              <td><BadgeEstado estado={t.estado} /></td>
              <td><BadgePrioridad prioridad={t.prioridad} /></td>
              <td className="text-end">{t.dias_estimados}</td>
              <td className="text-end">
                <button className="btn btn-sm btn-outline-primary" onClick={() => onVer(t.codigo)}>
                  <i className="bi bi-eye me-1" />Ver
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}