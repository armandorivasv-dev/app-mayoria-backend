-- =================================================================
-- SCRIPT PARA CREAR LA TABLA 'public.chat_sessions' Y SUS OBJETOS
-- =================================================================

-- 1. CREAR LA SECUENCIA PARA EL ID AUTOINCREMENTAL
-- Esta secuencia generará los números para la columna 'id'.
CREATE SEQUENCE IF NOT EXISTS public.chat_sessions_id_seq
    INCREMENT 1
    START 1
    MINVALUE 1
    MAXVALUE 2147483647
    CACHE 1;

-- 2. CREAR LA TABLA PRINCIPAL 'chat_sessions'
-- La tabla se define haciendo referencia a la secuencia recién creada para el valor por defecto de 'id'.
CREATE TABLE IF NOT EXISTS public.chat_sessions
(
    id integer NOT NULL DEFAULT nextval('chat_sessions_id_seq'::regclass),
    session_id text COLLATE pg_catalog."default" NOT NULL,
    user_ip inet,
    session_status character varying(50) COLLATE pg_catalog."default" DEFAULT 'active'::character varying,
    messages_count integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT chat_sessions_pkey PRIMARY KEY (session_id),
    CONSTRAINT chat_sessions_session_status_check CHECK (session_status::text = ANY (ARRAY['active'::character varying, 'ended'::character varying]::text[]))
)
TABLESPACE pg_default;

-- 3. VINCULAR LA SECUENCIA A LA COLUMNA DE LA TABLA
-- Esto establece una relación formal, de modo que si se elimina la columna o la tabla, la secuencia también se eliminará.
ALTER SEQUENCE public.chat_sessions_id_seq
    OWNED BY public.chat_sessions.id;

-- 4. ASIGNAR PROPIETARIOS (OPCIONAL, PERO BUENA PRÁCTICA)
ALTER TABLE IF EXISTS public.chat_sessions
    OWNER to postgres;
ALTER SEQUENCE public.chat_sessions_id_seq
    OWNER TO postgres;

-- 5. CREAR LOS ÍNDICES PARA MEJORAR EL RENDIMIENTO DE LAS CONSULTAS
CREATE INDEX IF NOT EXISTS idx_chat_sessions_created_at
    ON public.chat_sessions USING btree (created_at ASC NULLS LAST)
    WITH (fillfactor=100, deduplicate_items=True)
    TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_chat_sessions_status
    ON public.chat_sessions USING btree (session_status COLLATE pg_catalog."default" ASC NULLS LAST)
    WITH (fillfactor=100, deduplicate_items=True)
    TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_ip
    ON public.chat_sessions USING btree (user_ip ASC NULLS LAST)
    WITH (fillfactor=100, deduplicate_items=True)
    TABLESPACE pg_default;

-- 6. CREAR EL TRIGGER PARA ACTUALIZAR 'updated_at' AUTOMÁTICAMENTE
-- IMPORTANTE: Este paso requiere que la función 'public.update_updated_at_column()' ya exista en la base de datos.
CREATE OR REPLACE TRIGGER update_chat_sessions_updated_at
    BEFORE UPDATE 
    ON public.chat_sessions
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();







-- -- SEQUENCE: public.chat_sessions_id_seq

-- -- DROP SEQUENCE IF EXISTS public.chat_sessions_id_seq;

-- CREATE SEQUENCE IF NOT EXISTS public.chat_sessions_id_seq
--     INCREMENT 1
--     START 1
--     MINVALUE 1
--     MAXVALUE 2147483647
--     CACHE 1;

-- ALTER SEQUENCE public.chat_sessions_id_seq
--     OWNED BY public.chat_sessions.id;

-- ALTER SEQUENCE public.chat_sessions_id_seq
--     OWNER TO postgres;


-- -- Table: public.chat_sessions

-- -- DROP TABLE IF EXISTS public.chat_sessions;

-- CREATE TABLE IF NOT EXISTS public.chat_sessions
-- (
--     id integer NOT NULL DEFAULT nextval('chat_sessions_id_seq'::regclass),
--     session_id text COLLATE pg_catalog."default" NOT NULL,
--     user_ip inet,
--     session_status character varying(50) COLLATE pg_catalog."default" DEFAULT 'active'::character varying,
--     messages_count integer DEFAULT 0,
--     created_at timestamp with time zone DEFAULT now(),
--     updated_at timestamp with time zone DEFAULT now(),
--     CONSTRAINT chat_sessions_pkey PRIMARY KEY (session_id),
--     CONSTRAINT chat_sessions_session_status_check CHECK (session_status::text = ANY (ARRAY['active'::character varying, 'ended'::character varying]::text[]))
-- )

-- TABLESPACE pg_default;

-- ALTER TABLE IF EXISTS public.chat_sessions
--     OWNER to postgres;
-- -- Index: idx_chat_sessions_created_at

-- -- DROP INDEX IF EXISTS public.idx_chat_sessions_created_at;

-- CREATE INDEX IF NOT EXISTS idx_chat_sessions_created_at
--     ON public.chat_sessions USING btree
--     (created_at ASC NULLS LAST)
--     WITH (fillfactor=100, deduplicate_items=True)
--     TABLESPACE pg_default;
-- -- Index: idx_chat_sessions_status

-- -- DROP INDEX IF EXISTS public.idx_chat_sessions_status;

-- CREATE INDEX IF NOT EXISTS idx_chat_sessions_status
--     ON public.chat_sessions USING btree
--     (session_status COLLATE pg_catalog."default" ASC NULLS LAST)
--     WITH (fillfactor=100, deduplicate_items=True)
--     TABLESPACE pg_default;
-- -- Index: idx_chat_sessions_user_ip

-- -- DROP INDEX IF EXISTS public.idx_chat_sessions_user_ip;

-- CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_ip
--     ON public.chat_sessions USING btree
--     (user_ip ASC NULLS LAST)
--     WITH (fillfactor=100, deduplicate_items=True)
--     TABLESPACE pg_default;

-- -- Trigger: update_chat_sessions_updated_at

-- -- DROP TRIGGER IF EXISTS update_chat_sessions_updated_at ON public.chat_sessions;

-- CREATE OR REPLACE TRIGGER update_chat_sessions_updated_at
--     BEFORE UPDATE 
--     ON public.chat_sessions
--     FOR EACH ROW
--     EXECUTE FUNCTION public.update_updated_at_column();