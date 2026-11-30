--
-- PostgreSQL database dump
--

\restrict KEgKhdwddz0HLg9EiceA40RNMg7mpHKfVxf0aAHLrsAWulujS8WRmuGD8ZkIEtV

-- Dumped from database version 16.16
-- Dumped by pg_dump version 16.16

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: areas; Type: TABLE; Schema: public; Owner: yau
--

CREATE TABLE public.areas (
    id integer NOT NULL,
    nombre character varying(80) NOT NULL
);


ALTER TABLE public.areas OWNER TO yau;

--
-- Name: areas_id_seq; Type: SEQUENCE; Schema: public; Owner: yau
--

CREATE SEQUENCE public.areas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.areas_id_seq OWNER TO yau;

--
-- Name: areas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: yau
--

ALTER SEQUENCE public.areas_id_seq OWNED BY public.areas.id;


--
-- Name: auditoria; Type: TABLE; Schema: public; Owner: yau
--

CREATE TABLE public.auditoria (
    id integer NOT NULL,
    usuario_id integer,
    accion character varying(60) NOT NULL,
    entidad character varying(60),
    detalle character varying(300) DEFAULT ''::character varying,
    ip character varying(45),
    fecha timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.auditoria OWNER TO yau;

--
-- Name: auditoria_id_seq; Type: SEQUENCE; Schema: public; Owner: yau
--

CREATE SEQUENCE public.auditoria_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.auditoria_id_seq OWNER TO yau;

--
-- Name: auditoria_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: yau
--

ALTER SEQUENCE public.auditoria_id_seq OWNED BY public.auditoria.id;


--
-- Name: consentimientos; Type: TABLE; Schema: public; Owner: yau
--

CREATE TABLE public.consentimientos (
    id integer NOT NULL,
    usuario_id integer NOT NULL,
    finalidad character varying(200) NOT NULL,
    version character varying(10) DEFAULT '1.0'::character varying NOT NULL,
    aceptado boolean NOT NULL,
    fecha timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.consentimientos OWNER TO yau;

--
-- Name: consentimientos_id_seq; Type: SEQUENCE; Schema: public; Owner: yau
--

CREATE SEQUENCE public.consentimientos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.consentimientos_id_seq OWNER TO yau;

--
-- Name: consentimientos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: yau
--

ALTER SEQUENCE public.consentimientos_id_seq OWNED BY public.consentimientos.id;


--
-- Name: documentos; Type: TABLE; Schema: public; Owner: yau
--

CREATE TABLE public.documentos (
    id integer NOT NULL,
    tramite_id integer NOT NULL,
    tipo_documento character varying(60) NOT NULL,
    nombre_original character varying(200) NOT NULL,
    ruta character varying(300) NOT NULL,
    fecha timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.documentos OWNER TO yau;

--
-- Name: documentos_id_seq; Type: SEQUENCE; Schema: public; Owner: yau
--

CREATE SEQUENCE public.documentos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.documentos_id_seq OWNER TO yau;

--
-- Name: documentos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: yau
--

ALTER SEQUENCE public.documentos_id_seq OWNED BY public.documentos.id;


--
-- Name: encuestas; Type: TABLE; Schema: public; Owner: yau
--

CREATE TABLE public.encuestas (
    id integer NOT NULL,
    tramite_id integer NOT NULL,
    calificacion integer NOT NULL,
    comentario character varying(300) DEFAULT ''::character varying,
    fecha timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT encuestas_calificacion_check CHECK (((calificacion >= 1) AND (calificacion <= 5)))
);


ALTER TABLE public.encuestas OWNER TO yau;

--
-- Name: encuestas_id_seq; Type: SEQUENCE; Schema: public; Owner: yau
--

CREATE SEQUENCE public.encuestas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.encuestas_id_seq OWNER TO yau;

--
-- Name: encuestas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: yau
--

ALTER SEQUENCE public.encuestas_id_seq OWNED BY public.encuestas.id;


--
-- Name: historial; Type: TABLE; Schema: public; Owner: yau
--

CREATE TABLE public.historial (
    id integer NOT NULL,
    tramite_id integer NOT NULL,
    estado character varying(12) NOT NULL,
    comentario character varying(300) DEFAULT ''::character varying,
    usuario_id integer,
    fecha timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.historial OWNER TO yau;

--
-- Name: historial_id_seq; Type: SEQUENCE; Schema: public; Owner: yau
--

CREATE SEQUENCE public.historial_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.historial_id_seq OWNER TO yau;

--
-- Name: historial_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: yau
--

ALTER SEQUENCE public.historial_id_seq OWNED BY public.historial.id;


--
-- Name: modelos_ml; Type: TABLE; Schema: public; Owner: yau
--

CREATE TABLE public.modelos_ml (
    id integer NOT NULL,
    nombre character varying(60) NOT NULL,
    version character varying(20) NOT NULL,
    metricas jsonb,
    ruta character varying(300),
    activo boolean DEFAULT true NOT NULL,
    entrenado timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.modelos_ml OWNER TO yau;

--
-- Name: modelos_ml_id_seq; Type: SEQUENCE; Schema: public; Owner: yau
--

CREATE SEQUENCE public.modelos_ml_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.modelos_ml_id_seq OWNER TO yau;

--
-- Name: modelos_ml_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: yau
--

ALTER SEQUENCE public.modelos_ml_id_seq OWNED BY public.modelos_ml.id;


--
-- Name: notificaciones; Type: TABLE; Schema: public; Owner: yau
--

CREATE TABLE public.notificaciones (
    id integer NOT NULL,
    tramite_id integer,
    usuario_id integer NOT NULL,
    canal character varying(10) NOT NULL,
    mensaje character varying(300) NOT NULL,
    estado_envio character varying(10) DEFAULT 'PENDIENTE'::character varying NOT NULL,
    intentos integer DEFAULT 0 NOT NULL,
    fecha timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT notificaciones_canal_check CHECK (((canal)::text = ANY ((ARRAY['EMAIL'::character varying, 'SMS'::character varying, 'WHATSAPP'::character varying])::text[]))),
    CONSTRAINT notificaciones_estado_envio_check CHECK (((estado_envio)::text = ANY ((ARRAY['PENDIENTE'::character varying, 'ENVIADO'::character varying, 'FALLIDO'::character varying])::text[])))
);


ALTER TABLE public.notificaciones OWNER TO yau;

--
-- Name: notificaciones_id_seq; Type: SEQUENCE; Schema: public; Owner: yau
--

CREATE SEQUENCE public.notificaciones_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.notificaciones_id_seq OWNER TO yau;

--
-- Name: notificaciones_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: yau
--

ALTER SEQUENCE public.notificaciones_id_seq OWNED BY public.notificaciones.id;


--
-- Name: tipos_tramite; Type: TABLE; Schema: public; Owner: yau
--

CREATE TABLE public.tipos_tramite (
    id integer NOT NULL,
    nombre character varying(80) NOT NULL,
    area_id integer NOT NULL,
    plazo_dias integer NOT NULL,
    documentos_requeridos text DEFAULT ''::text NOT NULL
);


ALTER TABLE public.tipos_tramite OWNER TO yau;

--
-- Name: tipos_tramite_id_seq; Type: SEQUENCE; Schema: public; Owner: yau
--

CREATE SEQUENCE public.tipos_tramite_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tipos_tramite_id_seq OWNER TO yau;

--
-- Name: tipos_tramite_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: yau
--

ALTER SEQUENCE public.tipos_tramite_id_seq OWNED BY public.tipos_tramite.id;


--
-- Name: tramites; Type: TABLE; Schema: public; Owner: yau
--

CREATE TABLE public.tramites (
    id integer NOT NULL,
    codigo character varying(12) NOT NULL,
    tipo_id integer NOT NULL,
    ciudadano_id integer NOT NULL,
    responsable_id integer,
    asunto character varying(200),
    estado character varying(12) DEFAULT 'REGISTRADO'::character varying NOT NULL,
    prioridad character varying(5) DEFAULT 'MEDIA'::character varying NOT NULL,
    puntaje real,
    motivo_prioridad character varying(200),
    prob_error real,
    dias_estimados real,
    vulnerable boolean DEFAULT false NOT NULL,
    anomalia boolean DEFAULT false NOT NULL,
    creado timestamp without time zone DEFAULT now() NOT NULL,
    actualizado timestamp without time zone DEFAULT now() NOT NULL,
    finalizado timestamp without time zone,
    CONSTRAINT tramites_estado_check CHECK (((estado)::text = ANY ((ARRAY['REGISTRADO'::character varying, 'EN_REVISION'::character varying, 'OBSERVADO'::character varying, 'FINALIZADO'::character varying, 'RECHAZADO'::character varying])::text[]))),
    CONSTRAINT tramites_prioridad_check CHECK (((prioridad)::text = ANY ((ARRAY['ALTA'::character varying, 'MEDIA'::character varying, 'BAJA'::character varying])::text[])))
);


ALTER TABLE public.tramites OWNER TO yau;

--
-- Name: tramites_id_seq; Type: SEQUENCE; Schema: public; Owner: yau
--

CREATE SEQUENCE public.tramites_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tramites_id_seq OWNER TO yau;

--
-- Name: tramites_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: yau
--

ALTER SEQUENCE public.tramites_id_seq OWNED BY public.tramites.id;


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: yau
--

CREATE TABLE public.usuarios (
    id integer NOT NULL,
    dni character varying(12) NOT NULL,
    nombres character varying(120) NOT NULL,
    email character varying(120),
    telefono character varying(20),
    password_hash character varying(100) NOT NULL,
    rol character varying(12) NOT NULL,
    area_id integer,
    activo boolean DEFAULT true NOT NULL,
    creado timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT usuarios_rol_check CHECK (((rol)::text = ANY ((ARRAY['ADMIN'::character varying, 'EMPLEADO'::character varying, 'CIUDADANO'::character varying])::text[])))
);


ALTER TABLE public.usuarios OWNER TO yau;

--
-- Name: usuarios_id_seq; Type: SEQUENCE; Schema: public; Owner: yau
--

CREATE SEQUENCE public.usuarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.usuarios_id_seq OWNER TO yau;

--
-- Name: usuarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: yau
--

ALTER SEQUENCE public.usuarios_id_seq OWNED BY public.usuarios.id;


--
-- Name: areas id; Type: DEFAULT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.areas ALTER COLUMN id SET DEFAULT nextval('public.areas_id_seq'::regclass);


--
-- Name: auditoria id; Type: DEFAULT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.auditoria ALTER COLUMN id SET DEFAULT nextval('public.auditoria_id_seq'::regclass);


--
-- Name: consentimientos id; Type: DEFAULT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.consentimientos ALTER COLUMN id SET DEFAULT nextval('public.consentimientos_id_seq'::regclass);


--
-- Name: documentos id; Type: DEFAULT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.documentos ALTER COLUMN id SET DEFAULT nextval('public.documentos_id_seq'::regclass);


--
-- Name: encuestas id; Type: DEFAULT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.encuestas ALTER COLUMN id SET DEFAULT nextval('public.encuestas_id_seq'::regclass);


--
-- Name: historial id; Type: DEFAULT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.historial ALTER COLUMN id SET DEFAULT nextval('public.historial_id_seq'::regclass);


--
-- Name: modelos_ml id; Type: DEFAULT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.modelos_ml ALTER COLUMN id SET DEFAULT nextval('public.modelos_ml_id_seq'::regclass);


--
-- Name: notificaciones id; Type: DEFAULT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.notificaciones ALTER COLUMN id SET DEFAULT nextval('public.notificaciones_id_seq'::regclass);


--
-- Name: tipos_tramite id; Type: DEFAULT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.tipos_tramite ALTER COLUMN id SET DEFAULT nextval('public.tipos_tramite_id_seq'::regclass);


--
-- Name: tramites id; Type: DEFAULT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.tramites ALTER COLUMN id SET DEFAULT nextval('public.tramites_id_seq'::regclass);


--
-- Name: usuarios id; Type: DEFAULT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id SET DEFAULT nextval('public.usuarios_id_seq'::regclass);


--
-- Data for Name: areas; Type: TABLE DATA; Schema: public; Owner: yau
--

COPY public.areas (id, nombre) FROM stdin;
1	Mesa de Partes
2	Licencias
3	Registro Civil
4	Desarrollo Urbano
5	Salud
\.


--
-- Data for Name: auditoria; Type: TABLE DATA; Schema: public; Owner: yau
--

COPY public.auditoria (id, usuario_id, accion, entidad, detalle, ip, fecha) FROM stdin;
1	1	LOGIN_FALLIDO	usuarios	DNI 00****00	testclient	2026-11-27 15:05:20.289368
2	2	REGISTRO	usuarios	DNI 76****44	testclient	2026-11-27 15:05:20.527723
3	2	LOGIN	usuarios		testclient	2026-11-27 15:05:20.763279
4	2	CREAR_TRAMITE	tramites	B972BFB4	testclient	2026-11-27 15:05:20.821426
5	2	CREAR_TRAMITE	tramites	1F1D73A8	testclient	2026-11-27 15:05:20.852329
6	1	LOGIN	usuarios		testclient	2026-11-27 15:05:20.873152
7	2	ADJUNTAR_DOCUMENTO	documentos	1F1D73A8:dni	testclient	2026-11-27 15:05:20.930281
8	1	LOGIN_FALLIDO	usuarios	DNI 00****00 (LOGIN)	testclient	2026-11-29 01:36:54.52209
9	3	REGISTRO	usuarios	DNI 76****40	testclient	2026-11-29 01:36:54.765433
10	3	LOGIN	usuarios		testclient	2026-11-29 01:36:54.991419
11	3	CREAR_TRAMITE	tramites	B92F672D	testclient	2026-11-29 01:36:55.060316
12	3	CREAR_TRAMITE	tramites	79157C97	testclient	2026-11-29 01:36:55.094654
13	1	LOGIN_ADMIN	usuarios		testclient	2026-11-29 01:36:55.113924
14	3	ADJUNTAR_DOCUMENTO	documentos	79157C97:dni	testclient	2026-11-29 01:36:55.177428
15	1	LOGIN_RECHAZADO	usuarios	ADMIN intentó LOGIN	testclient	2026-11-29 01:36:55.217048
16	3	LOGIN_RECHAZADO	usuarios	CIUDADANO intentó LOGIN_ADMIN	testclient	2026-11-29 01:36:55.457279
17	1	LOGIN_FALLIDO	usuarios	DNI 00****00 (LOGIN)	testclient	2026-11-29 01:38:43.083033
18	4	REGISTRO	usuarios	DNI 72****07	testclient	2026-11-29 01:38:43.320506
19	4	LOGIN	usuarios		testclient	2026-11-29 01:38:43.550119
20	4	CREAR_TRAMITE	tramites	7014E50B	testclient	2026-11-29 01:38:43.623385
21	4	CREAR_TRAMITE	tramites	E9EEBE89	testclient	2026-11-29 01:38:43.661779
22	1	LOGIN_ADMIN	usuarios		testclient	2026-11-29 01:38:43.683186
23	4	ADJUNTAR_DOCUMENTO	documentos	E9EEBE89:dni	testclient	2026-11-29 01:38:43.745201
24	1	LOGIN_RECHAZADO	usuarios	ADMIN intentó LOGIN	testclient	2026-11-29 01:38:43.783764
25	4	LOGIN_RECHAZADO	usuarios	CIUDADANO intentó LOGIN_ADMIN	testclient	2026-11-29 01:38:44.012676
26	1	LOGIN_FALLIDO	usuarios	DNI 00****00 (LOGIN)	testclient	2026-11-29 01:53:13.225373
27	5	REGISTRO	usuarios	DNI 76****73	testclient	2026-11-29 01:53:13.468434
28	5	LOGIN	usuarios		testclient	2026-11-29 01:53:13.697238
29	5	CREAR_TRAMITE	tramites	9BE9ABEE	testclient	2026-11-29 01:53:13.765124
30	5	CREAR_TRAMITE	tramites	7060CD51	testclient	2026-11-29 01:53:13.797955
31	1	LOGIN_ADMIN	usuarios		testclient	2026-11-29 01:53:13.817028
32	5	ADJUNTAR_DOCUMENTO	documentos	7060CD51:dni	testclient	2026-11-29 01:53:13.885363
33	1	LOGIN_RECHAZADO	usuarios	ADMIN intentó LOGIN	testclient	2026-11-29 01:53:13.930936
34	5	LOGIN_RECHAZADO	usuarios	CIUDADANO intentó LOGIN_ADMIN	testclient	2026-11-29 01:53:14.158998
35	1	LOGIN_ADMIN	usuarios		172.18.0.4	2026-11-29 01:57:57.37512
36	1	LOGIN_ADMIN	usuarios		172.18.0.4	2026-11-29 01:59:36.023021
37	1	LOGIN_ADMIN	usuarios		172.18.0.4	2026-11-29 02:05:56.614835
38	1	LOGIN_ADMIN	usuarios		172.18.0.4	2026-11-29 02:08:15.894039
39	6	REGISTRO	usuarios	DNI 60****03	172.18.0.4	2026-11-29 02:10:05.665576
40	1	LOGIN_ADMIN	usuarios		172.18.0.4	2026-11-29 02:10:19.662436
41	1	ACTIVAR_USUARIO	usuarios	60****03 -> False	172.18.0.4	2026-11-29 02:10:24.782566
42	1	ACTIVAR_USUARIO	usuarios	60****03 -> True	172.18.0.4	2026-11-29 02:10:26.714874
43	1	ACTIVAR_USUARIO	usuarios	60****03 -> False	172.18.0.4	2026-11-29 02:10:27.402854
44	1	ACTIVAR_USUARIO	usuarios	60****03 -> True	172.18.0.4	2026-11-29 02:10:27.882475
45	1	LOGIN_ADMIN	usuarios		172.18.0.4	2026-11-29 02:40:36.239576
46	1	LOGIN_ADMIN	usuarios		172.18.0.4	2026-11-29 02:47:05.374907
47	1	ACTIVAR_USUARIO	usuarios	60****03 -> False	172.18.0.4	2026-11-29 02:47:50.307218
48	1	ACTIVAR_USUARIO	usuarios	60****03 -> True	172.18.0.4	2026-11-29 02:47:52.395522
49	1	ACTIVAR_USUARIO	usuarios	60****03 -> False	172.18.0.4	2026-11-29 02:47:53.03468
50	7	REGISTRO	usuarios	DNI 55****55	172.18.0.4	2026-11-29 03:04:34.886085
51	7	LOGIN	usuarios		172.18.0.4	2026-11-29 03:04:46.227179
52	7	LOGIN	usuarios		172.18.0.4	2026-11-29 03:05:15.064074
53	1	LOGIN_FALLIDO	usuarios	DNI 00****00 (LOGIN)	testclient	2026-11-29 08:24:51.287858
54	8	REGISTRO	usuarios	DNI 79****69	testclient	2026-11-29 08:24:51.52738
55	8	LOGIN	usuarios		testclient	2026-11-29 08:24:51.76338
56	8	CREAR_TRAMITE	tramites	150BD22F	testclient	2026-11-29 08:24:51.833678
57	8	CREAR_TRAMITE	tramites	E326846E	testclient	2026-11-29 08:24:51.866038
58	1	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 08:24:51.888355
59	8	ADJUNTAR_DOCUMENTO	documentos	E326846E:dni	testclient	2026-11-29 08:24:51.949221
60	1	LOGIN_RECHAZADO	usuarios	ADMIN intentó LOGIN	testclient	2026-11-29 08:24:51.990059
61	8	LOGIN_RECHAZADO	usuarios	CIUDADANO intentó LOGIN_PERSONAL	testclient	2026-11-29 08:24:52.217967
62	1	LOGIN_FALLIDO	usuarios	DNI 00****00 (LOGIN)	testclient	2026-11-29 08:28:51.559175
63	10	REGISTRO	usuarios	DNI 70****24	testclient	2026-11-29 08:28:51.8034
64	10	LOGIN	usuarios		testclient	2026-11-29 08:28:52.033745
65	10	CREAR_TRAMITE	tramites	009B2F86	testclient	2026-11-29 08:28:52.106977
66	10	CREAR_TRAMITE	tramites	96A93093	testclient	2026-11-29 08:28:52.13939
67	1	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 08:28:52.157925
68	10	ADJUNTAR_DOCUMENTO	documentos	96A93093:dni	testclient	2026-11-29 08:28:52.219906
69	1	LOGIN_RECHAZADO	usuarios	ADMIN intentó LOGIN	testclient	2026-11-29 08:28:52.262739
70	10	LOGIN_RECHAZADO	usuarios	CIUDADANO intentó LOGIN_PERSONAL	testclient	2026-11-29 08:28:52.500032
71	1	CREAR_EMPLEADO	usuarios	62****00	testclient	2026-11-29 08:28:52.740901
72	11	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 08:28:52.972549
73	11	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 08:28:53.198108
74	11	LOGIN_RECHAZADO	usuarios	EMPLEADO intentó LOGIN	testclient	2026-11-29 08:28:53.431014
75	12	REGISTRO	usuarios	DNI 59****16	testclient	2026-11-29 08:28:53.780786
76	11	ACTIVAR_USUARIO	usuarios	59****16 -> False	testclient	2026-11-29 08:28:53.788944
77	11	ELIMINAR_USUARIO	usuarios	59****16 (CIUDADANO)	testclient	2026-11-29 08:28:53.802705
78	1	LOGIN_FALLIDO	usuarios	DNI 00****00 (LOGIN)	testclient	2026-11-29 08:36:40.42852
79	13	REGISTRO	usuarios	DNI 70****56	testclient	2026-11-29 08:36:40.662853
80	13	LOGIN	usuarios		testclient	2026-11-29 08:36:40.905764
81	13	CREAR_TRAMITE	tramites	14D7CF47	testclient	2026-11-29 08:36:40.975583
82	13	CREAR_TRAMITE	tramites	561313A0	testclient	2026-11-29 08:36:41.008851
83	1	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 08:36:41.028731
84	13	ADJUNTAR_DOCUMENTO	documentos	561313A0:dni	testclient	2026-11-29 08:36:41.092464
85	1	LOGIN_RECHAZADO	usuarios	ADMIN intentó LOGIN	testclient	2026-11-29 08:36:41.133236
86	13	LOGIN_RECHAZADO	usuarios	CIUDADANO intentó LOGIN_PERSONAL	testclient	2026-11-29 08:36:41.363384
87	1	CREAR_EMPLEADO	usuarios	69****32	testclient	2026-11-29 08:36:41.599812
88	14	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 08:36:41.825154
89	14	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 08:36:42.065979
90	14	LOGIN_RECHAZADO	usuarios	EMPLEADO intentó LOGIN	testclient	2026-11-29 08:36:42.311711
91	15	REGISTRO	usuarios	DNI 50****40	testclient	2026-11-29 08:36:42.664018
92	14	ACTIVAR_USUARIO	usuarios	50****40 -> False	testclient	2026-11-29 08:36:42.672623
93	14	ELIMINAR_USUARIO	usuarios	50****40 (CIUDADANO)	testclient	2026-11-29 08:36:42.693554
94	1	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 08:37:40.135704
95	1	ACTIVAR_USUARIO	usuarios	55****55 -> False	172.18.0.4	2026-11-29 08:37:46.40949
96	1	CREAR_EMPLEADO	usuarios	67****41	172.18.0.4	2026-11-29 08:39:00.879182
97	16	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 08:39:25.358756
98	17	REGISTRO	usuarios	DNI 45****54	172.18.0.4	2026-11-29 08:40:54.88006
99	17	LOGIN	usuarios		172.18.0.4	2026-11-29 08:41:03.733667
100	17	LOGIN	usuarios		172.18.0.4	2026-11-29 08:41:39.856124
101	17	LOGIN	usuarios		172.18.0.4	2026-11-29 08:42:10.754159
102	17	LOGIN_FALLIDO	usuarios	DNI 45****54 (LOGIN)	172.18.0.4	2026-11-29 08:51:11.724684
103	17	LOGIN_FALLIDO	usuarios	DNI 45****54 (LOGIN)	172.18.0.4	2026-11-29 08:51:20.758571
104	17	LOGIN_FALLIDO	usuarios	DNI 45****54 (LOGIN)	172.18.0.4	2026-11-29 08:51:23.796722
105	17	LOGIN	usuarios		172.18.0.4	2026-11-29 08:51:30.707942
106	16	LOGIN_FALLIDO	usuarios	DNI 67****41 (LOGIN_PERSONAL)	172.18.0.4	2026-11-29 08:56:24.595482
107	16	LOGIN_FALLIDO	usuarios	DNI 67****41 (LOGIN_PERSONAL)	172.18.0.4	2026-11-29 08:56:27.226263
108	16	LOGIN_FALLIDO	usuarios	DNI 67****41 (LOGIN_PERSONAL)	172.18.0.4	2026-11-29 08:56:33.150429
109	1	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 08:56:52.240641
110	1	ELIMINAR_USUARIO	usuarios	67****41 (EMPLEADO)	172.18.0.4	2026-11-29 08:56:59.115999
111	1	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 09:16:34.074262
112	1	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 09:16:55.390595
113	1	ACTIVAR_USUARIO	usuarios	45****54 -> False	172.18.0.4	2026-11-29 09:17:15.044028
114	1	ELIMINAR_USUARIO	usuarios	45****54 (CIUDADANO)	172.18.0.4	2026-11-29 09:17:16.892125
115	1	ELIMINAR_USUARIO	usuarios	60****03 (CIUDADANO)	172.18.0.4	2026-11-29 09:17:21.562228
116	1	ELIMINAR_USUARIO	usuarios	55****55 (CIUDADANO)	172.18.0.4	2026-11-29 09:17:23.562316
117	1	LOGIN_RECHAZADO	usuarios	ADMIN intentó LOGIN	172.18.0.4	2026-11-29 09:18:36.454358
118	1	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 15:40:07.680438
119	1	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 15:40:53.831183
120	1	CREAR_EMPLEADO	usuarios	56****43	172.18.0.4	2026-11-29 15:41:55.126888
121	18	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 15:42:14.6616
122	19	REGISTRO	usuarios	DNI 65****95	172.18.0.4	2026-11-29 15:43:53.20675
123	19	LOGIN	usuarios		172.18.0.4	2026-11-29 15:43:53.426593
124	19	LOGIN	usuarios		172.18.0.4	2026-11-29 15:44:09.764824
125	18	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 15:44:43.538803
126	1	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 15:45:25.542446
127	1	REENTRENAR_ML	modelos_ml	20261129154553	172.18.0.4	2026-11-29 15:45:53.660868
128	1	REENTRENAR_ML	modelos_ml	20261129154608	172.18.0.4	2026-11-29 15:46:08.173476
129	1	LOGIN_DOCS	usuarios		172.18.0.1	2026-11-29 15:50:10.590624
130	1	REENTRENAR_ML	modelos_ml	20261129155057	172.18.0.1	2026-11-29 15:50:57.303876
131	1	REENTRENAR_ML	modelos_ml	20261129155303	172.18.0.1	2026-11-29 15:53:03.836409
132	18	LOGIN_RECHAZADO	usuarios	EMPLEADO intentó LOGIN	172.18.0.4	2026-11-29 18:50:56.506778
133	19	LOGIN	usuarios		172.18.0.4	2026-11-29 18:51:07.891688
134	19	CREAR_TRAMITE	tramites	FA3A8EC9	172.18.0.4	2026-11-29 18:52:06.037321
135	18	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 18:53:34.63407
136	18	ACTIVAR_USUARIO	usuarios	65****95 -> False	172.18.0.4	2026-11-29 18:54:27.545156
137	1	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 18:54:56.541135
138	1	REEVALUAR	tramites	1 trámites	172.18.0.4	2026-11-29 18:55:04.149358
139	1	REEVALUAR	tramites	1 trámites	172.18.0.4	2026-11-29 18:55:11.456684
140	1	ACTIVAR_USUARIO	usuarios	56****43 -> False	172.18.0.4	2026-11-29 18:56:09.003267
141	18	LOGIN_FALLIDO	usuarios	DNI 56****43 (LOGIN)	172.18.0.4	2026-11-29 18:57:06.090874
142	18	LOGIN_FALLIDO	usuarios	DNI 56****43 (LOGIN)	172.18.0.4	2026-11-29 18:57:13.477125
143	18	LOGIN_FALLIDO	usuarios	DNI 56****43 (LOGIN)	172.18.0.4	2026-11-29 18:57:14.043901
144	18	LOGIN_FALLIDO	usuarios	DNI 56****43 (LOGIN)	172.18.0.4	2026-11-29 18:57:20.859393
145	18	LOGIN_FALLIDO	usuarios	DNI 56****43 (LOGIN)	172.18.0.4	2026-11-29 18:57:21.571814
146	18	LOGIN_FALLIDO	usuarios	DNI 56****43 (LOGIN)	172.18.0.4	2026-11-29 18:57:22.043758
147	18	LOGIN_FALLIDO	usuarios	DNI 56****43 (LOGIN)	172.18.0.4	2026-11-29 18:57:22.227661
148	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:57:35.683847
149	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:57:36.276153
150	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:57:36.451472
151	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:57:36.627656
152	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:57:36.796047
153	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:57:43.885704
154	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:57:44.339612
155	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:57:44.523243
156	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:57:44.843282
157	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:57:45.035678
158	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:57:45.251956
159	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:57:57.036788
160	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:57:57.468276
161	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:57:57.635865
162	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:57:57.810362
163	1	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 18:58:34.975189
164	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:59:13.906905
165	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:59:17.27781
166	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:59:17.773415
167	19	LOGIN_FALLIDO	usuarios	DNI 65****95 (LOGIN)	172.18.0.4	2026-11-29 18:59:19.419699
168	1	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 19:00:11.192343
169	1	ACTIVAR_USUARIO	usuarios	65****95 -> True	172.18.0.4	2026-11-29 19:00:28.20455
170	19	LOGIN_RECHAZADO	usuarios	CIUDADANO intentó LOGIN_PERSONAL	172.18.0.4	2026-11-29 19:01:09.541899
171	18	LOGIN_FALLIDO	usuarios	DNI 56****43 (LOGIN_PERSONAL)	172.18.0.4	2026-11-29 19:01:28.57399
172	18	LOGIN_FALLIDO	usuarios	DNI 56****43 (LOGIN_PERSONAL)	172.18.0.4	2026-11-29 19:01:29.101787
173	18	LOGIN_FALLIDO	usuarios	DNI 56****43 (LOGIN_PERSONAL)	172.18.0.4	2026-11-29 19:01:29.50147
175	1	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 19:01:44.335183
176	1	ELIMINAR_USUARIO	usuarios	56****43 (EMPLEADO)	172.18.0.4	2026-11-29 19:01:48.915763
180	20	ACTIVAR_USUARIO	usuarios	65****95 -> True	172.18.0.4	2026-11-29 19:04:08.434923
182	20	ACTIVAR_USUARIO	usuarios	65****95 -> True	172.18.0.4	2026-11-29 19:04:08.931005
184	20	ACTIVAR_USUARIO	usuarios	65****95 -> True	172.18.0.4	2026-11-29 19:04:09.501494
174	18	LOGIN_FALLIDO	usuarios	DNI 56****43 (LOGIN_PERSONAL)	172.18.0.4	2026-11-29 19:01:29.677178
177	1	CREAR_EMPLEADO	usuarios	65****34	172.18.0.4	2026-11-29 19:02:40.329374
178	20	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-29 19:03:01.028616
179	20	ACTIVAR_USUARIO	usuarios	65****95 -> False	172.18.0.4	2026-11-29 19:04:08.027162
181	20	ACTIVAR_USUARIO	usuarios	65****95 -> False	172.18.0.4	2026-11-29 19:04:08.754722
183	20	ACTIVAR_USUARIO	usuarios	65****95 -> False	172.18.0.4	2026-11-29 19:04:09.098916
185	20	ACTIVAR_USUARIO	usuarios	65****95 -> False	172.18.0.4	2026-11-29 19:04:09.867367
186	1	LOGIN_FALLIDO	usuarios	DNI 00****00 (LOGIN)	testclient	2026-11-29 20:40:51.197469
187	21	REGISTRO	usuarios	DNI 70****30	testclient	2026-11-29 20:40:51.425262
188	21	LOGIN	usuarios		testclient	2026-11-29 20:40:51.648578
189	21	CREAR_TRAMITE	tramites	7C304E48	testclient	2026-11-29 20:40:51.716332
190	21	CREAR_TRAMITE	tramites	E5ECC03C	testclient	2026-11-29 20:40:51.751802
191	1	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 20:40:51.771466
192	21	ADJUNTAR_DOCUMENTO	documentos	E5ECC03C:dni	testclient	2026-11-29 20:40:51.835326
193	1	LOGIN_RECHAZADO	usuarios	ADMIN intentó LOGIN	testclient	2026-11-29 20:40:51.879018
194	21	LOGIN_RECHAZADO	usuarios	CIUDADANO intentó LOGIN_PERSONAL	testclient	2026-11-29 20:40:52.106441
195	1	CREAR_EMPLEADO	usuarios	66****10	testclient	2026-11-29 20:40:52.330909
196	22	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 20:40:52.55145
197	22	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 20:40:52.768298
198	22	LOGIN_RECHAZADO	usuarios	EMPLEADO intentó LOGIN	testclient	2026-11-29 20:40:53.006028
199	23	REGISTRO	usuarios	DNI 51****76	testclient	2026-11-29 20:40:53.331464
200	22	ACTIVAR_USUARIO	usuarios	51****76 -> False	testclient	2026-11-29 20:40:53.341945
201	1	LOGIN_FALLIDO	usuarios	DNI 00****00 (LOGIN)	testclient	2026-11-29 20:42:16.82176
202	24	REGISTRO	usuarios	DNI 78****80	testclient	2026-11-29 20:42:17.0578
203	24	LOGIN	usuarios		testclient	2026-11-29 20:42:17.281584
204	24	CREAR_TRAMITE	tramites	3257F7D5	testclient	2026-11-29 20:42:17.344891
205	24	CREAR_TRAMITE	tramites	32D474DC	testclient	2026-11-29 20:42:17.37656
206	1	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 20:42:17.395608
207	24	ADJUNTAR_DOCUMENTO	documentos	32D474DC:dni	testclient	2026-11-29 20:42:17.453764
208	1	LOGIN_RECHAZADO	usuarios	ADMIN intentó LOGIN	testclient	2026-11-29 20:42:17.495502
209	24	LOGIN_RECHAZADO	usuarios	CIUDADANO intentó LOGIN_PERSONAL	testclient	2026-11-29 20:42:17.722344
210	1	CREAR_EMPLEADO	usuarios	69****76	testclient	2026-11-29 20:42:17.948777
211	25	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 20:42:18.174891
212	25	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 20:42:18.388699
213	25	LOGIN_RECHAZADO	usuarios	EMPLEADO intentó LOGIN	testclient	2026-11-29 20:42:18.619138
214	26	REGISTRO	usuarios	DNI 54****17	testclient	2026-11-29 20:42:18.939055
215	25	ACTIVAR_USUARIO	usuarios	54****17 -> False	testclient	2026-11-29 20:42:18.947461
216	1	LOGIN_FALLIDO	usuarios	DNI 00****00 (LOGIN)	testclient	2026-11-29 20:44:19.244992
217	27	REGISTRO	usuarios	DNI 73****37	testclient	2026-11-29 20:44:19.487338
218	27	LOGIN	usuarios		testclient	2026-11-29 20:44:19.705486
219	27	CREAR_TRAMITE	tramites	57129A5A	testclient	2026-11-29 20:44:19.771102
220	27	CREAR_TRAMITE	tramites	DCC2BA60	testclient	2026-11-29 20:44:19.80278
221	1	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 20:44:19.821351
222	27	ADJUNTAR_DOCUMENTO	documentos	DCC2BA60:dni	testclient	2026-11-29 20:44:19.882211
223	1	LOGIN_RECHAZADO	usuarios	ADMIN intentó LOGIN	testclient	2026-11-29 20:44:19.924458
224	27	LOGIN_RECHAZADO	usuarios	CIUDADANO intentó LOGIN_PERSONAL	testclient	2026-11-29 20:44:20.147115
225	1	CREAR_EMPLEADO	usuarios	63****39	testclient	2026-11-29 20:44:20.372332
226	28	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 20:44:20.599447
227	28	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 20:44:20.819218
228	28	LOGIN_RECHAZADO	usuarios	EMPLEADO intentó LOGIN	testclient	2026-11-29 20:44:21.052911
229	29	REGISTRO	usuarios	DNI 57****96	testclient	2026-11-29 20:44:21.370721
230	28	ACTIVAR_USUARIO	usuarios	57****96 -> False	testclient	2026-11-29 20:44:21.379551
231	1	LOGIN_FALLIDO	usuarios	DNI 00****00 (LOGIN)	testclient	2026-11-29 20:46:45.628843
232	30	REGISTRO	usuarios	DNI 74****39	testclient	2026-11-29 20:46:45.849645
233	30	LOGIN	usuarios		testclient	2026-11-29 20:46:46.078474
234	30	CREAR_TRAMITE	tramites	39F87421	testclient	2026-11-29 20:46:46.136538
235	30	CREAR_TRAMITE	tramites	238DE8B5	testclient	2026-11-29 20:46:46.166203
236	1	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 20:46:46.184139
237	30	ADJUNTAR_DOCUMENTO	documentos	238DE8B5:dni	testclient	2026-11-29 20:46:46.244685
238	1	LOGIN_RECHAZADO	usuarios	ADMIN intentó LOGIN	testclient	2026-11-29 20:46:46.290692
239	30	LOGIN_RECHAZADO	usuarios	CIUDADANO intentó LOGIN_PERSONAL	testclient	2026-11-29 20:46:46.513632
240	1	CREAR_EMPLEADO	usuarios	67****86	testclient	2026-11-29 20:46:46.732155
241	31	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 20:46:46.960083
242	31	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 20:46:47.188615
243	31	LOGIN_RECHAZADO	usuarios	EMPLEADO intentó LOGIN	testclient	2026-11-29 20:46:47.416207
244	\N	LOGIN_FALLIDO	usuarios	DNI 45****45 (LOGIN)	172.18.0.4	2026-11-29 20:48:18.237589
245	1	LOGIN_FALLIDO	usuarios	DNI 00****00 (LOGIN)	testclient	2026-11-29 21:01:09.220274
246	32	REGISTRO	usuarios	DNI 78****82	testclient	2026-11-29 21:01:09.465965
247	32	LOGIN	usuarios		testclient	2026-11-29 21:01:09.703042
248	32	CREAR_TRAMITE	tramites	2CA9938E	testclient	2026-11-29 21:01:09.773708
249	32	CREAR_TRAMITE	tramites	21FF1642	testclient	2026-11-29 21:01:09.805225
250	1	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 21:01:09.824641
251	32	ADJUNTAR_DOCUMENTO	documentos	21FF1642:dni	testclient	2026-11-29 21:01:09.881693
252	1	LOGIN_RECHAZADO	usuarios	ADMIN intentó LOGIN	testclient	2026-11-29 21:01:09.929733
253	32	LOGIN_RECHAZADO	usuarios	CIUDADANO intentó LOGIN_PERSONAL	testclient	2026-11-29 21:01:10.152416
254	1	CREAR_EMPLEADO	usuarios	62****54	testclient	2026-11-29 21:01:10.370411
255	33	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 21:01:10.602799
256	33	LOGIN_PERSONAL	usuarios		testclient	2026-11-29 21:01:10.821463
257	33	LOGIN_RECHAZADO	usuarios	EMPLEADO intentó LOGIN	testclient	2026-11-29 21:01:11.042471
258	34	REGISTRO	usuarios	DNI 59****90	testclient	2026-11-29 21:01:11.394192
259	33	ACTIVAR_USUARIO	usuarios	59****90 -> False	testclient	2026-11-29 21:01:11.402251
260	1	CREAR_EMPLEADO	usuarios	35****76	testclient	2026-11-29 21:01:11.631724
261	1	ELIMINAR_USUARIO	usuarios	35****76 (EMPLEADO)	testclient	2026-11-29 21:01:11.644486
262	36	REGISTRO	usuarios	DNI 45****68	testclient	2026-11-29 21:01:11.86062
263	36	RECUPERACION_SOLICITADA	usuarios		testclient	2026-11-29 21:01:11.877715
264	36	RECUPERACION_OK	usuarios		testclient	2026-11-29 21:01:12.095816
265	36	LOGIN	usuarios		testclient	2026-11-29 21:01:12.307582
266	36	LOGIN_FALLIDO	usuarios	DNI 45****68 (LOGIN)	testclient	2026-11-29 21:01:12.532376
267	37	REGISTRO	usuarios	DNI 45****17	testclient	2026-11-29 21:01:12.75733
268	37	RECUPERACION_SOLICITADA	usuarios		testclient	2026-11-29 21:01:12.766653
269	37	RECUPERACION_OK	usuarios		testclient	2026-11-29 21:01:12.977518
270	37	RECUPERACION_FALLIDA	usuarios	código incorrecto	testclient	2026-11-29 21:01:12.983916
271	38	REGISTRO	usuarios	DNI 47****74	testclient	2026-11-29 21:01:13.203351
272	38	RECUPERACION_SOLICITADA	usuarios		testclient	2026-11-29 21:01:13.211293
273	38	RECUPERACION_FALLIDA	usuarios	código incorrecto	testclient	2026-11-29 21:01:13.218746
274	38	LOGIN	usuarios		testclient	2026-11-29 21:01:13.426551
275	39	REGISTRO	usuarios	DNI 43****92	testclient	2026-11-29 21:01:13.645598
276	39	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 43****92	testclient	2026-11-29 21:01:13.653647
277	40	REGISTRO	usuarios	DNI 45****70	testclient	2026-11-29 21:01:13.874152
278	\N	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 10****01	testclient	2026-11-29 21:01:13.881331
279	40	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 45****70	testclient	2026-11-29 21:01:13.887972
280	33	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 62****54	testclient	2026-11-29 21:01:13.898051
281	41	REGISTRO	usuarios	DNI 43****18	testclient	2026-11-29 21:01:14.109978
282	41	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 43****18	testclient	2026-11-29 21:01:14.120702
283	41	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 43****18	testclient	2026-11-29 21:01:14.127729
284	41	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 43****18	testclient	2026-11-29 21:01:14.134384
285	41	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 43****18	testclient	2026-11-29 21:01:14.140795
286	41	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 43****18	testclient	2026-11-29 21:01:14.147109
287	\N	LOGIN_FALLIDO	usuarios	DNI 34****34 (LOGIN)	172.18.0.4	2026-11-29 21:01:57.22493
288	\N	LOGIN_FALLIDO	usuarios	DNI 34****34 (LOGIN)	172.18.0.4	2026-11-29 21:01:58.029333
289	\N	LOGIN_FALLIDO	usuarios	DNI 11****12 (LOGIN)	172.18.0.4	2026-11-29 21:02:08.858388
290	1	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-30 01:07:24.559041
291	1	LOGIN_FALLIDO	usuarios	DNI 00****00 (LOGIN)	testclient	2026-11-30 01:19:38.27682
292	42	REGISTRO	usuarios	DNI 74****10	testclient	2026-11-30 01:19:38.501608
293	42	LOGIN	usuarios		testclient	2026-11-30 01:19:38.717763
294	42	CREAR_TRAMITE	tramites	1AB9F45D	testclient	2026-11-30 01:19:38.787252
295	42	CREAR_TRAMITE	tramites	F6E3BE73	testclient	2026-11-30 01:19:38.817342
296	1	LOGIN_PERSONAL	usuarios		testclient	2026-11-30 01:19:38.834471
297	42	ADJUNTAR_DOCUMENTO	documentos	F6E3BE73:dni	testclient	2026-11-30 01:19:38.901262
298	1	LOGIN_RECHAZADO	usuarios	ADMIN intentó LOGIN	testclient	2026-11-30 01:19:38.941283
299	42	LOGIN_RECHAZADO	usuarios	CIUDADANO intentó LOGIN_PERSONAL	testclient	2026-11-30 01:19:39.168141
300	1	CREAR_EMPLEADO	usuarios	68****43	testclient	2026-11-30 01:19:39.390908
301	43	LOGIN_PERSONAL	usuarios		testclient	2026-11-30 01:19:39.606164
302	43	LOGIN_PERSONAL	usuarios		testclient	2026-11-30 01:19:39.823835
303	43	LOGIN_RECHAZADO	usuarios	EMPLEADO intentó LOGIN	testclient	2026-11-30 01:19:40.055538
304	44	REGISTRO	usuarios	DNI 53****53	testclient	2026-11-30 01:19:40.410391
305	43	ACTIVAR_USUARIO	usuarios	53****53 -> False	testclient	2026-11-30 01:19:40.419951
306	1	CREAR_EMPLEADO	usuarios	35****08	testclient	2026-11-30 01:19:40.659151
307	1	ELIMINAR_USUARIO	usuarios	35****08 (EMPLEADO)	testclient	2026-11-30 01:19:40.671828
308	46	REGISTRO	usuarios	DNI 48****97	testclient	2026-11-30 01:19:40.887285
309	46	RECUPERACION_SOLICITADA	usuarios		testclient	2026-11-30 01:19:40.907185
310	46	RECUPERACION_OK	usuarios		testclient	2026-11-30 01:19:41.125654
311	46	LOGIN	usuarios		testclient	2026-11-30 01:19:41.339144
312	46	LOGIN_FALLIDO	usuarios	DNI 48****97 (LOGIN)	testclient	2026-11-30 01:19:41.56153
313	47	REGISTRO	usuarios	DNI 42****63	testclient	2026-11-30 01:19:41.781026
314	47	RECUPERACION_SOLICITADA	usuarios		testclient	2026-11-30 01:19:41.79059
315	47	RECUPERACION_OK	usuarios		testclient	2026-11-30 01:19:42.004268
316	47	RECUPERACION_FALLIDA	usuarios	código incorrecto	testclient	2026-11-30 01:19:42.010918
317	48	REGISTRO	usuarios	DNI 43****89	testclient	2026-11-30 01:19:42.227555
318	48	RECUPERACION_SOLICITADA	usuarios		testclient	2026-11-30 01:19:42.236071
319	48	RECUPERACION_FALLIDA	usuarios	código incorrecto	testclient	2026-11-30 01:19:42.243487
320	48	LOGIN	usuarios		testclient	2026-11-30 01:19:42.450419
321	49	REGISTRO	usuarios	DNI 41****82	testclient	2026-11-30 01:19:42.669881
322	49	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 41****82	testclient	2026-11-30 01:19:42.677789
323	50	REGISTRO	usuarios	DNI 45****74	testclient	2026-11-30 01:19:42.910056
324	\N	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 10****01	testclient	2026-11-30 01:19:42.918255
325	50	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 45****74	testclient	2026-11-30 01:19:42.924942
326	43	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 68****43	testclient	2026-11-30 01:19:42.93659
327	51	REGISTRO	usuarios	DNI 47****53	testclient	2026-11-30 01:19:43.150608
328	51	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 47****53	testclient	2026-11-30 01:19:43.159266
329	51	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 47****53	testclient	2026-11-30 01:19:43.164924
330	51	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 47****53	testclient	2026-11-30 01:19:43.169815
331	51	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 47****53	testclient	2026-11-30 01:19:43.174698
332	51	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 47****53	testclient	2026-11-30 01:19:43.180931
333	19	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 65****95	172.18.0.4	2026-11-30 01:23:35.130175
334	19	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 65****95	172.18.0.4	2026-11-30 01:24:22.339043
335	19	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 65****95	172.18.0.4	2026-11-30 01:24:22.912685
336	19	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 65****95	172.18.0.4	2026-11-30 01:24:23.096401
337	19	RECUPERACION_FALLIDA	usuarios	datos incorrectos, DNI 65****95	172.18.0.4	2026-11-30 01:24:23.290822
338	1	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-30 01:25:12.997338
339	1	ACTIVAR_USUARIO	usuarios	65****95 -> True	172.18.0.4	2026-11-30 01:25:18.19807
340	1	ACTIVAR_USUARIO	usuarios	65****95 -> False	172.18.0.4	2026-11-30 01:25:18.862045
341	1	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-30 01:30:41.007446
342	52	REGISTRO	usuarios	DNI 65****62	172.18.0.4	2026-11-30 01:31:49.463462
343	52	LOGIN	usuarios		172.18.0.4	2026-11-30 01:31:49.683008
344	1	LOGIN_PERSONAL	usuarios		172.18.0.4	2026-11-30 01:32:16.441729
345	1	ACTIVAR_USUARIO	usuarios	65****62 -> False	172.18.0.4	2026-11-30 01:32:37.400702
346	1	ACTIVAR_USUARIO	usuarios	65****62 -> True	172.18.0.4	2026-11-30 01:32:38.293133
347	53	REGISTRO	usuarios	DNI 65****61	172.18.0.4	2026-11-30 01:35:09.448951
348	53	LOGIN	usuarios		172.18.0.4	2026-11-30 01:35:09.667991
349	53	RECUPERACION_SOLICITADA	usuarios		172.18.0.4	2026-11-30 01:40:10.81599
350	53	RECUPERACION_OK	usuarios		172.18.0.4	2026-11-30 01:40:46.750463
351	53	LOGIN	usuarios		172.18.0.4	2026-11-30 01:41:06.670137
\.


--
-- Data for Name: consentimientos; Type: TABLE DATA; Schema: public; Owner: yau
--

COPY public.consentimientos (id, usuario_id, finalidad, version, aceptado, fecha) FROM stdin;
1	1	Gestión de trámites municipales	1.0	t	2026-11-27 15:03:49.939803
\.


--
-- Data for Name: documentos; Type: TABLE DATA; Schema: public; Owner: yau
--

COPY public.documentos (id, tramite_id, tipo_documento, nombre_original, ruta, fecha) FROM stdin;
\.


--
-- Data for Name: encuestas; Type: TABLE DATA; Schema: public; Owner: yau
--

COPY public.encuestas (id, tramite_id, calificacion, comentario, fecha) FROM stdin;
\.


--
-- Data for Name: historial; Type: TABLE DATA; Schema: public; Owner: yau
--

COPY public.historial (id, tramite_id, estado, comentario, usuario_id, fecha) FROM stdin;
\.


--
-- Data for Name: modelos_ml; Type: TABLE DATA; Schema: public; Owner: yau
--

COPY public.modelos_ml (id, nombre, version, metricas, ruta, activo, entrenado) FROM stdin;
1	prioridad	20261129154553	{"f1_macro": 0.871, "muestras": 3000}	/code/app/ml/modelos/prioridad.joblib	f	2026-11-29 15:45:53.662211
2	tiempo	20261129154553	{"mae_dias": 0.649}	/code/app/ml/modelos/tiempo.joblib	f	2026-11-29 15:45:53.662213
3	clasificador	20261129154553	{"accuracy": 1.0}	/code/app/ml/modelos/clasificador.joblib	f	2026-11-29 15:45:53.662214
4	anomalias	20261129154553	{"contaminacion": 0.03}	/code/app/ml/modelos/anomalias.joblib	f	2026-11-29 15:45:53.662214
5	prioridad	20261129154608	{"f1_macro": 0.871, "muestras": 3000}	/code/app/ml/modelos/prioridad.joblib	f	2026-11-29 15:46:08.173982
6	tiempo	20261129154608	{"mae_dias": 0.649}	/code/app/ml/modelos/tiempo.joblib	f	2026-11-29 15:46:08.173984
7	clasificador	20261129154608	{"accuracy": 1.0}	/code/app/ml/modelos/clasificador.joblib	f	2026-11-29 15:46:08.173985
8	anomalias	20261129154608	{"contaminacion": 0.03}	/code/app/ml/modelos/anomalias.joblib	f	2026-11-29 15:46:08.173985
9	prioridad	20261129155057	{"f1_macro": 0.871, "muestras": 3000}	/code/app/ml/modelos/prioridad.joblib	f	2026-11-29 15:50:57.305496
10	tiempo	20261129155057	{"mae_dias": 0.649}	/code/app/ml/modelos/tiempo.joblib	f	2026-11-29 15:50:57.305499
11	clasificador	20261129155057	{"accuracy": 1.0}	/code/app/ml/modelos/clasificador.joblib	f	2026-11-29 15:50:57.305499
12	anomalias	20261129155057	{"contaminacion": 0.03}	/code/app/ml/modelos/anomalias.joblib	f	2026-11-29 15:50:57.3055
13	prioridad	20261129155303	{"f1_macro": 0.871, "muestras": 3000}	/code/app/ml/modelos/prioridad.joblib	t	2026-11-29 15:53:03.837258
14	tiempo	20261129155303	{"mae_dias": 0.649}	/code/app/ml/modelos/tiempo.joblib	t	2026-11-29 15:53:03.83726
15	clasificador	20261129155303	{"accuracy": 1.0}	/code/app/ml/modelos/clasificador.joblib	t	2026-11-29 15:53:03.837261
16	anomalias	20261129155303	{"contaminacion": 0.03}	/code/app/ml/modelos/anomalias.joblib	t	2026-11-29 15:53:03.837261
\.


--
-- Data for Name: notificaciones; Type: TABLE DATA; Schema: public; Owner: yau
--

COPY public.notificaciones (id, tramite_id, usuario_id, canal, mensaje, estado_envio, intentos, fecha) FROM stdin;
\.


--
-- Data for Name: tipos_tramite; Type: TABLE DATA; Schema: public; Owner: yau
--

COPY public.tipos_tramite (id, nombre, area_id, plazo_dias, documentos_requeridos) FROM stdin;
1	licencia_funcionamiento	2	15	dni,declaracion_jurada,titulo_propiedad
2	certificado_posesion	4	10	dni,plano_ubicacion,recibo_servicios
3	partida_nacimiento	3	5	dni,constancia_nacimiento
4	licencia_construccion	4	30	dni,plano_arquitectura,titulo_propiedad
5	salud_emergencia	5	2	dni
\.


--
-- Data for Name: tramites; Type: TABLE DATA; Schema: public; Owner: yau
--

COPY public.tramites (id, codigo, tipo_id, ciudadano_id, responsable_id, asunto, estado, prioridad, puntaje, motivo_prioridad, prob_error, dias_estimados, vulnerable, anomalia, creado, actualizado, finalizado) FROM stdin;
\.


--
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: yau
--

COPY public.usuarios (id, dni, nombres, email, telefono, password_hash, rol, area_id, activo, creado) FROM stdin;
1	00000000	Administrador Municipal	admin@muniyau.gob.pe	999000000	$2a$06$eqdCTVhLYmE.0WsbMpuXc.QWsEqy4M7IALrYHkJiPf73kIVvpC/fu	ADMIN	\N	t	2026-11-27 15:03:49.934667
20	65478934	Matias	2026@gmail.com	965437653	$2b$12$8Kse7nisUbViTSc8yDRlvOgLSzhqRcl17mGPxgOFDp7jjx7tTbdi6	EMPLEADO	2	t	2026-11-29 19:02:40.327595
\.


--
-- Name: areas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: yau
--

SELECT pg_catalog.setval('public.areas_id_seq', 5, true);


--
-- Name: auditoria_id_seq; Type: SEQUENCE SET; Schema: public; Owner: yau
--

SELECT pg_catalog.setval('public.auditoria_id_seq', 351, true);


--
-- Name: consentimientos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: yau
--

SELECT pg_catalog.setval('public.consentimientos_id_seq', 39, true);


--
-- Name: documentos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: yau
--

SELECT pg_catalog.setval('public.documentos_id_seq', 13, true);


--
-- Name: encuestas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: yau
--

SELECT pg_catalog.setval('public.encuestas_id_seq', 1, false);


--
-- Name: historial_id_seq; Type: SEQUENCE SET; Schema: public; Owner: yau
--

SELECT pg_catalog.setval('public.historial_id_seq', 27, true);


--
-- Name: modelos_ml_id_seq; Type: SEQUENCE SET; Schema: public; Owner: yau
--

SELECT pg_catalog.setval('public.modelos_ml_id_seq', 16, true);


--
-- Name: notificaciones_id_seq; Type: SEQUENCE SET; Schema: public; Owner: yau
--

SELECT pg_catalog.setval('public.notificaciones_id_seq', 48, true);


--
-- Name: tipos_tramite_id_seq; Type: SEQUENCE SET; Schema: public; Owner: yau
--

SELECT pg_catalog.setval('public.tipos_tramite_id_seq', 5, true);


--
-- Name: tramites_id_seq; Type: SEQUENCE SET; Schema: public; Owner: yau
--

SELECT pg_catalog.setval('public.tramites_id_seq', 27, true);


--
-- Name: usuarios_id_seq; Type: SEQUENCE SET; Schema: public; Owner: yau
--

SELECT pg_catalog.setval('public.usuarios_id_seq', 53, true);


--
-- Name: areas areas_nombre_key; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.areas
    ADD CONSTRAINT areas_nombre_key UNIQUE (nombre);


--
-- Name: areas areas_pkey; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.areas
    ADD CONSTRAINT areas_pkey PRIMARY KEY (id);


--
-- Name: auditoria auditoria_pkey; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.auditoria
    ADD CONSTRAINT auditoria_pkey PRIMARY KEY (id);


--
-- Name: consentimientos consentimientos_pkey; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.consentimientos
    ADD CONSTRAINT consentimientos_pkey PRIMARY KEY (id);


--
-- Name: documentos documentos_pkey; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.documentos
    ADD CONSTRAINT documentos_pkey PRIMARY KEY (id);


--
-- Name: encuestas encuestas_pkey; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.encuestas
    ADD CONSTRAINT encuestas_pkey PRIMARY KEY (id);


--
-- Name: encuestas encuestas_tramite_id_key; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.encuestas
    ADD CONSTRAINT encuestas_tramite_id_key UNIQUE (tramite_id);


--
-- Name: historial historial_pkey; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.historial
    ADD CONSTRAINT historial_pkey PRIMARY KEY (id);


--
-- Name: modelos_ml modelos_ml_pkey; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.modelos_ml
    ADD CONSTRAINT modelos_ml_pkey PRIMARY KEY (id);


--
-- Name: notificaciones notificaciones_pkey; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.notificaciones
    ADD CONSTRAINT notificaciones_pkey PRIMARY KEY (id);


--
-- Name: tipos_tramite tipos_tramite_nombre_key; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.tipos_tramite
    ADD CONSTRAINT tipos_tramite_nombre_key UNIQUE (nombre);


--
-- Name: tipos_tramite tipos_tramite_pkey; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.tipos_tramite
    ADD CONSTRAINT tipos_tramite_pkey PRIMARY KEY (id);


--
-- Name: tramites tramites_codigo_key; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.tramites
    ADD CONSTRAINT tramites_codigo_key UNIQUE (codigo);


--
-- Name: tramites tramites_pkey; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.tramites
    ADD CONSTRAINT tramites_pkey PRIMARY KEY (id);


--
-- Name: usuarios usuarios_dni_key; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_dni_key UNIQUE (dni);


--
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id);


--
-- Name: idx_tramites_cola; Type: INDEX; Schema: public; Owner: yau
--

CREATE INDEX idx_tramites_cola ON public.tramites USING btree (estado, prioridad);


--
-- Name: consentimientos consentimientos_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.consentimientos
    ADD CONSTRAINT consentimientos_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON DELETE CASCADE;


--
-- Name: documentos documentos_tramite_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.documentos
    ADD CONSTRAINT documentos_tramite_id_fkey FOREIGN KEY (tramite_id) REFERENCES public.tramites(id) ON DELETE CASCADE;


--
-- Name: encuestas encuestas_tramite_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.encuestas
    ADD CONSTRAINT encuestas_tramite_id_fkey FOREIGN KEY (tramite_id) REFERENCES public.tramites(id) ON DELETE CASCADE;


--
-- Name: historial historial_tramite_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.historial
    ADD CONSTRAINT historial_tramite_id_fkey FOREIGN KEY (tramite_id) REFERENCES public.tramites(id) ON DELETE CASCADE;


--
-- Name: historial historial_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.historial
    ADD CONSTRAINT historial_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id);


--
-- Name: notificaciones notificaciones_tramite_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.notificaciones
    ADD CONSTRAINT notificaciones_tramite_id_fkey FOREIGN KEY (tramite_id) REFERENCES public.tramites(id) ON DELETE CASCADE;


--
-- Name: notificaciones notificaciones_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.notificaciones
    ADD CONSTRAINT notificaciones_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id);


--
-- Name: tipos_tramite tipos_tramite_area_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.tipos_tramite
    ADD CONSTRAINT tipos_tramite_area_id_fkey FOREIGN KEY (area_id) REFERENCES public.areas(id);


--
-- Name: tramites tramites_ciudadano_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.tramites
    ADD CONSTRAINT tramites_ciudadano_id_fkey FOREIGN KEY (ciudadano_id) REFERENCES public.usuarios(id);


--
-- Name: tramites tramites_responsable_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.tramites
    ADD CONSTRAINT tramites_responsable_id_fkey FOREIGN KEY (responsable_id) REFERENCES public.usuarios(id);


--
-- Name: tramites tramites_tipo_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.tramites
    ADD CONSTRAINT tramites_tipo_id_fkey FOREIGN KEY (tipo_id) REFERENCES public.tipos_tramite(id);


--
-- Name: usuarios usuarios_area_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: yau
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_area_id_fkey FOREIGN KEY (area_id) REFERENCES public.areas(id);


--
-- PostgreSQL database dump complete
--

\unrestrict KEgKhdwddz0HLg9EiceA40RNMg7mpHKfVxf0aAHLrsAWulujS8WRmuGD8ZkIEtV

