# Sistema de Trámites - Municipalidad Provincial de Yau

Gestión automatizada de trámites con Machine Learning: priorización de casos críticos,
validación de documentos, constancia de solicitud en PDF, alertas al ciudadano e
indicadores de gestión.

## Estructura

```
sistema-tramites/
├── docker-compose.yml
├── database/init.sql      # tablas y datos base
├── backend/               # API FastAPI, modelos ML y tests
├── frontend/              # React + Bootstrap, servido con Nginx
└── docs/                  # propuesta y política de datos
```

## Requisitos

Docker Desktop (con Docker Compose). No hace falta instalar Python ni Node.

## Cómo activarlo (paso a paso)

**1. Abrir Docker Desktop** y esperar a que indique que el motor está en ejecución.

**2. Abrir una terminal (CMD) en la carpeta del proyecto**, la que contiene `docker-compose.yml`.

**3. Crear el archivo de configuración `backend/.env`:**

```bat
copy backend\.env.example backend\.env
notepad backend\.env
```

Cambiar al menos `SECRET_KEY` y `POSTGRES_PASSWORD`. Si se cambia la contraseña, hay que
poner la misma en `DATABASE_URL`. Guardar y cerrar.

**4. Construir y arrancar** (la primera vez tarda varios minutos):

```bat
docker compose up -d --build
```

**5. Comprobar que todo esté en marcha:**

```bat
docker compose ps
```

Deben aparecer `db`, `api` y `web` en estado `running`. Luego abrir
http://localhost:8000/salud, que debe responder `{"api":"ok","base_de_datos":"ok",...}`.

**6. Abrir la aplicación** en http://localhost:8081

| Servicio            | URL                         |
| ------------------- | --------------------------- |
| Aplicación web      | http://localhost:8081       |
| API y documentación | http://localhost:8000/docs  |
| Estado del sistema  | http://localhost:8000/salud |

## Accesos y credenciales

| Perfil            | Dónde ingresa                                     | DNI                      | Contraseña                  |
| ----------------- | ------------------------------------------------- | ------------------------ | --------------------------- |
| **Administrador** | http://localhost:8081/admin/login                 | `00000000`               | `Admin123!`                 |
| Empleado          | http://localhost:8081/admin/login                 | lo crea el administrador | la define el administrador  |
| Ciudadano         | http://localhost:8081/registro (se registra solo) | su DNI                   | la que elija al registrarse |

- El administrador crea a los empleados en **Usuarios > Nuevo personal municipal**.
- La contraseña del administrador es solo para la primera puesta en marcha.
  **Cambiarla antes de cualquier uso real.**
- Con `MODO_DEMO=1` en `.env`, la recuperación de cuenta muestra el código en pantalla. En uso real debe ir en `0`.

## Uso básico

1. El ciudadano se registra, inicia sesión y crea un trámite. El sistema genera
   automáticamente su **constancia de solicitud en PDF**, que puede descargar desde el seguimiento.
2. El ciudadano adjunta los documentos pendientes desde **Mis trámites**.
3. El personal revisa la cola en **Trámites** (ordenada por prioridad), abre los documentos
   y la constancia, y cambia el estado. El ciudadano recibe una notificación en cada cambio.
4. El administrador consulta el **Dashboard**, la **Auditoría** y los flujos en **Configuración**.

## Comandos útiles

| Acción                                | Comando                                |
| ------------------------------------- | -------------------------------------- |
| Ver el estado de los servicios        | `docker compose ps`                    |
| Ver los errores de la API             | `docker compose logs api --tail 40`    |
| Detener                               | `docker compose down`                  |
| Detener y **borrar la base de datos** | `docker compose down -v`               |
| Reconstruir tras cambiar el código    | `docker compose up -d --build api web` |

`init.sql` solo se ejecuta cuando la base se crea desde cero.

## Solución de problemas

- **`backend\.env not found`:** falta crear el archivo del paso 3.
- **«Error del servidor» al ingresar:** la API no arrancó. Revisar `docker compose logs api --tail 40`.
- **La API no conecta con la base de datos:** la contraseña de `.env` no coincide con la que se usó al crear
  la base. Restaurar la contraseña original o, si no hay datos que conservar, ejecutar `docker compose down -v`.
- **Puerto ocupado (8081 u 8000):** cerrar el programa que lo usa o cambiar el puerto en `docker-compose.yml`.

## Pruebas

```bat
docker compose exec api python -m pytest -q
```

Las pruebas usan la misma base de datos de la aplicación, así que conviene ejecutarlas
con datos de prueba.

## Machine Learning

Los modelos se entrenan al primer arranque con datos sintéticos. El administrador puede
recalcular las prioridades desde el **Dashboard** (_Reevaluar prioridades_). Para reentrenar los
modelos, usar `POST /admin/reentrenar` desde http://localhost:8000/docs (botón _Authorize_ con el
usuario administrador). Con datos reales de la municipalidad, reemplazar
`backend/app/ml/datos_sinteticos.py` por la carga del histórico.

## Limitaciones

Notificaciones simuladas (falta conectar WhatsApp, SMS y correo) y modelos entrenados con
datos sintéticos. Ver `docs/propuesta.md`.
