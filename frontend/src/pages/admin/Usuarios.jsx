import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import Campo from "../../components/Campo";
import Alerta from "../../components/Alerta";

const ROL = { ADMIN: "Administrador", EMPLEADO: "Empleado", CIUDADANO: "Cliente" };
const VACIO = { dni: "", nombres: "", email: "", telefono: "", password: "" };

function Acciones({ u, onAlternar, onEliminar }) {
  if (u.es_yo) return <span className="text-muted small">(usted)</span>;
  return (
    <div className="d-flex gap-1 justify-content-end">
      <button className="btn btn-sm btn-outline-secondary" onClick={() => onAlternar(u)}>
        <i className={`bi ${u.activo ? "bi-person-dash" : "bi-person-check"} me-1`} />
        {u.activo ? "Desactivar" : "Activar"}
      </button>
      {onEliminar && (
        <button className="btn btn-sm btn-outline-danger" onClick={() => onEliminar(u)}>
          <i className="bi bi-trash me-1" />Eliminar
        </button>
      )}
    </div>
  );
}

const EstadoUsuario = ({ activo }) => (
  <span className={`badge rounded-pill text-bg-${activo ? "success" : "secondary"}`}>
    {activo ? "Activo" : "Inactivo"}
  </span>
);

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
        <section className="card mb-4">
          <div className="card-body p-4">
            <h2 className="h5 fw-bold mb-3"><i className="bi bi-person-plus text-primary me-2" />Nuevo personal municipal</h2>
            <form onSubmit={crear}>
              <div className="row">
                <Campo className="col-md-6 col-xl-2 mb-3" etiqueta="DNI" maxLength={8} pattern="\d{8}" required {...campo("dni")} />
                <Campo className="col-md-6 col-xl-3 mb-3" etiqueta="Nombres" minLength={3} required {...campo("nombres")} />
                <Campo className="col-md-6 col-xl-3 mb-3" etiqueta="Correo" type="email" {...campo("email")} />
                <Campo className="col-md-6 col-xl-2 mb-3" etiqueta="Celular" maxLength={9} pattern="9\d{8}" required {...campo("telefono")} />
                <Campo className="col-md-6 col-xl-2 mb-3" etiqueta="Contraseña" type="password" minLength={8} required {...campo("password")} />
                <div className="col-md-6 col-xl-3 mb-3">
                  <label className="form-label fw-semibold small mb-1">Área</label>
                  <select className="form-select" value={area} onChange={e => setArea(e.target.value)}>
                    {areas.map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
                  </select>
                </div>
                <div className="col-md-6 col-xl-3 mb-3 d-flex align-items-end">
                  <button className="btn btn-primary w-100"><i className="bi bi-plus-lg me-1" />Crear empleado</button>
                </div>
              </div>
            </form>
          </div>
        </section>
      )}

      <Alerta tipo="success">{msg}</Alerta>
      <Alerta>{error}</Alerta>

      {esAdmin && (
        <section className="card mb-4">
          <div className="card-body p-4">
            <h2 className="h5 fw-bold mb-3"><i className="bi bi-people text-primary me-2" />Personal municipal</h2>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr><th>DNI</th><th>Nombres</th><th>Rol</th><th>Área</th><th>Estado</th><th></th></tr>
                </thead>
                <tbody>
                  {personal.map(u => (
                    <tr key={u.id}>
                      <td className="font-monospace">{u.dni}</td>
                      <td className="fw-semibold">{u.nombres}</td>
                      <td><span className={`badge text-bg-${u.rol === "ADMIN" ? "primary" : "light border"}`}>{ROL[u.rol]}</span></td>
                      <td>{u.area || "—"}</td>
                      <td><EstadoUsuario activo={u.activo} /></td>
                      <td><Acciones u={u} onAlternar={alternar} onEliminar={eliminar} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <section className="card">
        <div className="card-body p-4">
          <h2 className="h5 fw-bold mb-3"><i className="bi bi-person-lines-fill text-primary me-2" />Clientes</h2>
          {!clientes.length ? (
            <div className="text-center text-muted py-4">
              <i className="bi bi-people fs-1 d-block mb-2" />No hay clientes registrados.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr><th>DNI</th><th>Nombres</th><th>Correo</th><th>Celular</th><th>Estado</th><th></th></tr>
                </thead>
                <tbody>
                  {clientes.map(u => (
                    <tr key={u.id}>
                      <td className="font-monospace">{u.dni}</td>
                      <td className="fw-semibold">{u.nombres}</td>
                      <td>{u.correo || "—"}</td><td>{u.celular}</td>
                      <td><EstadoUsuario activo={u.activo} /></td>
                      <td><Acciones u={u} onAlternar={alternar} /></td>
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