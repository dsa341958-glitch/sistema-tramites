import unicodedata
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from ..config import MODO_DEMO
from ..database import get_db
from ..models import Usuario, Consentimiento, Auditoria
from ..schemas.usuario import (
    RegistroIn,
    TokenOut,
    UsuarioOut,
    RecuperarSolicitudIn,
    RecuperarConfirmarIn,
)
from ..core.security import (
    hash_password,
    verificar_password,
    crear_token,
    enmascarar_dni,
    nuevo_codigo,
    crear_reto_recuperacion,
    leer_reto_recuperacion,
    codigo_valido,
)
from ..core.deps import usuario_actual
from ..services import auditoria, notificaciones

router = APIRouter(prefix="/auth", tags=["Autenticación"])

VENTANA = timedelta(minutes=15)
MAX_FALLOS = 5
MAX_SOLICITUDES = 3
MSG_DATOS = "Los datos no coinciden con ninguna cuenta registrada."
MSG_CODIGO = "El código es incorrecto o venció. Solicite uno nuevo."
MSG_BLOQUEO = "Demasiados intentos. Intente de nuevo en 15 minutos."


def _autenticar(
    db: Session,
    request: Request,
    dni: str,
    password: str,
    roles: tuple | None,
    accion: str,
) -> TokenOut:
    ip = request.client.host
    u = db.query(Usuario).filter_by(dni=dni).first()
    if not u or not u.activo or not verificar_password(password, u.password_hash):
        auditoria.registrar(
            db,
            u.id if u else None,
            "LOGIN_FALLIDO",
            "usuarios",
            f"DNI {enmascarar_dni(dni)} ({accion})",
            ip,
        )
        db.commit()
        raise HTTPException(401, "DNI o contraseña incorrectos")
    if roles and u.rol not in roles:  # credenciales válidas, pero acceso equivocado
        auditoria.registrar(
            db, u.id, "LOGIN_RECHAZADO", "usuarios", f"{u.rol} intentó {accion}", ip
        )
        db.commit()
        raise HTTPException(
            403,
            (
                "Este acceso es solo para ciudadanos. El personal municipal debe usar «Acceso del personal»."
                if "CIUDADANO" in roles
                else "Este acceso es solo para personal municipal."
            ),
        )
    auditoria.registrar(db, u.id, accion, "usuarios", "", ip)
    db.commit()
    return TokenOut(
        access_token=crear_token(u.id, u.rol), usuario=UsuarioOut.model_validate(u)
    )


@router.post("/registro", response_model=UsuarioOut, status_code=201)
def registro(d: RegistroIn, request: Request, db: Session = Depends(get_db)):
    if not d.consentimiento:
        raise HTTPException(
            400, "Debe aceptar el tratamiento de datos personales (Ley 29733)"
        )
    if db.query(Usuario).filter_by(dni=d.dni).first():
        raise HTTPException(409, "El DNI ya está registrado")
    u = Usuario(
        dni=d.dni,
        nombres=d.nombres,
        email=d.email,
        telefono=d.telefono,
        password_hash=hash_password(d.password),
        rol="CIUDADANO",
    )
    db.add(u)
    db.flush()
    db.add(
        Consentimiento(
            usuario_id=u.id, aceptado=True, finalidad="Gestión de trámites municipales"
        )
    )
    auditoria.registrar(
        db,
        u.id,
        "REGISTRO",
        "usuarios",
        f"DNI {enmascarar_dni(d.dni)}",
        request.client.host,
    )
    db.commit()
    db.refresh(u)
    return u


