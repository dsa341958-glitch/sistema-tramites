import { useAuth } from "../context/AuthContext";

const TITULO = { ADMIN: "Panel de administración", EMPLEADO: "Panel del empleado" };
const TEXTO = {
  ADMIN: "Gestione trámites, personal, configuración y los indicadores del servicio.",
  EMPLEADO: "Atienda los trámites y gestione a los clientes.",
};

export default function CabeceraPanel() {
  const { usuario } = useAuth();
  return (
    <section className="hero p-4 mb-4">
      <p className="hero-etiqueta mb-1">{TITULO[usuario.rol]}</p>
      <h1 className="h3 fw-bold mb-1">Bienvenido(a), {usuario.nombres}</h1>
      <p className="mb-0 opacity-75">{TEXTO[usuario.rol]}</p>
    </section>
  );
}