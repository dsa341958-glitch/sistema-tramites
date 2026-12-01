import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../services/api";
import TablaTramites from "../../components/TablaTramites";
import Alerta from "../../components/Alerta";

export default function MisTramites() {
  const ir = useNavigate();
  const [lista, setLista] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => { api.get("/tramites").then(setLista).catch(e => setError(e.message)); }, []);

  return (
    <section className="card">
      <div className="card-body p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h1 className="h3 fw-bold mb-0">Mis trámites</h1>
            <p className="text-muted small mb-0">Siga el estado y los documentos de cada solicitud.</p>
          </div>
          <Link className="btn btn-primary" to="/nuevo">
            <i className="bi bi-plus-circle me-2" />Nuevo trámite
          </Link>
        </div>
        <Alerta>{error}</Alerta>
        <TablaTramites tramites={lista} onVer={c => ir(`/seguimiento/${c}`)} />
      </div>
    </section>
  );
}