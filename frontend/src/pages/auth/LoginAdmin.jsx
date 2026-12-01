import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AuthCard from "../../components/AuthCard";
import Campo from "../../components/Campo";
import Alerta from "../../components/Alerta";

export default function LoginAdmin() {
  const { login } = useAuth();
  const ir = useNavigate();
  const [dni, setDni] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function enviar(e) {
    e.preventDefault();
    setError("");
    try {
      const u = await login(dni, password, "admin");
      ir(u.rol === "ADMIN" ? "/admin" : "/admin/tramites");
    } catch (err) { setError(err.message); }
  }

  return (
    <AuthCard personal icono="shield-lock" titulo="Acceso del personal municipal"
              subtitulo="Las acciones quedan registradas en la bitácora de auditoría.">
      <form onSubmit={enviar}>
        <Campo icono="person-vcard" etiqueta="DNI" placeholder="Ingrese su DNI"
               value={dni} onChange={e => setDni(e.target.value)} required />
        <Campo icono="lock" etiqueta="Contraseña" type="password" placeholder="Ingrese su contraseña"
               value={password} onChange={e => setPassword(e.target.value)} required />
        <Alerta>{error}</Alerta>
        <button className="btn btn-primary btn-lg w-100 mb-3">Ingresar al panel</button>
      </form>
      <p className="text-center small mb-0">
        <Link to="/login"><i className="bi bi-arrow-left me-1" />Acceso para ciudadanos</Link>
      </p>
    </AuthCard>
  );
}