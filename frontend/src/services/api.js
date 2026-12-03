const BASE = import.meta.env.VITE_API_URL || "/api";

async function pedir(ruta, { metodo = "GET", cuerpo, form } = {}) {
  const headers = {};
  const token = localStorage.getItem("token");
  if (token) headers.Authorization = `Bearer ${token}`;
  let body;
  if (form) body = form;                    // login (urlencoded) o archivos
  else if (cuerpo !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(cuerpo);
  }
  const r = await fetch(BASE + ruta, { method: metodo, headers, body });
  const datos = await r.json().catch(() => null);
  if (!r.ok) {
      if (r.status === 401 && token) {        // sesión vencida
      let rol = null;
      try { rol = JSON.parse(localStorage.getItem("usuario"))?.rol; } catch { /* sin rol */ }
      localStorage.clear();
          window.location.href = ["ADMIN", "EMPLEADO"].includes(rol) ? "/admin/login" : "/login";
    }
    const d = datos?.detail;
    throw new Error(typeof d === "string" ? d
      : Array.isArray(d) ? d.map(e => e.msg).join(". ") : "Error del servidor");
  }
  return datos;
}

// Descarga un archivo protegido (envía el token) y lo guarda en el equipo del usuario
async function bajarArchivo(ruta, nombre) {
  const token = localStorage.getItem("token");
  const r = await fetch(BASE + ruta, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  if (!r.ok) {
    const datos = await r.json().catch(() => null);
    throw new Error(typeof datos?.detail === "string" ? datos.detail : "No se pudo descargar el archivo");
  }
  const url = URL.createObjectURL(await r.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const api = {
  get: (r) => pedir(r),
  post: (r, cuerpo) => pedir(r, { metodo: "POST", cuerpo }),
  patch: (r, cuerpo) => pedir(r, { metodo: "PATCH", cuerpo }),
  form: (r, form) => pedir(r, { metodo: "POST", form }),
  del: (r) => pedir(r, { metodo: "DELETE" }),
  descargar: bajarArchivo,
};

// El servidor guarda fechas en UTC sin zona: se les agrega "Z" para mostrar hora local
export const fechaLocal = (s) =>
  s ? new Date(/Z|[+-]\d\d:\d\d$/.test(s) ? s : s + "Z").toLocaleString("es-PE") : "";