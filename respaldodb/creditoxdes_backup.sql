--
-- PostgreSQL database dump
--

\restrict DvfUagZ3s3gWajSrDXsNreYUGXstF7iOPSjWaJOMUzuXkZu76O45W0aov6L3Muc

-- Dumped from database version 15.17 (Debian 15.17-0+deb12u1)
-- Dumped by pg_dump version 15.17 (Debian 15.17-0+deb12u1)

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
-- Name: cliente; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cliente (
    ci character varying(15) NOT NULL,
    nombre character varying(50) NOT NULL,
    apellido character varying(50) NOT NULL,
    fecha_nacimiento date,
    direccion character varying(100),
    correo character varying(80),
    credito_maximo numeric(12,2) NOT NULL
);


ALTER TABLE public.cliente OWNER TO postgres;

--
-- Name: cuotas; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cuotas (
    id_cuota integer NOT NULL,
    id_orden integer NOT NULL,
    monto_cuota_usd numeric(10,2) NOT NULL,
    fecha_limite date NOT NULL,
    dias_atraso integer DEFAULT 0,
    id_estatus_actual integer NOT NULL
);


ALTER TABLE public.cuotas OWNER TO postgres;

--
-- Name: cuotas_id_cuota_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.cuotas_id_cuota_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.cuotas_id_cuota_seq OWNER TO postgres;

--
-- Name: cuotas_id_cuota_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.cuotas_id_cuota_seq OWNED BY public.cuotas.id_cuota;


--
-- Name: estatus_cuota; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.estatus_cuota (
    id_estatus integer NOT NULL,
    estatus character varying(20) NOT NULL
);


ALTER TABLE public.estatus_cuota OWNER TO postgres;

--
-- Name: estatus_cuota_id_estatus_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.estatus_cuota_id_estatus_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.estatus_cuota_id_estatus_seq OWNER TO postgres;

--
-- Name: estatus_cuota_id_estatus_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.estatus_cuota_id_estatus_seq OWNED BY public.estatus_cuota.id_estatus;


