# Diagramas del sistema

## 1. Arquitectura de contenedores (Docker)

```mermaid
flowchart LR
    U["Ciudadano / Personal"] -->|HTTP :8081| W["Frontend: React + Vite + Nginx (web)"]
    W -->|Proxy /api/*| A["Backend: FastAPI + scikit-learn + APScheduler (api :8000)"]
    A -->|SQLAlchemy| D[("PostgreSQL 16 (db :5432)")]
    A -->|Lee/Guarda .joblib| M["Modelos ML"]
    A -->|Guarda adjuntos| F["Uploads PDF/JPG/PNG"]
```

## 2. Flujo de atención de un trámite

```mermaid
flowchart TD
    R["Ciudadano registra trámite + asunto"] --> C["ML clasifica tipo sugerido y calcula prioridad híbrida (60% reglas + 40% ML)"]
    C --> E["Estado: REGISTRADO"]
    E --> REV["Personal revisa en cola priorizada: EN_REVISION"]
    REV -->|Faltan o hay errores| OBS["OBSERVADO (exige motivo + alerta)"]
    OBS -->|Ciudadano adjunta faltantes| REV
    REV -->|Requisitos completos| FIN["FINALIZADO (alerta + encuesta 1-5)"]
    REV -->|No procede| REC["RECHAZADO (exige motivo + alerta)"]
```

## 3. Modelo Entidad-Relación (Base de datos normalizada)

```mermaid
erDiagram
    areas ||--o{ usuarios : "pertenece"
    areas ||--o{ tipos_tramite : "atiende"
    usuarios ||--o{ consentimientos : "acepta"
    usuarios ||--o{ tramites : "solicita"
    usuarios ||--o{ tramites : "atiende"
    tipos_tramite ||--o{ tramites : "clasifica"
    tramites ||--o{ historial : "registra"
    tramites ||--o{ documentos : "adjunta"
    tramites ||--o| encuestas : "califica"
    tramites ||--o{ notificaciones : "genera"
    usuarios ||--o{ notificaciones : "recibe"
```
