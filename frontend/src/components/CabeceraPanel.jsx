import { useAuth } from "../context/AuthContext";

const TITULO = { ADMIN: "Panel de administración", EMPLEADO: "Panel del empleado" };
const TEXTO = {
  ADMIN: "Gestione trámites, personal, configuración y los indicadores del servicio.",
  EMPLEADO: "Atienda los trámites y gestione a los clientes.",
};

export default function CabeceraPanel() {
  const { usuario } = useAuth();
  return (
    <section className="hero hero-panel">
      <p className="hero-etiqueta">{TITULO[usuario.rol]}</p>
      <h1>Bienvenido(a), {usuario.nombres}</h1>
      <p>{TEXTO[usuario.rol]}</p>
    </section>
  );
}