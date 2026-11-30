import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";

const ROL = { ADMIN: "Administrador", EMPLEADO: "Empleado", CIUDADANO: "Cliente" };
const VACIO = { dni: "", nombres: "", email: "", telefono: "", password: "" };

function Acciones({ u, onAlternar, onEliminar }) {
  if (u.es_yo) return <span className="nota">(usted)</span>;
  return (
    <>
      <button className="chico secundario" onClick={() => onAlternar(u)}>
        {u.activo ? "Desactivar" : "Activar"}
      </button>
      {onEliminar && (
        <>{" "}<button className="chico secundario" onClick={() => onEliminar(u)}>Eliminar</button></>
      )}
    </>
  );
}

export default function Usuarios() {
  const { usuario } = useAuth();
  const esAdmin = usuario.rol === "ADMIN";
  const [personal, setPersonal] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [areas, setAreas] = useState([]);
  const [area, setArea] = useState("");
  const [f, setF] = useState(VACIO);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const campo = (k) => ({ value: f[k], onChange: e => setF({ ...f, [k]: e.target.value }) });

  async function cargar() {
    try {
      setClientes(await api.get("/admin/usuarios?tipo=clientes"));
      if (esAdmin) setPersonal(await api.get("/admin/usuarios?tipo=personal"));
    } catch (e) { setError(e.message); }
  }

  useEffect(() => {
    cargar();
    if (esAdmin)
      api.get("/admin/areas").then(a => { setAreas(a); setArea(a[0]?.id ?? ""); }).catch(() => {});
  }, []);

  async function crear(e) {
    e.preventDefault();
    setMsg(""); setError("");
    try {
      await api.post("/admin/empleados", { ...f, email: f.email || null, area_id: +area });
      setMsg("Empleado creado correctamente");
      setF(VACIO);
      cargar();
    } catch (err) { setError(err.message); }
  }

  async function alternar(u) {
    setMsg(""); setError("");
    try { await api.patch(`/admin/usuarios/${u.id}/activo?activo=${!u.activo}`); cargar(); }
    catch (err) { setError(err.message); }
  }

  async function eliminar(u) {
    if (!confirm(`¿Eliminar a ${u.nombres}? Esta acción no se puede deshacer.`)) return;
    setMsg(""); setError("");
    try { await api.del(`/admin/usuarios/${u.id}`); setMsg("Usuario eliminado"); cargar(); }
    catch (err) { setError(err.message); }
  }

  return (
    <>
      {esAdmin && (
        <section className="tarjeta">
          <h2>Nuevo personal municipal</h2>
          <form className="fila" onSubmit={crear}>
            <input placeholder="DNI" maxLength={8} pattern="\d{8}" required {...campo("dni")} />
            <input placeholder="Nombres" minLength={3} required {...campo("nombres")} />
            <input type="email" placeholder="Correo" {...campo("email")} />
            <input placeholder="Celular" maxLength={9} pattern="9\d{8}" required {...campo("telefono")} />
            <input type="password" placeholder="Contraseña" minLength={8} required {...campo("password")} />
            <select value={area} onChange={e => setArea(e.target.value)}>
              {areas.map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
            </select>
            <button>Crear</button>
          </form>
        </section>
      )}

      {msg && <p className="ok">{msg}</p>}
      {error && <p className="error">{error}</p>}

      {esAdmin && (
        <section className="tarjeta">
          <h2>Personal municipal</h2>
          <table>
            <thead>
              <tr><th>DNI</th><th>Nombres</th><th>Rol</th><th>Área</th><th>Estado</th><th></th></tr>
            </thead>
            <tbody>
              {personal.map(u => (
                <tr key={u.id}>
                  <td>{u.dni}</td><td>{u.nombres}</td><td>{ROL[u.rol]}</td><td>{u.area || "—"}</td>
                  <td>{u.activo ? "Activo" : "Inactivo"}</td>
                  <td><Acciones u={u} onAlternar={alternar} onEliminar={eliminar} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="tarjeta">
        <h2>Clientes</h2>
        {!clientes.length ? <p className="vacio">No hay clientes registrados.</p> : (
          <table>
            <thead>
              <tr><th>DNI</th><th>Nombres</th><th>Correo</th><th>Celular</th><th>Estado</th><th></th></tr>
            </thead>
            <tbody>
                {clientes.map(u => (
                <tr key={u.id}>
                  <td>{u.dni}</td><td>{u.nombres}</td><td>{u.correo || "—"}</td><td>{u.celular}</td>
                  <td>{u.activo ? "Activo" : "Inactivo"}</td>
                  <td><Acciones u={u} onAlternar={alternar} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}