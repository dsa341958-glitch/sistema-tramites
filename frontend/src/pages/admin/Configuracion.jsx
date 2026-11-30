import { useEffect, useState } from "react";
import { api } from "../../services/api";

export default function Configuracion() {
  const [areas, setAreas] = useState([]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/areas").then(setAreas).catch(e => setError(e.message));
  }, []);

  const editar = (id, campo, valor) => setAreas(areas.map(a => ({
    ...a, tipos: a.tipos.map(t => (t.id === id ? { ...t, [campo]: valor } : t)),
  })));

  async function guardar(t) {
    setMsg(""); setError("");
    try {
      await api.patch(`/admin/tipos/${t.id}`,
        { plazo_dias: +t.plazo_dias, documentos_requeridos: t.documentos_requeridos });
      setMsg(`Guardado: ${t.nombre}`);
    } catch (e) { setError(e.message); }
  }

  return (
    <section className="tarjeta">
      <h2>Flujos de trámites (TUPA)</h2>
      <p className="nota">Documentos requeridos separados por coma, sin espacios.</p>
      <table>
        <thead>
          <tr><th>Área</th><th>Trámite</th><th>Plazo (días)</th><th>Documentos requeridos</th><th></th></tr>
        </thead>
        <tbody>
          {areas.flatMap(a => a.tipos.map(t => (
            <tr key={t.id}>
              <td>{a.nombre}</td>
              <td>{t.nombre}</td>
              <td>
                <input type="number" min="1" style={{ width: 70 }} value={t.plazo_dias}
                       onChange={e => editar(t.id, "plazo_dias", e.target.value)} />
              </td>
              <td>
                <input style={{ width: "100%" }} value={t.documentos_requeridos}
                       onChange={e => editar(t.id, "documentos_requeridos", e.target.value)} />
              </td>
              <td><button className="chico" onClick={() => guardar(t)}>Guardar</button></td>
            </tr>
          )))}
        </tbody>
      </table>
      {msg && <p className="ok">{msg}</p>}
      {error && <p className="error">{error}</p>}
    </section>
  );
}