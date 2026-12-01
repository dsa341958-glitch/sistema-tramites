const ESTADOS = {
  REGISTRADO: ["secondary", "Registrado"],
  EN_REVISION: ["info", "En revisión"],
  OBSERVADO: ["warning", "Observado"],
  FINALIZADO: ["success", "Finalizado"],
  RECHAZADO: ["danger", "Rechazado"],
};

export const etiquetaEstado = (estado) => ESTADOS[estado]?.[1] || estado;

export default function BadgeEstado({ estado }) {
  const [color, texto] = ESTADOS[estado] || ["secondary", estado];
  return <span className={`badge rounded-pill text-bg-${color}`}>{texto}</span>;
}