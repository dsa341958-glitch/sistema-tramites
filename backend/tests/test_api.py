import os
import random
import shutil
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.config import UPLOAD_DIR
from app.database import SessionLocal
from app.models import Usuario, Tramite, Notificacion
from app.services.prioridad import ORDEN


def _h(token):
    return {"Authorization": f"Bearer {token}"}


def _login(client, dni, password):
    return client.post("/auth/login", data={"username": dni, "password": password})


def _crear(client, h, tipo, asunto, vulnerable=False):
    r = client.post(
        "/tramites",
        headers=h,
        json={"tipo": tipo, "asunto": asunto, "vulnerable": vulnerable},
    )
    assert r.status_code == 201, r.text
    return r.json()


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture(scope="module")
def admin(client):
    r = client.post(
        "/auth/login-admin",
        data={
            "username": "00000000",
            "password": os.getenv("ADMIN_PASSWORD", "Admin123!"),
        },
    )
    assert r.status_code == 200, "No se pudo entrar como administrador"
    return _h(r.json()["access_token"])


@pytest.fixture(scope="module")
def ciudadano(client):
    dni = "7" + "".join(random.choices("0123456789", k=7))
    r = client.post(
        "/auth/registro",
        json={
            "dni": dni,
            "nombres": "Prueba Automática",
            "telefono": "987654321",
            "email": "empleado@correo.com",
            "password": "Clave1234",
            "consentimiento": True,
        },
    )
    assert r.status_code == 201, r.text
    token = _login(client, dni, "Clave1234").json()["access_token"]
    yield {"dni": dni, "h": _h(token)}
    # Limpieza: borra lo creado por las pruebas
    db = SessionLocal()
    try:
        u = db.query(Usuario).filter_by(dni=dni).first()
        for t in db.query(Tramite).filter_by(ciudadano_id=u.id):
            shutil.rmtree(os.path.join(UPLOAD_DIR, t.codigo), ignore_errors=True)
        db.query(Tramite).filter_by(ciudadano_id=u.id).delete()
        db.delete(u)
        db.commit()
    finally:
        db.close()


@pytest.fixture(scope="module")
def licencia(client, ciudadano):
    return _crear(
        client, ciudadano["h"], "licencia_funcionamiento", "Licencia para bodega"
    )


@pytest.fixture(scope="module")
def salud(client, ciudadano):
    return _crear(client, ciudadano["h"], "salud_emergencia", "Atención urgente", True)


# ---------- Acceso y seguridad ----------
def test_salud_api(client):
    r = client.get("/salud")
    assert r.status_code == 200 and r.json()["base_de_datos"] == "ok"


def test_registro_exige_consentimiento(client):
    r = client.post(
        "/auth/registro",
        json={
            "dni": "71234567",
            "nombres": "Sin Consentimiento",
            "telefono": "987654321",
            "password": "Clave1234",
            "consentimiento": False,
        },
    )
    assert r.status_code == 400


def test_login_incorrecto(client):
    assert _login(client, "00000000", "clave-incorrecta").status_code == 401


def test_ruta_protegida_sin_token(client):
    assert client.get("/tramites").status_code == 401


def test_ciudadano_no_accede_a_admin(client, ciudadano):
    assert client.get("/admin/cola", headers=ciudadano["h"]).status_code == 403


# ---------- Priorización ----------
def test_salud_vulnerable_es_prioridad_alta(salud):
    assert salud["prioridad"] == "ALTA" and salud["semaforo"] == "ROJO"


def test_licencia_regular_es_prioridad_baja(licencia):
    assert licencia["prioridad"] == "BAJA"


def test_cola_ordenada_por_prioridad(client, admin, salud):
    cola = client.get("/admin/cola", headers=admin).json()
    ordenes = [ORDEN[t["prioridad"]] for t in cola]
    assert ordenes == sorted(ordenes)


