/** Campo de formulario con icono y etiqueta. Acepta cualquier atributo de <input>. */
export default function Campo({ icono, etiqueta, ayuda, className = "mb-3", ...props }) {
  return (
    <div className={className}>
      {etiqueta && <label className="form-label fw-semibold small mb-1">{etiqueta}</label>}
      <div className="input-group">
        {icono && <span className="input-group-text"><i className={`bi bi-${icono}`} /></span>}
        <input className="form-control" {...props} />
      </div>
      {ayuda && <div className="form-text">{ayuda}</div>}
    </div>
  );
}