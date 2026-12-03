"""Constancia de solicitud en PDF: se genera al registrar el trámite y se guarda en uploads/<código>/."""

import io
import os
from datetime import timedelta
from xml.sax.saxutils import escape

from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm, mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from ..config import PORTAL_URL, UPLOAD_DIR

GUINDA = colors.HexColor("#7b1e2b")
DORADO = colors.HexColor("#c9a227")
CREMA = colors.HexColor("#fbf7ef")
GRIS = colors.HexColor("#6b7280")
LINEA = colors.HexColor("#e5e0d6")
LIMA = timedelta(hours=-5)  # Perú no usa horario de verano

TITULO = ParagraphStyle(
    "titulo",
    fontName="Helvetica-Bold",
    fontSize=15,
    leading=19,
    textColor=GUINDA,
    alignment=TA_CENTER,
)
SECCION = ParagraphStyle(
    "seccion",
    fontName="Helvetica-Bold",
    fontSize=10.5,
    leading=14,
    textColor=GUINDA,
    spaceBefore=14,
    spaceAfter=6,
)
TEXTO = ParagraphStyle("texto", fontName="Helvetica", fontSize=10, leading=13.5)
ETIQUETA = ParagraphStyle(
    "etiqueta", parent=TEXTO, fontName="Helvetica-Bold", textColor=GRIS
)
NOTA = ParagraphStyle("nota", parent=TEXTO, fontSize=8.8, leading=12, textColor=GRIS)
CODIGO = ParagraphStyle(
    "codigo", fontName="Courier-Bold", fontSize=26, leading=32, textColor=GUINDA
)


def _fecha(dt) -> str:
    return (dt + LIMA).strftime("%d/%m/%Y %H:%M") if dt else "-"


def _nombre(txt: str) -> str:
    return (txt or "").replace("_", " ").title()


def _p(txt, estilo=TEXTO) -> Paragraph:
    return Paragraph(escape(str(txt)) if txt not in (None, "") else "-", estilo)


def _qr(texto: str, lado=3.3 * cm) -> Drawing:
    w = qr.QrCodeWidget(texto)
    x0, y0, x1, y1 = w.getBounds()
    d = Drawing(lado, lado, transform=[lado / (x1 - x0), 0, 0, lado / (y1 - y0), 0, 0])
    d.add(w)
    return d


def _tabla_datos(filas) -> Table:
    tabla = Table(
        [[_p(k, ETIQUETA), _p(v)] for k, v in filas], colWidths=[5 * cm, 12 * cm]
    )
    tabla.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LINEBELOW", (0, 0), (-1, -1), 0.5, LINEA),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ("LEFTPADDING", (0, 0), (-1, -1), 2),
            ]
        )
    )
    return tabla


def _marco(canvas, doc):
    ancho, alto = A4
    canvas.saveState()
    canvas.setFillColor(GUINDA)
    canvas.rect(0, alto - 3.2 * cm, ancho, 3.2 * cm, stroke=0, fill=1)
    canvas.setFillColor(DORADO)
    canvas.rect(0, alto - 3.2 * cm - 2 * mm, ancho, 2 * mm, stroke=0, fill=1)
    canvas.setFillColor(colors.white)
    canvas.setFont("Helvetica-Bold", 17)
    canvas.drawString(2 * cm, alto - 1.7 * cm, "Municipalidad Provincial de Yau")
    canvas.setFont("Helvetica", 10)
    canvas.drawString(2 * cm, alto - 2.4 * cm, "Portal de trámites en línea")
    canvas.setFillColor(GRIS)
    canvas.setFont("Helvetica", 8)
    canvas.drawString(
        2 * cm,
        1.4 * cm,
        "Documento generado automáticamente por el sistema. Conserve su código de seguimiento.",
    )
    canvas.drawRightString(ancho - 2 * cm, 1.4 * cm, f"Página {doc.page}")
    canvas.restoreState()


