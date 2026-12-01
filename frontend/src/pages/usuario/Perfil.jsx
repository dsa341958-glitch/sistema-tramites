import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { api, fechaLocal } from "../../services/api";

const CANAL = {
  WHATSAPP: ["whatsapp", "WhatsApp"],
  SMS: ["chat-dots", "SMS"],
  EMAIL: ["envelope", "Correo"],
};
const ENVIO = { ENVIADO: "success", PENDIENTE: "secondary", FALLIDO: "danger" };

export default function Perfil() {
  const { usuario } = useAuth();
  const [lista, setLista] = useState([]);
  const iniciales = usuario.nombres.split(" ").filter(Boolean).slice(0, 2)
    .map(p => p[0]).join("").toUpperCase();

  useEffect(() => { api.get("/notificaciones").then(setLista).catch(() => {}); }, []);

  return (
    <div className="row g-4">
      <div className="col-lg-4">
        <section className="card text-center">
          <div className="card-body p-4">
            <span className="avatar mb-3">{iniciales}</span>
            <h1 className="h5 fw-bold mb-1">{usuario.nombres}</h1>
            <p className="text-muted mb-2"><i className="bi bi-person-vcard me-1" />DNI {usuario.dni}</p>
            <span className="badge text-bg-primary">Ciudadano</span>
          </div>
        </section>
      </div>

      <div className="col-lg-8">
        <section className="card">
          <div className="card-body p-4">
            <h2 className="h5 fw-bold mb-3"><i className="bi bi-bell text-primary me-2" />Mis notificaciones</h2>
            {!lista.length ? (
              <div className="text-center text-muted py-4">
                <i className="bi bi-bell-slash fs-1 d-block mb-2" />Aún no tiene notificaciones.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead><tr><th>Fecha</th><th>Canal</th><th>Mensaje</th><th>Envío</th></tr></thead>
                  <tbody>
                    {lista.map(n => {
                      const [icono, nombre] = CANAL[n.canal] || ["chat", n.canal];
                      return (
                        <tr key={n.id}>
                          <td className="small text-nowrap">{fechaLocal(n.fecha)}</td>
                          <td className="text-nowrap"><i className={`bi bi-${icono} me-1`} />{nombre}</td>
                          <td className="small">{n.mensaje}</td>
                          <td><span className={`badge rounded-pill text-bg-${ENVIO[n.estado_envio] || "secondary"}`}>
                            {n.estado_envio}
                          </span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}