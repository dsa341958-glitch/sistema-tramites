import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../services/api";
import TablaTramites from "../../components/TablaTramites";

export default function MisTramites() {
  const ir = useNavigate();
  const [lista, setLista] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => { api.get("/tramites").then(setLista).catch(e => setError(e.message)); }, []);

  return (
    <section className="tarjeta">
      <div className="fila entre">
        <h2>Mis trámites</h2>
        <Link className="boton" to="/nuevo">Nuevo trámite</Link>
      </div>
      {error && <p className="error">{error}</p>}
      <TablaTramites tramites={lista} onVer={c => ir(`/seguimiento/${c}`)} />
    </section>
  );
}