--
-- Name: failed_jobs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.failed_jobs (
    id bigint NOT NULL,
    uuid character varying(255) NOT NULL,
    connection text NOT NULL,
    queue text NOT NULL,
    payload text NOT NULL,
    exception text NOT NULL,
    failed_at timestamp(0) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.failed_jobs OWNER TO postgres;

--
-- Name: failed_jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.failed_jobs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.failed_jobs_id_seq OWNER TO postgres;

--
-- Name: failed_jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.failed_jobs_id_seq OWNED BY public.failed_jobs.id;


--
-- Name: historico_estatus_cuota; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.historico_estatus_cuota (
    id_historico integer NOT NULL,
    id_cuota integer NOT NULL,
    estatus_anterior integer,
    estatus_nuevo integer,
    motivo_cambio character varying(200),
    fecha_cambio timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.historico_estatus_cuota OWNER TO postgres;

--
-- Name: historico_estatus_cuota_id_historico_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.historico_estatus_cuota_id_historico_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.historico_estatus_cuota_id_historico_seq OWNER TO postgres;

--
-- Name: historico_estatus_cuota_id_historico_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.historico_estatus_cuota_id_historico_seq OWNED BY public.historico_estatus_cuota.id_historico;


--
-- Name: migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.migrations (
    id integer NOT NULL,
    migration character varying(255) NOT NULL,
    batch integer NOT NULL
);


ALTER TABLE public.migrations OWNER TO postgres;

--
-- Name: migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.migrations_id_seq OWNER TO postgres;

--
-- Name: migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.migrations_id_seq OWNED BY public.migrations.id;


--
-- Name: orden; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orden (
    id_orden integer NOT NULL,
    ci_cliente character varying(15) NOT NULL,
    id_usuario_caja integer,
    monto_total numeric(12,2) NOT NULL,
    monto_inicial numeric(12,2) NOT NULL,
    fecha_orden date NOT NULL
);


ALTER TABLE public.orden OWNER TO postgres;

--
-- Name: orden_id_orden_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.orden_id_orden_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.orden_id_orden_seq OWNER TO postgres;

--
-- Name: orden_id_orden_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.orden_id_orden_seq OWNED BY public.orden.id_orden;


--
-- Name: pagos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pagos (
    id_pago integer NOT NULL,
    id_cuota integer NOT NULL,
    monto_pagado_bs numeric(12,2) NOT NULL,
    monto_pagado_usd numeric(10,2) NOT NULL,
    fecha_pago date NOT NULL
);


ALTER TABLE public.pagos OWNER TO postgres;

--
-- Name: pagos_id_pago_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.pagos_id_pago_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.pagos_id_pago_seq OWNER TO postgres;

--
-- Name: pagos_id_pago_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.pagos_id_pago_seq OWNED BY public.pagos.id_pago;


--
-- Name: password_reset_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.password_reset_tokens (
    email character varying(255) NOT NULL,
    token character varying(255) NOT NULL,
    created_at timestamp(0) without time zone
);


ALTER TABLE public.password_reset_tokens OWNER TO postgres;

--
-- Name: personal_access_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.personal_access_tokens (
    id bigint NOT NULL,
    tokenable_type character varying(255) NOT NULL,
    tokenable_id bigint NOT NULL,
    name character varying(255) NOT NULL,
    token character varying(64) NOT NULL,
    abilities text,
    last_used_at timestamp(0) without time zone,
    expires_at timestamp(0) without time zone,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


ALTER TABLE public.personal_access_tokens OWNER TO postgres;

--
-- Name: personal_access_tokens_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.personal_access_tokens_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.personal_access_tokens_id_seq OWNER TO postgres;

--
-- Name: personal_access_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.personal_access_tokens_id_seq OWNED BY public.personal_access_tokens.id;


--
-- Name: tarjeta; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tarjeta (
    numero_tarjeta character varying(20) NOT NULL,
    fecha_emision date NOT NULL,
    ci_propietario character varying(15) NOT NULL
);


ALTER TABLE public.tarjeta OWNER TO postgres;

--
-- Name: tipos_cuenta; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tipos_cuenta (
    id_tdc integer NOT NULL,
    tipo character varying(20) NOT NULL
);


ALTER TABLE public.tipos_cuenta OWNER TO postgres;

--
-- Name: tipos_cuenta_id_tdc_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tipos_cuenta_id_tdc_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.tipos_cuenta_id_tdc_seq OWNER TO postgres;

--
-- Name: tipos_cuenta_id_tdc_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tipos_cuenta_id_tdc_seq OWNED BY public.tipos_cuenta.id_tdc;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    email_verified_at timestamp(0) without time zone,
    password character varying(255) NOT NULL,
    remember_token character varying(100),
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: usuario_sistema; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuario_sistema (
    id_usuario integer NOT NULL,
    correo character varying(80) NOT NULL,
    contrasena character varying(255) NOT NULL,
    tipo_cuenta integer NOT NULL,
    ci_cliente character varying(15)
);


ALTER TABLE public.usuario_sistema OWNER TO postgres;

--
-- Name: usuario_sistema_id_usuario_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.usuario_sistema_id_usuario_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.usuario_sistema_id_usuario_seq OWNER TO postgres;

--
-- Name: usuario_sistema_id_usuario_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.usuario_sistema_id_usuario_seq OWNED BY public.usuario_sistema.id_usuario;


--
-- Name: cuotas id_cuota; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cuotas ALTER COLUMN id_cuota SET DEFAULT nextval('public.cuotas_id_cuota_seq'::regclass);


--
-- Name: estatus_cuota id_estatus; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estatus_cuota ALTER COLUMN id_estatus SET DEFAULT nextval('public.estatus_cuota_id_estatus_seq'::regclass);


--
-- Name: failed_jobs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.failed_jobs ALTER COLUMN id SET DEFAULT nextval('public.failed_jobs_id_seq'::regclass);


--
-- Name: historico_estatus_cuota id_historico; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historico_estatus_cuota ALTER COLUMN id_historico SET DEFAULT nextval('public.historico_estatus_cuota_id_historico_seq'::regclass);


--
-- Name: migrations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.migrations ALTER COLUMN id SET DEFAULT nextval('public.migrations_id_seq'::regclass);


--
-- Name: orden id_orden; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orden ALTER COLUMN id_orden SET DEFAULT nextval('public.orden_id_orden_seq'::regclass);


--
-- Name: pagos id_pago; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pagos ALTER COLUMN id_pago SET DEFAULT nextval('public.pagos_id_pago_seq'::regclass);


--
-- Name: personal_access_tokens id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.personal_access_tokens ALTER COLUMN id SET DEFAULT nextval('public.personal_access_tokens_id_seq'::regclass);


--
-- Name: tipos_cuenta id_tdc; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tipos_cuenta ALTER COLUMN id_tdc SET DEFAULT nextval('public.tipos_cuenta_id_tdc_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: usuario_sistema id_usuario; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario_sistema ALTER COLUMN id_usuario SET DEFAULT nextval('public.usuario_sistema_id_usuario_seq'::regclass);


--
-- Data for Name: cliente; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cliente (ci, nombre, apellido, fecha_nacimiento, direccion, correo, credito_maximo) FROM stdin;
12345678	Juan	Pérez	1990-05-15	Av. Siempreviva 742	juan.perez@ejemplo.com	5000.00
\.


--
-- Data for Name: cuotas; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cuotas (id_cuota, id_orden, monto_cuota_usd, fecha_limite, dias_atraso, id_estatus_actual) FROM stdin;
\.


--
-- Data for Name: estatus_cuota; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.estatus_cuota (id_estatus, estatus) FROM stdin;
1	pendiente
2	pagada
3	vencida
4	en_revision
\.


--
-- Data for Name: failed_jobs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.failed_jobs (id, uuid, connection, queue, payload, exception, failed_at) FROM stdin;
\.


--
-- Data for Name: historico_estatus_cuota; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.historico_estatus_cuota (id_historico, id_cuota, estatus_anterior, estatus_nuevo, motivo_cambio, fecha_cambio) FROM stdin;
\.


--
-- Data for Name: migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.migrations (id, migration, batch) FROM stdin;
1	2014_10_12_000000_create_users_table	1
2	2014_10_12_100000_create_password_reset_tokens_table	1
3	2019_08_19_000000_create_failed_jobs_table	1
4	2019_12_14_000001_create_personal_access_tokens_table	1
5	2026_04_28_133259_add_credito_disponible_to_usuario_sistema_table	1
\.


--
-- Data for Name: orden; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orden (id_orden, ci_cliente, id_usuario_caja, monto_total, monto_inicial, fecha_orden) FROM stdin;
\.


--
-- Data for Name: pagos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pagos (id_pago, id_cuota, monto_pagado_bs, monto_pagado_usd, fecha_pago) FROM stdin;
\.


--
-- Data for Name: password_reset_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.password_reset_tokens (email, token, created_at) FROM stdin;
\.


--
-- Data for Name: personal_access_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.personal_access_tokens (id, tokenable_type, tokenable_id, name, token, abilities, last_used_at, expires_at, created_at, updated_at) FROM stdin;
1	App\\Models\\User	1	auth_token	b8a2804049aab89dfdbc05345d886aab86267d495579fdadd331c102a5f8d19e	["*"]	\N	\N	2026-04-28 15:27:27	2026-04-28 15:27:27
23	App\\Models\\User	2	auth_token	8a70fb072fa56aefa5865aa26241bd68932743dfad31cbfa9eea03c60864dcca	["*"]	\N	\N	2026-04-29 15:12:41	2026-04-29 15:12:41
3	App\\Models\\User	1	auth_token	f731a8fab3507bb14ae10f379d781d702e8485e193b9bb20117687f5b09b0530	["*"]	\N	\N	2026-04-28 18:00:25	2026-04-28 18:00:25
4	App\\Models\\User	1	auth_token	9c326c0950d5cc6ef84089368129fdb2bd8917f62f2fe9daf123f006f0a7cc74	["*"]	\N	\N	2026-04-28 18:16:44	2026-04-28 18:16:44
5	App\\Models\\User	1	auth_token	ed09447d858bdbe741c2a523e2cdab936205f762b5abaa08e6ba20a57cdac59b	["*"]	\N	\N	2026-04-28 18:24:17	2026-04-28 18:24:17
6	App\\Models\\User	1	auth_token	0a022ed0e503afa933dd849e703443c699cb956371ef0511b11f68074420d01d	["*"]	\N	\N	2026-04-28 18:24:52	2026-04-28 18:24:52
7	App\\Models\\User	1	auth_token	9f22f3b4d607a38d0d6543b6098a456295d2665a4f80c418778bb5058131a578	["*"]	\N	\N	2026-04-28 18:24:57	2026-04-28 18:24:57
8	App\\Models\\User	1	auth_token	84c65dfde4c54637e6ce8ff94e8492e50f72e551331bad5648b52ccfced5e45d	["*"]	\N	\N	2026-04-28 18:26:49	2026-04-28 18:26:49
9	App\\Models\\User	1	auth_token	ab8ac75b08b0ee7be1eac26b23144f2bafd92c26eff7b83280212b78979f6684	["*"]	\N	\N	2026-04-28 18:28:21	2026-04-28 18:28:21
10	App\\Models\\User	1	auth_token	b720ab3d8d797eb5191d1244ec8d7ada9ee9e0a19f9168c38acfbc21842cfcdd	["*"]	\N	\N	2026-04-28 18:29:56	2026-04-28 18:29:56
11	App\\Models\\User	1	auth_token	20886f83e0c299f573d91bd3fc799ff8f99414ef8a6fdd6d823f5cff1af9c9f7	["*"]	\N	\N	2026-04-28 18:30:35	2026-04-28 18:30:35
24	App\\Models\\User	2	auth_token	167d5846d28c2c3fda939c703434a1f68aedc1d2cb83f23e7d75bc055da8dbc6	["*"]	\N	\N	2026-04-29 15:19:44	2026-04-29 15:19:44
25	App\\Models\\User	2	auth_token	de5522a8ced51c81f314648007286638f0f6cb9962e74fa471a51d8c86b8a609	["*"]	\N	\N	2026-04-29 15:19:54	2026-04-29 15:19:54
26	App\\Models\\User	2	auth_token	ff1d1c1b5d00391a6489a0d527554d2b09b554567f5a4d89f0fc77f6d5e7beb0	["*"]	\N	\N	2026-04-29 15:20:18	2026-04-29 15:20:18
14	App\\Models\\User	1	auth_token	8527d33551f653b106e99ceff8ed47e49b4cb79f879a2963ee9defcd386134f8	["*"]	2026-04-28 19:13:06	\N	2026-04-28 19:13:06	2026-04-28 19:13:06
27	App\\Models\\User	2	auth_token	e798aa346b2096ba16453a1e8c6ea1076c1d6eb92665d11b841a29d80fb26af8	["*"]	\N	\N	2026-04-29 15:20:21	2026-04-29 15:20:21
15	App\\Models\\User	1	auth_token	3b13ff31c33cf9a93bb15657ecee7f54e56de060ef7c9e3c667a307ad2a88d9d	["*"]	2026-04-28 19:58:14	\N	2026-04-28 19:53:36	2026-04-28 19:58:14
29	App\\Models\\User	2	auth_token	e18faea7bb0558235d74df4ec053be7ddf2930163bb55c4ed0f83d04104a095e	["*"]	\N	\N	2026-04-29 15:25:14	2026-04-29 15:25:14
22	App\\Models\\User	1	auth_token	cea72801ba1d72e06888b433d2f7a1076b49947d6ca95c99ce1f2d54c1ccb72f	["*"]	2026-04-29 12:08:06	\N	2026-04-28 20:23:46	2026-04-29 12:08:06
30	App\\Models\\User	2	auth_token	2b9c3c2713a8ea754bdfcd260b5947059f33731d04707a0b0394ca82656494d4	["*"]	\N	\N	2026-04-29 15:26:42	2026-04-29 15:26:42
31	App\\Models\\User	2	auth_token	f27ba5ed43f9d1c80fec20f4965f15e198d31d075b007f8502688a03678e7f2d	["*"]	\N	\N	2026-04-29 15:26:51	2026-04-29 15:26:51
32	App\\Models\\User	2	auth_token	061648ff2d90c788d64992852143fe0dda4aadcb560eec565f1484b8a0e5447d	["*"]	\N	\N	2026-04-29 15:28:05	2026-04-29 15:28:05
39	App\\Models\\User	2	auth_token	c39cf1dceb97fe1868f2974c6c9bca0fed5c1f9bd64d092931990d0ff8aedb9e	["*"]	2026-04-29 18:34:35	\N	2026-04-29 17:07:54	2026-04-29 18:34:35
\.


--
-- Data for Name: tarjeta; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tarjeta (numero_tarjeta, fecha_emision, ci_propietario) FROM stdin;
\.


--
-- Data for Name: tipos_cuenta; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tipos_cuenta (id_tdc, tipo) FROM stdin;
1	admin
2	analista
3	caja
4	cliente
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, name, email, email_verified_at, password, remember_token, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: usuario_sistema; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.usuario_sistema (id_usuario, correo, contrasena, tipo_cuenta, ci_cliente) FROM stdin;
1	juan.perez@ejemplo.com	$2y$12$MDsHrPFHV7U8jN2Fwn9K/eFlyQRax5B9J1RxLdaooYWdVve.GK3h.	4	12345678
2	caja@creditox.com	$2y$12$TF6Wh8cmoeZBKFPuHUFeN.o.6HzL.4nccLZSQ6zF6ZcLpOqyfItYu	3	\N
\.


--
-- Name: cuotas_id_cuota_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.cuotas_id_cuota_seq', 1, false);


--
-- Name: estatus_cuota_id_estatus_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.estatus_cuota_id_estatus_seq', 4, true);


--
-- Name: failed_jobs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.failed_jobs_id_seq', 1, false);


--
-- Name: historico_estatus_cuota_id_historico_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.historico_estatus_cuota_id_historico_seq', 1, false);


--
-- Name: migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.migrations_id_seq', 5, true);


--
-- Name: orden_id_orden_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.orden_id_orden_seq', 1, false);


--
-- Name: pagos_id_pago_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.pagos_id_pago_seq', 1, false);


--
-- Name: personal_access_tokens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.personal_access_tokens_id_seq', 39, true);


--
-- Name: tipos_cuenta_id_tdc_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tipos_cuenta_id_tdc_seq', 4, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 1, false);


--
-- Name: usuario_sistema_id_usuario_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.usuario_sistema_id_usuario_seq', 2, true);


--
-- Name: cliente cliente_correo_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cliente
    ADD CONSTRAINT cliente_correo_key UNIQUE (correo);


--
-- Name: cliente cliente_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cliente
    ADD CONSTRAINT cliente_pkey PRIMARY KEY (ci);


--
-- Name: cuotas cuotas_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cuotas
    ADD CONSTRAINT cuotas_pkey PRIMARY KEY (id_cuota);


--
-- Name: estatus_cuota estatus_cuota_estatus_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estatus_cuota
    ADD CONSTRAINT estatus_cuota_estatus_key UNIQUE (estatus);


--
-- Name: estatus_cuota estatus_cuota_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estatus_cuota
    ADD CONSTRAINT estatus_cuota_pkey PRIMARY KEY (id_estatus);


--
-- Name: failed_jobs failed_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.failed_jobs
    ADD CONSTRAINT failed_jobs_pkey PRIMARY KEY (id);


--
-- Name: failed_jobs failed_jobs_uuid_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.failed_jobs
    ADD CONSTRAINT failed_jobs_uuid_unique UNIQUE (uuid);


--
-- Name: historico_estatus_cuota historico_estatus_cuota_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historico_estatus_cuota
    ADD CONSTRAINT historico_estatus_cuota_pkey PRIMARY KEY (id_historico);


--
-- Name: migrations migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.migrations
    ADD CONSTRAINT migrations_pkey PRIMARY KEY (id);


--
-- Name: orden orden_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orden
    ADD CONSTRAINT orden_pkey PRIMARY KEY (id_orden);


--
-- Name: pagos pagos_id_cuota_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pagos
    ADD CONSTRAINT pagos_id_cuota_key UNIQUE (id_cuota);


--
-- Name: pagos pagos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pagos
    ADD CONSTRAINT pagos_pkey PRIMARY KEY (id_pago);


--
-- Name: password_reset_tokens password_reset_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.password_reset_tokens
    ADD CONSTRAINT password_reset_tokens_pkey PRIMARY KEY (email);


--
-- Name: personal_access_tokens personal_access_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.personal_access_tokens
    ADD CONSTRAINT personal_access_tokens_pkey PRIMARY KEY (id);


--
-- Name: personal_access_tokens personal_access_tokens_token_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.personal_access_tokens
    ADD CONSTRAINT personal_access_tokens_token_unique UNIQUE (token);


--
-- Name: tarjeta tarjeta_ci_propietario_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tarjeta
    ADD CONSTRAINT tarjeta_ci_propietario_key UNIQUE (ci_propietario);


--
-- Name: tarjeta tarjeta_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tarjeta
    ADD CONSTRAINT tarjeta_pkey PRIMARY KEY (numero_tarjeta);


--
-- Name: tipos_cuenta tipos_cuenta_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tipos_cuenta
    ADD CONSTRAINT tipos_cuenta_pkey PRIMARY KEY (id_tdc);


--
-- Name: tipos_cuenta tipos_cuenta_tipo_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tipos_cuenta
    ADD CONSTRAINT tipos_cuenta_tipo_key UNIQUE (tipo);


--
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: usuario_sistema usuario_sistema_ci_cliente_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario_sistema
    ADD CONSTRAINT usuario_sistema_ci_cliente_key UNIQUE (ci_cliente);


--
-- Name: usuario_sistema usuario_sistema_correo_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario_sistema
    ADD CONSTRAINT usuario_sistema_correo_key UNIQUE (correo);


--
-- Name: usuario_sistema usuario_sistema_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario_sistema
    ADD CONSTRAINT usuario_sistema_pkey PRIMARY KEY (id_usuario);


--
-- Name: personal_access_tokens_tokenable_type_tokenable_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX personal_access_tokens_tokenable_type_tokenable_id_index ON public.personal_access_tokens USING btree (tokenable_type, tokenable_id);


--
-- Name: cuotas cuotas_id_estatus_actual_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cuotas
    ADD CONSTRAINT cuotas_id_estatus_actual_fkey FOREIGN KEY (id_estatus_actual) REFERENCES public.estatus_cuota(id_estatus);


--
-- Name: cuotas cuotas_id_orden_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cuotas
    ADD CONSTRAINT cuotas_id_orden_fkey FOREIGN KEY (id_orden) REFERENCES public.orden(id_orden);


--
-- Name: historico_estatus_cuota historico_estatus_cuota_id_cuota_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historico_estatus_cuota
    ADD CONSTRAINT historico_estatus_cuota_id_cuota_fkey FOREIGN KEY (id_cuota) REFERENCES public.cuotas(id_cuota);


--
-- Name: orden orden_ci_cliente_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orden
    ADD CONSTRAINT orden_ci_cliente_fkey FOREIGN KEY (ci_cliente) REFERENCES public.cliente(ci);


--
-- Name: orden orden_id_usuario_caja_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orden
    ADD CONSTRAINT orden_id_usuario_caja_fkey FOREIGN KEY (id_usuario_caja) REFERENCES public.usuario_sistema(id_usuario);


--
-- Name: pagos pagos_id_cuota_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pagos
    ADD CONSTRAINT pagos_id_cuota_fkey FOREIGN KEY (id_cuota) REFERENCES public.cuotas(id_cuota);


--
-- Name: tarjeta tarjeta_ci_propietario_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tarjeta
    ADD CONSTRAINT tarjeta_ci_propietario_fkey FOREIGN KEY (ci_propietario) REFERENCES public.cliente(ci) ON DELETE CASCADE;


--
-- Name: usuario_sistema usuario_sistema_ci_cliente_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario_sistema
    ADD CONSTRAINT usuario_sistema_ci_cliente_fkey FOREIGN KEY (ci_cliente) REFERENCES public.cliente(ci) ON DELETE SET NULL;


--
-- Name: usuario_sistema usuario_sistema_tipo_cuenta_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario_sistema
    ADD CONSTRAINT usuario_sistema_tipo_cuenta_fkey FOREIGN KEY (tipo_cuenta) REFERENCES public.tipos_cuenta(id_tdc);


--
-- PostgreSQL database dump complete
--

\unrestrict DvfUagZ3s3gWajSrDXsNreYUGXstF7iOPSjWaJOMUzuXkZu76O45W0aov6L3Muc

