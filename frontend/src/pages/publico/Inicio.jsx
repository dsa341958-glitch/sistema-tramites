import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const ACCESOS = [
  ["pencil-square", "Nuevo trámite", "Registre su solicitud en pocos minutos.", "/nuevo"],
  ["search", "Consultar trámite", "Siga su estado con el código de seguimiento.", "/consulta"],
  ["folder2-open", "Mis trámites", "Revise su historial, documentos y notificaciones.", "/mis-tramites"],
  ["bell", "Alertas", "Avisos automáticos de cada cambio de estado.", "/perfil"],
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
    ["file-earmark-text", "Trámites registrados", k.total],
    ["check2-circle", "Finalizados", k.finalizados],
    ["clock-history", "Días promedio de atención", k.dias_promedio_atencion],
    ["exclamation-diamond", "Trámites observados (%)", k.tasa_observados_pct],
    ["star-fill", "Satisfacción (1 a 5)", k.satisfaccion_promedio ?? "—"],
  ];

  return (
    <>
      <section className="hero p-4 p-md-5 mb-4">
        <div className="row align-items-center">
          <div className="col-lg-8">
            <p className="hero-etiqueta mb-2">Portal del ciudadano</p>
            <h1 className="display-5 fw-bold mb-3">Trámites municipales en línea</h1>
            {usuario && <p className="lead mb-1">Bienvenido(a), <b>{usuario.nombres}</b>.</p>}
            <p className="lead opacity-75 mb-4">
              Registre su trámite, adjunte sus documentos y reciba alertas sobre su estado.
            </p>
            <div className="d-flex flex-wrap gap-2">
              {!usuario && (
                <>
                  <Link className="btn btn-gold btn-lg" to="/registro">
                    <i className="bi bi-person-plus me-2" />Registrarme
                  </Link>
                  <Link className="btn btn-outline-light btn-lg" to="/login">Ingresar</Link>
                </>
              )}
              {usuario?.rol === "CIUDADANO" && (
                <>
                  <Link className="btn btn-gold btn-lg" to="/mis-tramites">
                    <i className="bi bi-folder2-open me-2" />Mis trámites
                  </Link>
                  <Link className="btn btn-outline-light btn-lg" to="/nuevo">Nuevo trámite</Link>
                </>
              )}
              {esPersonal && (
                <Link className="btn btn-gold btn-lg" to={usuario.rol === "ADMIN" ? "/admin" : "/admin/tramites"}>
                  <i className="bi bi-speedometer2 me-2" />Ir a mi panel
                </Link>
              )}
              <Link className="btn btn-outline-light btn-lg" to="/consulta">
                <i className="bi bi-search me-2" />Consultar un trámite
              </Link>
            </div>
          </div>
          <div className="col-lg-4 d-none d-lg-flex justify-content-center">
            <i className="bi bi-building-check hero-icono" />
          </div>
        </div>
      </section>

      {!esPersonal && (
        <div className="row g-3 mb-4">
          {ACCESOS.map(([icono, titulo, texto, ruta]) => (
            <div className="col-6 col-lg-3" key={titulo}>
              <Link className="acceso card h-100" to={ruta}>
                <div className="card-body p-4">
                  <span className="icono-circulo"><i className={`bi bi-${icono}`} /></span>
                  <h3 className="h6 fw-bold mt-3 mb-1">{titulo}</h3>
                  <p className="small text-muted mb-0">{texto}</p>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}

      {!esPersonal && (
        <section className="card mb-4">
          <div className="card-body p-4">
            <h2 className="h4 fw-bold mb-4">¿Cómo funciona?</h2>
            <div className="row g-3">
              {PASOS.map(([titulo, texto], i) => (
                <div className="col-md-6 col-lg-3" key={titulo}>
                  <div className="bg-crema rounded-3 p-3 h-100">
                    <span className="paso-num">{i + 1}</span>
                    <h3 className="h6 fw-bold mt-3 mb-1">{titulo}</h3>
                    <p className="small text-muted mb-0">{texto}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {tipos.length > 0 && (
        <section className="card mb-4">
          <div className="card-body p-4">
            <h2 className="h4 fw-bold mb-4">Trámites disponibles</h2>
            <div className="row g-3">
              {tipos.map(t => (
                <div className="col-md-6 col-lg-4" key={t.nombre}>
                  <div className="servicio border rounded-3 p-3 h-100">
                    <h3 className="h6 fw-bold text-capitalize mb-2">{t.nombre.replaceAll("_", " ")}</h3>
                    <p className="small text-muted mb-2">
                      <i className="bi bi-building me-1" />{t.area} ·{" "}
                      <i className="bi bi-clock me-1" />plazo legal: {t.plazo_dias} días
                    </p>
                    <div className="d-flex flex-wrap gap-1">
                      {t.documentos_requeridos.map(d => (
                        <span key={d} className="badge text-bg-light border fw-normal">
                          <i className="bi bi-file-earmark-text me-1" />{d.replaceAll("_", " ")}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {items && (
        <section className="card">
          <div className="card-body p-4">
            <h2 className="h4 fw-bold mb-1">Transparencia: indicadores públicos</h2>
            <p className="text-muted small mb-4">Datos actualizados del servicio de trámites.</p>
            <div className="row g-3">
              {items.map(([icono, t, v]) => (
                <div className="col-6 col-md-4 col-xl" key={t}>
                  <div className="kpi card h-100 bg-crema shadow-none">
                    <div className="card-body">
                      <i className={`bi bi-${icono} kpi-icono`} />
                      <div className="kpi-valor mt-1">{v}</div>
                      <div className="small text-muted">{t}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}