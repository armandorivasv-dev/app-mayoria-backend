-- =================================================================
-- SCRIPT PARA CREAR LA TABLA 'public.users' Y SU SECUENCIA
-- =================================================================

-- 1. CREAR LA SECUENCIA PARA EL ID AUTOINCREMENTAL
-- Generará los valores para la clave primaria de la tabla 'users'.
CREATE SEQUENCE IF NOT EXISTS public.users_id_seq
    INCREMENT 1
    START 1
    MINVALUE 1
    MAXVALUE 2147483647
    CACHE 1;

-- 2. CREAR LA TABLA PRINCIPAL 'users'
-- La tabla almacena la información de los usuarios con un email único.
CREATE TABLE IF NOT EXISTS public.users
(
    id integer NOT NULL DEFAULT nextval('users_id_seq'::regclass),
    email character varying(255) COLLATE pg_catalog."default" NOT NULL,
    password_hash character varying(255) COLLATE pg_catalog."default" NOT NULL,
    name character varying(255) COLLATE pg_catalog."default" NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT users_pkey PRIMARY KEY (id),
    CONSTRAINT users_email_key UNIQUE (email)
)
TABLESPACE pg_default;

-- 3. VINCULAR LA SECUENCIA A LA COLUMNA DE LA TABLA
-- Asocia formalmente la secuencia con la columna 'id'.
ALTER SEQUENCE public.users_id_seq
    OWNED BY public.users.id;

-- 4. ASIGNAR PROPIETARIOS (BUENA PRÁCTICA)
ALTER TABLE IF EXISTS public.users
    OWNER to postgres;
ALTER SEQUENCE public.users_id_seq
    OWNER TO postgres;


-- -- SEQUENCE: public.users_id_seq

-- -- DROP SEQUENCE IF EXISTS public.users_id_seq;

-- CREATE SEQUENCE IF NOT EXISTS public.users_id_seq
--     INCREMENT 1
--     START 1
--     MINVALUE 1
--     MAXVALUE 2147483647
--     CACHE 1;

-- ALTER SEQUENCE public.users_id_seq
--     OWNED BY public.users.id;

-- ALTER SEQUENCE public.users_id_seq
--     OWNER TO postgres;


-- -- Table: public.users

-- -- DROP TABLE IF EXISTS public.users;

-- CREATE TABLE IF NOT EXISTS public.users
-- (
--     id integer NOT NULL DEFAULT nextval('users_id_seq'::regclass),
--     email character varying(255) COLLATE pg_catalog."default" NOT NULL,
--     password_hash character varying(255) COLLATE pg_catalog."default" NOT NULL,
--     name character varying(255) COLLATE pg_catalog."default" NOT NULL,
--     created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
--     updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
--     CONSTRAINT users_pkey PRIMARY KEY (id),
--     CONSTRAINT users_email_key UNIQUE (email)
-- )

-- TABLESPACE pg_default;

-- ALTER TABLE IF EXISTS public.users
--     OWNER to postgres;