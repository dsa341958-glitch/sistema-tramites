import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import RutaProtegida from "./routes/RutaProtegida";
import Inicio from "./pages/publico/Inicio";
import ConsultaPublica from "./pages/publico/ConsultaPublica";
import Login from "./pages/auth/Login";
import Registro from "./pages/auth/Registro";
import MisTramites from "./pages/usuario/MisTramites";
import NuevoTramite from "./pages/usuario/NuevoTramite";
import Seguimiento from "./pages/usuario/Seguimiento";
import Perfil from "./pages/usuario/Perfil";
import Dashboard from "./pages/admin/Dashboard";
import Tramites from "./pages/admin/Tramites";
import Usuarios from "./pages/admin/Usuarios";
import Configuracion from "./pages/admin/Configuracion";
import Auditoria from "./pages/admin/Auditoria";
import LoginAdmin from "./pages/auth/LoginAdmin";
import CabeceraPanel from "./components/CabeceraPanel";
import Recuperar from "./pages/auth/Recuperar";

const ciudadano = (el) => <RutaProtegida rol="CIUDADANO">{el}</RutaProtegida>;
const panel = (el) => <div className="panel-personal"><CabeceraPanel />{el}</div>;
const admin = (el) => <RutaProtegida roles={["ADMIN"]}>{panel(el)}</RutaProtegida>;
const personal = (el) => <RutaProtegida roles={["ADMIN", "EMPLEADO"]}>{panel(el)}</RutaProtegida>;
export default function App() {
  return (
    <>
      <Navbar />
      <main className="contenedor">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/consulta" element={<ConsultaPublica />} />
          <Route path="/login" element={<Login />} />
          <Route path="/recuperar" element={<Recuperar />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/mis-tramites" element={ciudadano(<MisTramites />)} />
          <Route path="/nuevo" element={ciudadano(<NuevoTramite />)} />
          <Route path="/seguimiento/:codigo" element={ciudadano(<Seguimiento />)} />
          <Route path="/perfil" element={ciudadano(<Perfil />)} />
          <Route path="/admin" element={admin(<Dashboard />)} />
          <Route path="/admin/tramites" element={personal(<Tramites />)} />
          <Route path="/admin/usuarios" element={personal(<Usuarios />)} />
          <Route path="/admin/configuracion" element={admin(<Configuracion />)} />
          <Route path="/admin/auditoria" element={admin(<Auditoria />)} />
          <Route path="*" element={<Navigate to="/" />} />
          <Route path="/admin/login" element={<LoginAdmin />} />
        </Routes>
      </main>

        <footer className="pie">
          <p><b>Municipalidad Provincial de Yau</b> · Portal de trámites en línea</p>
          <p>Tratamiento de datos conforme a la Ley N.° 29733 · Transparencia (Ley N.° 27806)</p>
        </footer>

    </>
  );
}