def generar(t) -> bytes:
    """Devuelve el PDF de la constancia. `t` es un Tramite con tipo, tipo.area y ciudadano cargables."""
    tipo, ciu = t.tipo, t.ciudadano
    requeridos = [
        d.strip() for d in (tipo.documentos_requeridos or "").split(",") if d.strip()
    ]

    codigo = Table(
        [
            [
                [
                    _p("Código de seguimiento", ETIQUETA),
                    Paragraph(escape(t.codigo), CODIGO),
                    Spacer(1, 4),
                    _p(f"Registrado el {_fecha(t.creado)}", NOTA),
                ],
                _qr(t.codigo),
            ]
        ],
        colWidths=[13.2 * cm, 3.8 * cm],
    )
    codigo.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), CREMA),
                ("BOX", (0, 0), (-1, -1), 1, DORADO),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("ALIGN", (1, 0), (1, 0), "CENTER"),
                ("LEFTPADDING", (0, 0), (-1, -1), 12),
                ("TOPPADDING", (0, 0), (-1, -1), 10),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
            ]
        )
    )

    historia = [
        Paragraph("CONSTANCIA DE SOLICITUD DE TRÁMITE", TITULO),
        Spacer(1, 12),
        codigo,
        Paragraph("DATOS DEL SOLICITANTE", SECCION),
        _tabla_datos(
            [
                ("Nombres y apellidos", ciu.nombres),
                ("DNI", ciu.dni),
                ("Celular", ciu.telefono),
                ("Correo", ciu.email),
            ]
        ),
        Paragraph("DATOS DEL TRÁMITE", SECCION),
        _tabla_datos(
            [
                ("Tipo de trámite", _nombre(tipo.nombre)),
                ("Área responsable", tipo.area.nombre if tipo.area else "-"),
                ("Asunto", t.asunto),
                ("Estado", "Registrado"),
                ("Plazo legal de atención", f"{tipo.plazo_dias} días"),
                ("Atención estimada", f"{round(t.dias_estimados or 0, 1):g} días"),
            ]
        ),
        Paragraph("DOCUMENTOS A PRESENTAR", SECCION),
    ]
    if requeridos:
        historia += [
            Paragraph("•&nbsp;&nbsp;" + escape(_nombre(d)), TEXTO) for d in requeridos
        ]
    else:
        historia.append(_p("Este trámite no requiere documentos."))
    historia += [
        Spacer(1, 16),
        Paragraph(
            f"<b>¿Cómo seguir su trámite?</b> Ingrese a {escape(PORTAL_URL)}/consulta y escriba su código de "
            "seguimiento, o inicie sesión y entre a «Mis trámites» para adjuntar los documentos pendientes "
            "y ver las notificaciones.",
            NOTA,
        ),
        Spacer(1, 4),
        Paragraph(
            "Esta constancia acredita la presentación de la solicitud; no implica la aprobación del trámite. "
            "Sus datos personales se tratan conforme a la Ley N.° 29733, Ley de Protección de Datos Personales.",
            NOTA,
        ),
    ]

    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=A4,
        leftMargin=2 * cm,
        rightMargin=2 * cm,
        topMargin=4.6 * cm,
        bottomMargin=2.2 * cm,
        title=f"Constancia de solicitud {t.codigo}",
        author="Municipalidad Provincial de Yau",
    )
    doc.build(historia, onFirstPage=_marco, onLaterPages=_marco)
    return buf.getvalue()


def ruta(codigo: str) -> str:
    return os.path.join(UPLOAD_DIR, codigo, f"constancia_{codigo}.pdf")


def guardar(t) -> str:
    destino = ruta(t.codigo)
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    with open(destino, "wb") as f:
        f.write(generar(t))
    return destino


def obtener(t) -> bytes:
    """Lee la constancia guardada; si no existe (trámites anteriores) la genera y la guarda."""
    destino = ruta(t.codigo)
    if not os.path.exists(destino):
        guardar(t)
    with open(destino, "rb") as f:
        return f.read()
