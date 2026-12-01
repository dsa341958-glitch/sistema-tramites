import { useState } from "react";
import { api } from "../../services/api";
import LineaTiempo from "../../components/LineaTiempo";
import BadgeEstado from "../../components/BadgeEstado";
import Alerta from "../../components/Alerta";

export default function ConsultaPublica() {
  const [codigo, setCodigo] = useState("");
  const [t, setT] = useState(null);
  const [error, setError] = useState("");

  async function buscar(e) {
    e.preventDefault();
    setError(""); setT(null);
    try { setT(await api.get(`/publico/tramite/${codigo.trim()}`)); }
    catch (err) { setError(err.message); }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <section className="card">
          <div className="card-body p-4 p-md-5">
            <h1 className="h3 fw-bold mb-1">
              <i className="bi bi-search text-primary me-2" />Consultar trámite
            </h1>
            <p className="text-muted mb-4">
              Ingrese el código de seguimiento para ver el estado de su solicitud. No necesita iniciar sesión.
            </p>

            <form className="input-group input-group-lg mb-3" onSubmit={buscar}>
              <span className="input-group-text"><i className="bi bi-upc-scan" /></span>
              <input className="form-control" placeholder="Código de seguimiento" value={codigo}
                     onChange={e => setCodigo(e.target.value)} required />
              <button className="btn btn-primary px-4">Consultar</button>
            </form>

            <Alerta>{error}</Alerta>

            {t && (
              <div className="border rounded-3 p-3 p-md-4 mt-4">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                  <div>
                    <p className="text-muted small mb-0">Trámite</p>
                    <h2 className="h5 fw-bold text-capitalize mb-0">{t.tipo.replaceAll("_", " ")}</h2>
                  </div>
                  <BadgeEstado estado={t.estado} />
                </div>
                <p className="small text-muted">
                  <i className="bi bi-hourglass-split me-1" />Atención estimada: <b>{t.dias_estimados} días</b>
                </p>
                <hr />
                <LineaTiempo historial={t.historial} />
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}