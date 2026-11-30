import re
from typing import Annotated
from pydantic import AfterValidator, BaseModel, EmailStr, Field


def _validar_celular(v: str) -> str:
    v = v.strip()
    if not re.fullmatch(r"9[0-9]{8}", v):
        raise ValueError("El celular debe tener 9 dígitos y empezar con 9")
    return v


Celular = Annotated[str, AfterValidator(_validar_celular)]


class RegistroIn(BaseModel):
    dni: str = Field(pattern=r"^\d{8}$")
    nombres: str = Field(min_length=3, max_length=120)
    email: EmailStr | None = None
    telefono: Celular
    password: str = Field(min_length=8, max_length=72)
    consentimiento: bool


class UsuarioOut(BaseModel):
    id: int
    dni: str
    nombres: str
    rol: str
    model_config = {"from_attributes": True}


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    usuario: UsuarioOut


class StaffIn(BaseModel):
    dni: str = Field(pattern=r"^\d{8}$")
    nombres: str = Field(min_length=3, max_length=120)
    email: EmailStr | None = None
    telefono: Celular
    password: str = Field(min_length=8, max_length=72)
    area_id: int


class RecuperarSolicitudIn(BaseModel):
    dni: str = Field(pattern=r"^\d{8}$")
    nombres: str = Field(min_length=3, max_length=120)
    telefono: Celular
    email: EmailStr


class RecuperarConfirmarIn(BaseModel):
    reto: str = Field(min_length=20, max_length=2000)
    codigo: str = Field(pattern=r"^\d{6}$")
    password_nueva: str = Field(min_length=8, max_length=72)
