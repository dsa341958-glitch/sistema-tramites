import { useEffect } from "react";

export default function ConsentimientoModal({ onAceptar, onCerrar }) {
  useEffect(() => {
    document.body.classList.add("modal-open");
    return () => document.body.classList.remove("modal-open");
  }, []);

  return (
    <>
      <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true"
           onClick={onCerrar}>
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable"
             onClick={e => e.stopPropagation()}>
          <div className="modal-content border-0 shadow">
            <div className="modal-header">
              <h2 className="modal-title h5 fw-bold">
                <i className="bi bi-shield-lock text-primary me-2" />
                Tratamiento de datos personales
              </h2>
              <button type="button" className="btn-close" aria-label="Cerrar" onClick={onCerrar} />
            </div>
            <div className="modal-body">
              <p className="small text-muted mb-2">Ley N.° 29733 – Protección de Datos Personales</p>
              <p>
                La Municipalidad Provincial de Yau tratará sus datos personales únicamente para
                gestionar sus trámites y notificarle su estado.
              </p>
              <ul className="list-unstyled mb-0">
                {[
                  "Solo se recogen los datos necesarios (minimización).",
                  "Sus datos no se comparten con terceros sin su autorización.",
                  "Puede ejercer sus derechos de acceso, rectificación, cancelación y oposición.",
                  "Toda operación queda registrada en una bitácora de auditoría.",
                ].map(t => (
                  <li key={t} className="d-flex gap-2 mb-2">
                    <i className="bi bi-check-circle-fill text-success mt-1" /><span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline-secondary" onClick={onCerrar}>Cerrar</button>
              <button className="btn btn-primary" onClick={onAceptar}>
                <i className="bi bi-check2 me-1" />Acepto
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}