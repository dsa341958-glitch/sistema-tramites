/** Tarjeta centrada para las pantallas de acceso, registro y recuperación. */
export default function AuthCard({
  icono = "person-circle", titulo, subtitulo, personal = false,
  ancho = "col-md-8 col-lg-5 col-xl-4", children,
}) {
  return (
    <div className="row justify-content-center py-lg-4">
      <div className={ancho}>
        <div className={`card auth-card ${personal ? "auth-personal" : ""}`}>
          <div className="card-body p-4 p-md-5">
            <div className="text-center mb-4">
              <span className="auth-icono"><i className={`bi bi-${icono}`} /></span>
              <h1 className="h4 fw-bold mt-3 mb-1">{titulo}</h1>
              {subtitulo && <p className="text-muted small mb-0">{subtitulo}</p>}
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}