# ---------- Reglas del flujo ----------
def test_observar_exige_motivo(client, admin, licencia):
    r = client.patch(
        f"/admin/tramites/{licencia['codigo']}/estado",
        headers=admin,
        json={"estado": "OBSERVADO", "comentario": ""},
    )
    assert r.status_code == 400


def test_no_se_finaliza_con_documentos_faltantes(client, admin, licencia):
    r = client.patch(
        f"/admin/tramites/{licencia['codigo']}/estado",
        headers=admin,
        json={"estado": "FINALIZADO", "comentario": ""},
    )
    assert r.status_code == 400


def test_rechaza_documento_no_solicitado(client, ciudadano, licencia):
    r = client.post(
        f"/tramites/{licencia['codigo']}/documentos",
        headers=ciudadano["h"],
        data={"tipo_documento": "foto_mascota"},
        files={"archivo": ("a.pdf", b"%PDF-1.4 prueba", "application/pdf")},
    )
    assert r.status_code == 400


def test_adjuntar_documento_baja_el_riesgo(client, ciudadano, licencia):
    r = client.post(
        f"/tramites/{licencia['codigo']}/documentos",
        headers=ciudadano["h"],
        data={"tipo_documento": "dni"},
        files={"archivo": ("dni.pdf", b"%PDF-1.4 prueba", "application/pdf")},
    )
    assert r.status_code == 201, r.text
    d = r.json()
    assert d["prob_error"] < licencia["prob_error"]
    assert "dni" not in d["documentos_faltantes"]


# ---------- Protección de datos y transparencia ----------
def test_consulta_publica_no_expone_datos_personales(client, ciudadano, salud):
    r = client.get(f"/publico/tramite/{salud['codigo']}")
    assert r.status_code == 200
    assert "ciudadano" not in r.json()
    assert ciudadano["dni"] not in r.text


def test_el_personal_ve_el_dni_completo_de_los_clientes(client, admin, ciudadano):
    dnis = [u["dni"] for u in client.get("/admin/usuarios", headers=admin).json()]
    assert ciudadano["dni"] in dnis


# ---------- Accesos separados ----------
def test_admin_no_entra_por_el_login_de_ciudadanos(client):
    r = _login(client, "00000000", os.getenv("ADMIN_PASSWORD", "Admin123!"))
    assert r.status_code == 403


def test_ciudadano_no_entra_por_el_login_del_personal(client, ciudadano):
    r = client.post(
        "/auth/login-admin",
        data={"username": ciudadano["dni"], "password": "Clave1234"},
    )
    assert r.status_code == 403


# ---------- Roles: empleado y administrador ----------
@pytest.fixture(scope="module")
def empleado(client, admin):
    dni = "6" + "".join(random.choices("0123456789", k=7))
    r = client.post(
        "/admin/empleados",
        headers=admin,
        json={
            "dni": dni,
            "nombres": "Empleado de Prueba",
            "telefono": "987654321",
            "password": "Clave1234",
            "area_id": 2,
        },
    )
    assert r.status_code == 201, r.text
    t = client.post(
        "/auth/login-admin", data={"username": dni, "password": "Clave1234"}
    )
    assert t.status_code == 200, t.text
    yield {"dni": dni, "h": _h(t.json()["access_token"])}
    db = SessionLocal()
    try:
        db.query(Usuario).filter_by(dni=dni).delete()
        db.commit()
    finally:
        db.close()


def _cliente_nuevo(client):
    dni = "5" + "".join(random.choices("0123456789", k=7))
    r = client.post(
        "/auth/registro",
        json={
            "dni": dni,
            "nombres": "Cliente Temporal",
            "telefono": "987654321",
            "password": "Clave1234",
            "consentimiento": True,
        },
    )
    assert r.status_code == 201, r.text
    return r.json()["id"]


def test_empleado_ingresa_por_el_acceso_del_personal(client, empleado):
    r = client.post(
        "/auth/login-admin", data={"username": empleado["dni"], "password": "Clave1234"}
    )
    assert r.status_code == 200 and r.json()["usuario"]["rol"] == "EMPLEADO"


