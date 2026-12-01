const PRIORIDADES = {
  ALTA: ["danger", "Alta"],
  MEDIA: ["warning", "Media"],
  BAJA: ["success", "Baja"],
};

export default function BadgePrioridad({ prioridad }) {
  const [color, texto] = PRIORIDADES[prioridad] || ["secondary", prioridad];
  return (
    <span className={`badge rounded-pill text-bg-${color}`}>
      <i className="bi bi-flag-fill me-1" />{texto}
    </span>
  );
}