import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import AuthCard from "../../components/AuthCard";
import Campo from "../../components/Campo";
import Alerta from "../../components/Alerta";
import ConsentimientoModal from "../../components/ConsentimientoModal";

export default function Registro() {
  const ir = useNavigate();
  const { login } = useAuth();
  const [f, setF] = useState({ dni: "", nombres: "", email: "", telefono: "", password: "" });
  const [acepta, setAcepta] = useState(false);
  const [modal, setModal] = useState(false);
  const [error, setError] = useState("");
  const campo = (k) => ({ value: f[k], onChange: e => setF({ ...f, [k]: e.target.value }) });

  async function enviar(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/auth/registro", { ...f, email: f.email || null, consentimiento: acepta });
      await login(f.dni, f.password);
      ir("/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <AuthCard icono="person-plus" titulo="Registro de ciudadano"
                subtitulo="Cree su cuenta para iniciar y seguir sus trámites.">
        <form onSubmit={enviar}>
          <Campo icono="person-vcard" etiqueta="DNI" placeholder="8 dígitos"
                 maxLength={8} pattern="\d{8}" required {...campo("dni")} />
          <Campo icono="person" etiqueta="Nombres y apellidos" placeholder="Nombre completo"
                 minLength={3} required {...campo("nombres")} />
          <Campo icono="envelope" etiqueta="Correo (opcional)" type="email" placeholder="correo@ejemplo.com"
                 ayuda="Con su correo podrá recuperar su cuenta si olvida la contraseña."
                 {...campo("email")} />
          <Campo icono="phone" etiqueta="Celular" placeholder="9 dígitos, empieza con 9"
                 inputMode="numeric" maxLength={9} pattern="9[0-9]{8}"
                 title="9 dígitos y empieza con 9" required
                 value={f.telefono}
                 onChange={e => setF({ ...f, telefono: e.target.value.replace(/\D/g, "").slice(0, 9) })} />
          <Campo icono="lock" etiqueta="Contraseña" type="password" placeholder="Mínimo 8 caracteres"
                 minLength={8} required {...campo("password")} />

          <div className="form-check mb-3">
            <input className="form-check-input" type="checkbox" id="acepta"
                   checked={acepta} onChange={e => setAcepta(e.target.checked)} />
            <label className="form-check-label small" htmlFor="acepta">
              Acepto el tratamiento de mis datos personales.{" "}
              <a href="#" onClick={e => { e.preventDefault(); setModal(true); }}>Leer política</a>
            </label>
          </div>

          <Alerta>{error}</Alerta>
          <button className="btn btn-primary btn-lg w-100 mb-3" disabled={!acepta}>
            Registrarme
          </button>
        </form>
        <p className="text-center small mb-0">
          ¿Ya tiene cuenta? <Link to="/login" className="fw-semibold">Ingresar</Link>
        </p>
      </AuthCard>

      {modal && (
        <ConsentimientoModal
          onAceptar={() => { setAcepta(true); setModal(false); }}
          onCerrar={() => setModal(false)}
        />
      )}
    </>
  );
}