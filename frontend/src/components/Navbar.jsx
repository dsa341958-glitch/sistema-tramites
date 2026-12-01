import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ROL = { ADMIN: "Administrador", EMPLEADO: "Empleado", CIUDADANO: "Ciudadano" };

// [ruta, icono, texto, coincidencia exacta]
const ENLACES = {
  CIUDADANO: [
    ["/mis-tramites", "folder2-open", "Mis trámites"],
    ["/nuevo", "plus-circle", "Nuevo trámite"],
    ["/perfil", "person-circle", "Perfil"],
  ],
  ADMIN: [
    ["/admin", "speedometer2", "Dashboard", true],
    ["/admin/tramites", "inboxes", "Trámites"],
    ["/admin/usuarios", "people", "Usuarios"],
    ["/admin/configuracion", "sliders", "Configuración"],
    ["/admin/auditoria", "shield-check", "Auditoría"],
  ],
  EMPLEADO: [
    ["/admin/tramites", "inboxes", "Trámites"],
    ["/admin/usuarios", "people", "Usuarios"],
  ],
};

export default function Navbar() {
  const { usuario, logout } = useAuth();
  const ir = useNavigate();
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => setAbierto(false);
  const salir = () => { cerrar(); logout(); ir("/"); };
  const enlaces = ENLACES[usuario?.rol] || [];

  return (
    <header className="sticky-top">
      <nav className="navbar navbar-expand-lg navbar-dark nav-muni">
        <div className="container">
          <Link to="/" className="navbar-brand d-flex align-items-center gap-2 me-4" onClick={cerrar}>
            <span className="marca-icono"><i className="bi bi-bank2" /></span>
            <span className="lh-sm">
              <span className="d-block fw-bold fs-6">Municipalidad Provincial de Yau</span>
              <small className="opacity-75 fw-normal d-none d-sm-block">Portal de trámites en línea</small>
            </span>
          </Link>

          <button className="navbar-toggler border-0" type="button" aria-label="Abrir menú"
                  aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
            <span className="navbar-toggler-icon" />
          </button>

          <div className={`collapse navbar-collapse${abierto ? " show" : ""}`}>
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1 mt-3 mt-lg-0">
              <li className="nav-item">
                <NavLink className="nav-link" to="/consulta" onClick={cerrar}>
                  <i className="bi bi-search me-1" />Consultar trámite
                </NavLink>
              </li>
              {enlaces.map(([ruta, icono, texto, exacto]) => (
                <li className="nav-item" key={ruta}>
                  <NavLink className="nav-link" to={ruta} end={!!exacto} onClick={cerrar}>
                    <i className={`bi bi-${icono} me-1`} />{texto}
                  </NavLink>
                </li>
              ))}

              {usuario ? (
                <li className="nav-item d-flex align-items-center gap-3 ms-lg-3 mt-3 mt-lg-0">
                  <span className="small text-white-50 lh-sm d-lg-none d-xl-block">
                    <span className="d-block text-white fw-semibold">{usuario.nombres}</span>
                    {ROL[usuario.rol]}
                  </span>
                  <button className="btn btn-sm btn-outline-light" onClick={salir}>
                    <i className="bi bi-box-arrow-right me-1" />Salir
                  </button>
                </li>
              ) : (
                <>
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/login" onClick={cerrar}>
                      <i className="bi bi-box-arrow-in-right me-1" />Ingresar
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/admin/login" onClick={cerrar}>
                      <i className="bi bi-shield-lock me-1" />Acceso personal
                    </NavLink>
                  </li>
                  <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                    <Link className="btn btn-gold btn-sm" to="/registro" onClick={cerrar}>
                      <i className="bi bi-person-plus me-1" />Registrarse
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}