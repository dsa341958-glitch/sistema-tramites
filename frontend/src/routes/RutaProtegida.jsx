import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PERSONAL = ["ADMIN", "EMPLEADO"];
const INICIO = { ADMIN: "/admin", EMPLEADO: "/admin/tramites", CIUDADANO: "/mis-tramites" };

export default function RutaProtegida({ rol, roles, children }) {
  const { usuario } = useAuth();
  const permitidos = roles || (rol ? [rol] : null);
  if (!usuario)
    return <Navigate to={permitidos?.some(r => PERSONAL.includes(r)) ? "/admin/login" : "/login"} replace />;
  if (permitidos && !permitidos.includes(usuario.rol))
    return <Navigate to={INICIO[usuario.rol] || "/"} replace />;
  return children;
}