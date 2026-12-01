import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AuthCard from "../../components/AuthCard";
import Campo from "../../components/Campo";
import Alerta from "../../components/Alerta";

export default function Login() {
  const { login } = useAuth();
  const ir = useNavigate();
  const [dni, setDni] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function enviar(e) {
    e.preventDefault();
    setError("");
    try {
      await login(dni, password);
      ir("/");
    } catch (err) { setError(err.message); }
  }

  return (
    <AuthCard icono="person-circle" titulo="Ingresar" subtitulo="Acceda a su cuenta de ciudadano">
      <form onSubmit={enviar}>
        <Campo icono="person-vcard" etiqueta="DNI" placeholder="Ingrese su DNI"
               value={dni} onChange={e => setDni(e.target.value)} required />
        <Campo icono="lock" etiqueta="Contraseña" type="password" placeholder="Ingrese su contraseña"
               value={password} onChange={e => setPassword(e.target.value)} required />
        <Alerta>{error}</Alerta>
        <button className="btn btn-primary btn-lg w-100 mb-3">Ingresar</button>
      </form>
      <p className="text-center small mb-2">
        ¿No tiene cuenta? <Link to="/registro" className="fw-semibold">Regístrese</Link>
      </p>
      <p className="text-center small mb-2">
        <Link to="/recuperar">¿Olvidó su contraseña?</Link>
      </p>
      <hr />
      <p className="text-center small text-muted mb-0">
        ¿Personal municipal? <Link to="/admin/login">Acceso del personal</Link>
      </p>
    </AuthCard>
  );
}