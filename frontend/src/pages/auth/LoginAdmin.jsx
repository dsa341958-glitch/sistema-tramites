import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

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
    <form className="tarjeta angosta personal" onSubmit={enviar}>
      <h2>Acceso del personal municipal</h2>
      <p className="nota">
        Solo para administradores. Las acciones quedan registradas en la bitácora de auditoría.
      </p>
      <input placeholder="DNI" value={dni} onChange={e => setDni(e.target.value)} required />
      <input type="password" placeholder="Contraseña" value={password}
             onChange={e => setPassword(e.target.value)} required />
      {error && <p className="error">{error}</p>}
      <button>Ingresar</button>
      <p><Link to="/login">← Acceso para ciudadanos</Link></p>
    </form>
  );
}