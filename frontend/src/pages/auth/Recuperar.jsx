import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";

export default function Recuperar() {
  const [paso, setPaso] = useState(1);
  const [f, setF] = useState({ dni: "", nombres: "", telefono: "", email: "" });
  const [g, setG] = useState({ codigo: "", password: "", repetir: "" });
  const [reto, setReto] = useState("");
  const [demo, setDemo] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const campo = (k) => ({ value: f[k], onChange: e => setF({ ...f, [k]: e.target.value }) });
  const campo2 = (k) => ({ value: g[k], onChange: e => setG({ ...g, [k]: e.target.value }) });

  async function solicitar(e) {
    e.preventDefault();
    setError("");
    try {
      const r = await api.post("/auth/recuperar/solicitar", f);
      setReto(r.reto); setMsg(r.mensaje); setDemo(r.codigo_demo || ""); setPaso(2);
    } catch (err) { setError(err.message); }
  }

  async function confirmar(e) {
    e.preventDefault();
    setError("");
    if (g.password !== g.repetir) { setError("Las contraseñas no coinciden"); return; }
    try {
      const r = await api.post("/auth/recuperar/confirmar",
        { reto, codigo: g.codigo, password_nueva: g.password });
      setMsg(r.mensaje); setPaso(3);
    } catch (err) { setError(err.message); }
  }

  if (paso === 3)
    return (
      <div className="tarjeta angosta">
        <h2>Cuenta recuperada</h2>
        <p className="ok">{msg}</p>
        <Link className="boton" to="/login">Ingresar</Link>
      </div>
    );

  if (paso === 2)
    return (
      <form className="tarjeta angosta" onSubmit={confirmar}>
        <h2>Ingrese el código</h2>
        <p className="nota">{msg} El código vence en 10 minutos.</p>
        {demo && <p className="aviso">Modo demostración: su código es <b>{demo}</b></p>}
        <input placeholder="Código de 6 dígitos" maxLength={6} pattern="\d{6}" required {...campo2("codigo")} />
        <input type="password" placeholder="Nueva contraseña (mínimo 8)" minLength={8} required {...campo2("password")} />
        <input type="password" placeholder="Repita la nueva contraseña" minLength={8} required {...campo2("repetir")} />
        {error && <p className="error">{error}</p>}
        <button>Cambiar contraseña</button>
        <p><a href="#" onClick={e => { e.preventDefault(); setError(""); setPaso(1); }}>← Volver</a></p>
      </form>
    );

  return (
    <form className="tarjeta angosta" onSubmit={solicitar}>
      <h2>Recuperar cuenta</h2>
      <p className="nota">Escriba los datos con los que se registró. Le enviaremos un código.</p>
      <input placeholder="DNI (8 dígitos)" maxLength={8} pattern="\d{8}" required {...campo("dni")} />
      <input placeholder="Nombres y apellidos" minLength={3} required {...campo("nombres")} />
      <input placeholder="Celular (9 dígitos, empieza con 9)" maxLength={9} pattern="9\d{8}" required {...campo("telefono")} />
      <input type="email" placeholder="Correo registrado" required {...campo("email")} />
      {error && <p className="error">{error}</p>}
      <button>Enviar código</button>
      <p><Link to="/login">← Volver a Ingresar</Link></p>
    </form>
  );
}