@router.post("/login", response_model=TokenOut)  # solo ciudadanos
def login(
    request: Request,
    f: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    return _autenticar(db, request, f.username, f.password, ("CIUDADANO",), "LOGIN")


@router.post("/login-admin", response_model=TokenOut)  # administrador y empleados
def login_admin(
    request: Request,
    f: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    return _autenticar(
        db, request, f.username, f.password, ("ADMIN", "EMPLEADO"), "LOGIN_PERSONAL"
    )


@router.post("/token", response_model=TokenOut, include_in_schema=False)
def token_docs(
    request: Request,
    f: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    """Solo para el botón Authorize de /docs (pruebas). Quitar en producción."""
    return _autenticar(db, request, f.username, f.password, None, "LOGIN_DOCS")


@router.get("/yo", response_model=UsuarioOut)
def yo(u: Usuario = Depends(usuario_actual)):
    return u


# ---------- Recuperación de cuenta (solo clientes) ----------
def _norm(s: str | None) -> str:
    """Minúsculas, sin tildes y sin espacios repetidos."""
    s = unicodedata.normalize("NFKD", s or "")
    s = "".join(c for c in s if not unicodedata.combining(c))
    return " ".join(s.lower().split())


def _contar(db: Session, accion: str, uid: int | None) -> int:
    if not uid:
        return 0
    desde = datetime.utcnow() - VENTANA
    return (
        db.query(Auditoria)
        .filter(
            Auditoria.accion == accion,
            Auditoria.usuario_id == uid,
            Auditoria.fecha >= desde,
        )
        .count()
    )


@router.post("/recuperar/solicitar")
def recuperar_solicitar(
    d: RecuperarSolicitudIn, request: Request, db: Session = Depends(get_db)
):
    ip = request.client.host
    u = db.query(Usuario).filter_by(dni=d.dni).first()
    uid = u.id if u else None
    if (
        _contar(db, "RECUPERACION_FALLIDA", uid) >= MAX_FALLOS
        or _contar(db, "RECUPERACION_SOLICITADA", uid) >= MAX_SOLICITUDES
    ):
        raise HTTPException(429, MSG_BLOQUEO)
    coincide = (
        u is not None
        and u.rol == "CIUDADANO"
        and u.activo
        and bool(u.email)
        and u.telefono == d.telefono
        and _norm(u.nombres) == _norm(d.nombres)
        and _norm(u.email) == _norm(d.email)
    )
    if not coincide:
        auditoria.registrar(
            db,
            uid,
            "RECUPERACION_FALLIDA",
            "usuarios",
            f"datos incorrectos, DNI {enmascarar_dni(d.dni)}",
            ip,
        )
        db.commit()
        raise HTTPException(400, MSG_DATOS)
    codigo = nuevo_codigo()
    notificaciones.enviar_a_usuario(
        db,
        u,
        f"Su código de recuperación es {codigo}. Vence en 10 minutos. "
        "Si usted no lo solicitó, ignore este mensaje.",
        "Se envió un código de recuperación de cuenta.",
    )
    auditoria.registrar(db, u.id, "RECUPERACION_SOLICITADA", "usuarios", "", ip)
    db.commit()
    respuesta = {
        "reto": crear_reto_recuperacion(u.id, u.password_hash, codigo),
        "mensaje": "Enviamos un código a su celular y correo registrados.",
    }
    if MODO_DEMO:
        respuesta["codigo_demo"] = (
            codigo  # solo para demostraciones con datos ficticios
        )
    return respuesta


@router.post("/recuperar/confirmar")
def recuperar_confirmar(
    d: RecuperarConfirmarIn, request: Request, db: Session = Depends(get_db)
):
    ip = request.client.host
    datos = leer_reto_recuperacion(d.reto)
    u = db.get(Usuario, int(datos["sub"])) if datos else None
    if not u or u.rol != "CIUDADANO" or not u.activo:
        raise HTTPException(400, MSG_CODIGO)
    if _contar(db, "RECUPERACION_FALLIDA", u.id) >= MAX_FALLOS:
        raise HTTPException(429, MSG_BLOQUEO)
    if not codigo_valido(datos, u.id, u.password_hash, d.codigo):
        auditoria.registrar(
            db, u.id, "RECUPERACION_FALLIDA", "usuarios", "código incorrecto", ip
        )
        db.commit()
        raise HTTPException(400, MSG_CODIGO)
    u.password_hash = hash_password(d.password_nueva)
    auditoria.registrar(db, u.id, "RECUPERACION_OK", "usuarios", "", ip)
    db.commit()
    return {
        "mensaje": "Contraseña actualizada. Ya puede ingresar con su nueva contraseña."
    }