def test_empleado_no_entra_por_el_login_de_ciudadanos(client, empleado):
    assert _login(client, empleado["dni"], "Clave1234").status_code == 403


def test_empleado_no_ve_al_personal(client, empleado):
    assert (
        client.get("/admin/usuarios?tipo=personal", headers=empleado["h"]).status_code
        == 403
    )


def test_empleado_ve_solo_clientes_con_correo_y_celular(client, empleado):
    r = client.get("/admin/usuarios?tipo=clientes", headers=empleado["h"])
    assert r.status_code == 200
    assert all(
        u["rol"] == "CIUDADANO" and "correo" in u and "celular" in u for u in r.json()
    )


def test_empleado_atiende_tramites_pero_no_ve_lo_del_administrador(client, empleado):
    assert client.get("/admin/cola", headers=empleado["h"]).status_code == 200
    assert client.get("/admin/dashboard", headers=empleado["h"]).status_code == 403
    assert client.get("/admin/auditoria", headers=empleado["h"]).status_code == 403
    assert client.get("/admin/areas", headers=empleado["h"]).status_code == 403
    assert client.post("/admin/reentrenar", headers=empleado["h"]).status_code == 403


def test_empleado_no_crea_empleados(client, empleado):
    r = client.post(
        "/admin/empleados",
        headers=empleado["h"],
        json={
            "dni": "61234567",
            "nombres": "Otro Empleado",
            "telefono": "987654321",
            "password": "Clave1234",
            "area_id": 2,
        },
    )
    assert r.status_code == 403


def test_empleado_no_gestiona_al_personal(client, empleado, admin):
    yo_admin = client.get("/auth/yo", headers=admin).json()["id"]
    assert (
        client.delete(f"/admin/usuarios/{yo_admin}", headers=empleado["h"]).status_code
        == 403
    )
    assert (
        client.patch(
            f"/admin/usuarios/{yo_admin}/activo?activo=false", headers=empleado["h"]
        ).status_code
        == 403
    )


def test_el_admin_no_puede_eliminarse_a_si_mismo(client, admin):
    yo = client.get("/auth/yo", headers=admin).json()["id"]
    assert client.delete(f"/admin/usuarios/{yo}", headers=admin).status_code == 400


def test_admin_ve_al_personal_y_a_los_clientes(client, admin):
    personal = client.get("/admin/usuarios?tipo=personal", headers=admin)
    assert personal.status_code == 200
    assert any(u["rol"] == "ADMIN" and u["es_yo"] for u in personal.json())
    assert client.get("/admin/usuarios?tipo=clientes", headers=admin).status_code == 200


# ---------- Los clientes no se eliminan ----------
def _borrar_usuario(uid):
    db = SessionLocal()
    try:
        db.query(Notificacion).filter_by(usuario_id=uid).delete()
        db.query(Usuario).filter_by(id=uid).delete()
        db.commit()
    finally:
        db.close()


def test_empleado_desactiva_pero_no_elimina_clientes(client, empleado):
    uid = _cliente_nuevo(client)
    try:
        r = client.patch(
            f"/admin/usuarios/{uid}/activo?activo=false", headers=empleado["h"]
        )
        assert r.status_code == 200 and r.json()["activo"] is False
        assert (
            client.delete(f"/admin/usuarios/{uid}", headers=empleado["h"]).status_code
            == 403
        )
    finally:
        _borrar_usuario(uid)


def test_el_admin_tampoco_elimina_clientes(client, admin, ciudadano):
    uid = client.get("/auth/yo", headers=ciudadano["h"]).json()["id"]
    assert client.delete(f"/admin/usuarios/{uid}", headers=admin).status_code == 400


def test_el_admin_elimina_personal_sin_actividad(client, admin):
    dni = "3" + "".join(random.choices("0123456789", k=7))
    r = client.post(
        "/admin/empleados",
        headers=admin,
        json={
            "dni": dni,
            "nombres": "Personal Temporal",
            "telefono": "987654321",
            "password": "Clave1234",
            "area_id": 2,
        },
    )
    assert r.status_code == 201, r.text
    assert (
        client.delete(f"/admin/usuarios/{r.json()['id']}", headers=admin).status_code
        == 200
    )


