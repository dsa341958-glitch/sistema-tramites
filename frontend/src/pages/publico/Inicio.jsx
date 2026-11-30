import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const ACCESOS = [
  ["📝", "Nuevo trámite", "Registre su solicitud en pocos minutos.", "/nuevo"],
  ["🔎", "Consultar trámite", "Siga su estado con el código de seguimiento.", "/consulta"],
  ["📂", "Mis trámites", "Revise su historial, documentos y notificaciones.", "/mis-tramites"],
  ["🔔", "Alertas", "Avisos automáticos de cada cambio de estado.", "/perfil"],
];

const PASOS = [
  ["Regístrese", "Cree su cuenta con su DNI y acepte el tratamiento de sus datos."],
  ["Inicie su trámite", "Elija el trámite, descríbalo y adjunte sus documentos."],
  ["Reciba alertas", "Le avisamos por WhatsApp, SMS o correo cuando cambie su estado."],
  ["Califique", "Al finalizar, cuéntenos cómo fue la atención recibida."],
];

export default function Inicio() {
  const { usuario } = useAuth();
  const [k, setK] = useState(null);
  const [tipos, setTipos] = useState([]);
  const esPersonal = usuario && usuario.rol !== "CIUDADANO";

  useEffect(() => {
    api.get("/publico/indicadores").then(setK).catch(() => {});
    api.get("/publico/tipos").then(setTipos).catch(() => {});
  }, []);

  const items = k && [
    ["Trámites registrados", k.total],
    ["Finalizados", k.finalizados],
    ["Días promedio de atención", k.dias_promedio_atencion],
    ["Trámites observados (%)", k.tasa_observados_pct],
    ["Satisfacción (1 a 5)", k.satisfaccion_promedio ?? "—"],
  ];

  return (
    <>
      <section className="hero">
        <p className="hero-etiqueta">Portal del ciudadano</p>
        <h1>Trámites municipales en línea</h1>
        {usuario && <p>Bienvenido(a), <b>{usuario.nombres}</b>.</p>}
        <p>Registre su trámite, adjunte sus documentos y reciba alertas sobre su estado.</p>
        <div className="botones">
          {!usuario && (
            <>
              <Link className="boton claro" to="/registro">Registrarme</Link>
              <Link className="boton contorno" to="/login">Ingresar</Link>
            </>
          )}
          {usuario?.rol === "CIUDADANO" && (
            <>
              <Link className="boton claro" to="/mis-tramites">Mis trámites</Link>
              <Link className="boton contorno" to="/nuevo">Nuevo trámite</Link>
            </>
          )}
          {esPersonal && (
            <Link className="boton claro" to={usuario.rol === "ADMIN" ? "/admin" : "/admin/tramites"}>
              Ir a mi panel
            </Link>
          )}
          <Link className="boton contorno" to="/consulta">Consultar un trámite</Link>
        </div>
      </section>

      {!esPersonal && (
        <div className="accesos">
          {ACCESOS.map(([icono, titulo, texto, ruta]) => (
            <Link className="acceso" to={ruta} key={titulo}>
              <span className="icono">{icono}</span>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </Link>
          ))}
        </div>
      )}

      {!esPersonal && (
        <section className="tarjeta">
          <h2>¿Cómo funciona?</h2>
          <ol className="pasos">
            {PASOS.map(([titulo, texto], i) => (
              <li key={titulo}>
                <span className="num">{i + 1}</span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {tipos.length > 0 && (
        <section className="tarjeta">
          <h2>Trámites disponibles</h2>
          <div className="servicios">
            {tipos.map(t => (
              <div className="servicio" key={t.nombre}>
                <h3>{t.nombre.replaceAll("_", " ")}</h3>
                <p className="nota">{t.area} · plazo legal: {t.plazo_dias} días</p>
                <p>Documentos: {t.documentos_requeridos.join(", ")}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {items && (
        <section className="tarjeta">
          <h2>Transparencia: indicadores públicos</h2>
          <div className="kpis">
            {items.map(([t, v]) => <div className="kpi" key={t}><b>{v}</b>{t}</div>)}
          </div>
        </section>
      )}
    </>
  );
}