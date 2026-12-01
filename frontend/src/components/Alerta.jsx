const ICONOS = {
  danger: "exclamation-triangle-fill",
  success: "check-circle-fill",
  warning: "exclamation-circle-fill",
  info: "info-circle-fill",
};

/** Mensaje de error, éxito o aviso. No muestra nada si no hay contenido. */
export default function Alerta({ tipo = "danger", children, className = "" }) {
  if (!children) return null;
  return (
    <div className={`alert alert-${tipo} d-flex align-items-start gap-2 py-2 small ${className}`} role="alert">
      <i className={`bi bi-${ICONOS[tipo]} mt-1`} />
      <div>{children}</div>
    </div>
  );
}