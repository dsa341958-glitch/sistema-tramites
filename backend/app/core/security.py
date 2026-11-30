import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone
import bcrypt, jwt
from ..config import SECRET_KEY, TOKEN_HORAS


def hash_password(p: str) -> str:
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()


def verificar_password(p: str, hash_guardado: str) -> bool:
    try:
        return bcrypt.checkpw(p.encode(), hash_guardado.encode())
    except ValueError:
        return False


def crear_token(usuario_id: int, rol: str) -> str:
    exp = datetime.now(timezone.utc) + timedelta(hours=TOKEN_HORAS)
    return jwt.encode(
        {"sub": str(usuario_id), "rol": rol, "exp": exp}, SECRET_KEY, algorithm="HS256"
    )


def decodificar_token(token: str) -> dict:
    return jwt.decode(token, SECRET_KEY, algorithms=["HS256"])


def enmascarar_dni(dni: str) -> str:  # 12345678 -> 12****78
    return dni[:2] + "****" + dni[-2:] if len(dni) >= 6 else "****"


# ---------- Recuperación de cuenta (código de un solo uso) ----------
_CLAVE_REC = SECRET_KEY + ":recuperacion"  # distinta a la de las sesiones
MINUTOS_CODIGO = 10


def nuevo_codigo() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"


def _huella(password_hash: str) -> str:
    return hashlib.sha256(password_hash.encode()).hexdigest()[:16]


def _firma(uid: int, codigo: str, huella: str) -> str:
    return hmac.new(
        _CLAVE_REC.encode(), f"{uid}:{codigo}:{huella}".encode(), hashlib.sha256
    ).hexdigest()


def crear_reto_recuperacion(uid: int, password_hash: str, codigo: str) -> str:
    huella = _huella(password_hash)
    exp = datetime.now(timezone.utc) + timedelta(minutes=MINUTOS_CODIGO)
    return jwt.encode(
        {
            "sub": str(uid),
            "tipo": "recuperacion",
            "h": huella,
            "f": _firma(uid, codigo, huella),
            "exp": exp,
        },
        _CLAVE_REC,
        algorithm="HS256",
    )


def leer_reto_recuperacion(reto: str) -> dict | None:
    try:
        datos = jwt.decode(reto, _CLAVE_REC, algorithms=["HS256"])
    except jwt.PyJWTError:
        return None
    return datos if datos.get("tipo") == "recuperacion" else None


def codigo_valido(datos: dict, uid: int, password_hash: str, codigo: str) -> bool:
    if not hmac.compare_digest(datos.get("h", ""), _huella(password_hash)):
        return False  # la contraseña ya cambió: el código ya se usó
    return hmac.compare_digest(datos.get("f", ""), _firma(uid, codigo, datos["h"]))
