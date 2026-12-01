import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import AuthCard from "../../components/AuthCard";
import Campo from "../../components/Campo";
import Alerta from "../../components/Alerta";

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
      <AuthCard icono="check-circle" titulo="Cuenta recuperada">
        <Alerta tipo="success">{msg}</Alerta>
        <Link className="btn btn-primary btn-lg w-100" to="/login">Ingresar</Link>
      </AuthCard>
    );

  if (paso === 2)
    return (
      <AuthCard icono="key" titulo="Ingrese el código" subtitulo={`${msg} El código vence en 10 minutos.`}>
        <form onSubmit={confirmar}>
          {demo && <Alerta tipo="warning">Modo demostración: su código es <b>{demo}</b></Alerta>}
          <Campo icono="123" etiqueta="Código de verificación" placeholder="6 dígitos"
                 maxLength={6} pattern="\d{6}" required {...campo2("codigo")} />
          <Campo icono="lock" etiqueta="Nueva contraseña" type="password" placeholder="Mínimo 8 caracteres"
                 minLength={8} required {...campo2("password")} />
          <Campo icono="lock-fill" etiqueta="Repita la nueva contraseña" type="password"
                 placeholder="Repita la contraseña" minLength={8} required {...campo2("repetir")} />
          <Alerta>{error}</Alerta>
          <button className="btn btn-primary btn-lg w-100 mb-3">Cambiar contraseña</button>
        </form>
        <p className="text-center small mb-0">
          <a href="#" onClick={e => { e.preventDefault(); setError(""); setPaso(1); }}>
            <i className="bi bi-arrow-left me-1" />Volver
          </a>
        </p>
      </AuthCard>
    );

  return (
    <AuthCard icono="life-preserver" titulo="Recuperar cuenta"
              subtitulo="Escriba los datos con los que se registró. Le enviaremos un código.">
      <form onSubmit={solicitar}>
        <Campo icono="person-vcard" etiqueta="DNI" placeholder="8 dígitos" maxLength={8} pattern="\d{8}"
               required {...campo("dni")} />
        <Campo icono="person" etiqueta="Nombres y apellidos" placeholder="Como se registró" minLength={3}
               required {...campo("nombres")} />
        <Campo icono="phone" etiqueta="Celular" placeholder="9 dígitos, empieza con 9" maxLength={9}
               pattern="9\d{8}" required {...campo("telefono")} />
        <Campo icono="envelope" etiqueta="Correo registrado" type="email" placeholder="correo@ejemplo.com"
               required {...campo("email")} />
        <Alerta>{error}</Alerta>
        <button className="btn btn-primary btn-lg w-100 mb-3">Enviar código</button>
      </form>
      <p className="text-center small mb-0">
        <Link to="/login"><i className="bi bi-arrow-left me-1" />Volver a Ingresar</Link>
      </p>
    </AuthCard>
  );
}