# ---------- Recuperación de cuenta ----------
@pytest.fixture
def modo_demo(monkeypatch):
    monkeypatch.setattr(
        "app.routers.auth.MODO_DEMO", True
    )  # la respuesta incluye el código


@pytest.fixture
def cliente_con_correo(client):
    dni = "4" + "".join(random.choices("0123456789", k=7))
    datos = {
        "dni": dni,
        "nombres": "María Quispe Ñahui",
        "telefono": "987654321",
        "email": "maria@correo.com",
        "password": "Clave1234",
        "consentimiento": True,
    }
    r = client.post("/auth/registro", json=datos)
    assert r.status_code == 201, r.text
    yield datos
    _borrar_usuario(r.json()["id"])


def _solicitar(client, d, **cambios):
    datos = {
        "dni": d["dni"],
        "nombres": d["nombres"],
        "telefono": d["telefono"],
        "email": d["email"],
        **cambios,
    }
    return client.post("/auth/recuperar/solicitar", json=datos)


def _confirmar(client, reto, codigo, nueva="NuevaClave99"):
    return client.post(
        "/auth/recuperar/confirmar",
        json={"reto": reto, "codigo": codigo, "password_nueva": nueva},
    )


def test_recuperar_cuenta_con_codigo(client, cliente_con_correo, modo_demo):
    d = cliente_con_correo
    r = _solicitar(client, d, nombres="maria quispe nahui", email="MARIA@correo.com")
    assert r.status_code == 200, r.text
    assert (
        _confirmar(client, r.json()["reto"], r.json()["codigo_demo"]).status_code == 200
    )
    assert _login(client, d["dni"], "NuevaClave99").status_code == 200
    assert _login(client, d["dni"], "Clave1234").status_code == 401


def test_el_codigo_sirve_una_sola_vez(client, cliente_con_correo, modo_demo):
    r = _solicitar(client, cliente_con_correo).json()
    assert _confirmar(client, r["reto"], r["codigo_demo"]).status_code == 200
    assert (
        _confirmar(client, r["reto"], r["codigo_demo"], "OtraClave99").status_code
        == 400
    )


def test_un_codigo_incorrecto_no_cambia_la_contrasena(
    client, cliente_con_correo, modo_demo
):
    d = cliente_con_correo
    r = _solicitar(client, d).json()
    malo = "000000" if r["codigo_demo"] != "000000" else "111111"
    assert _confirmar(client, r["reto"], malo).status_code == 400
    assert _login(client, d["dni"], "Clave1234").status_code == 200


def test_datos_incorrectos_no_entregan_codigo(client, cliente_con_correo):
    r = _solicitar(client, cliente_con_correo, telefono="911111111")
    assert r.status_code == 400 and "reto" not in r.json()


def test_no_se_revela_si_la_cuenta_existe(client, cliente_con_correo):
    d = cliente_con_correo
    inexistente = _solicitar(client, {**d, "dni": "10000001"})
    dato_malo = _solicitar(client, d, telefono="911111111")
    assert inexistente.status_code == dato_malo.status_code == 400
    assert inexistente.json() == dato_malo.json()


def test_el_personal_no_recupera_por_este_medio(client, empleado):
    r = client.post(
        "/auth/recuperar/solicitar",
        json={
            "dni": empleado["dni"],
            "nombres": "Empleado de Prueba",
            "telefono": "987654321",
            "email": "empleado@correo.com",
        },
    )
    assert r.status_code == 400


def test_se_bloquea_tras_varios_intentos_fallidos(client, cliente_con_correo):
    d = cliente_con_correo
    for _ in range(5):
        assert _solicitar(client, d, telefono="911111111").status_code == 400
    assert _solicitar(client, d).status_code == 429
