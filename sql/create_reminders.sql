-- =================================================================
-- SCRIPT PARA CREAR LA TABLA 'public.reminders' Y SUS OBJETOS
-- =================================================================

-- 1. CREAR LA SECUENCIA PARA EL ID AUTOINCREMENTAL
-- Generará los valores para la clave primaria de la tabla 'reminders'.
CREATE SEQUENCE IF NOT EXISTS public.reminders_id_seq
    INCREMENT 1
    START 1
    MINVALUE 1
    MAXVALUE 2147483647
    CACHE 1;

-- 2. CREAR LA TABLA PRINCIPAL 'reminders'
-- La tabla se define con una referencia a la secuencia creada y una clave foránea a 'chat_sessions'.
CREATE TABLE IF NOT EXISTS public.reminders
(
    id integer NOT NULL DEFAULT nextval('reminders_id_seq'::regclass),
    session_id character varying(255) COLLATE pg_catalog."default",
    title character varying(255) COLLATE pg_catalog."default" NOT NULL,
    description text COLLATE pg_catalog."default",
    scheduled_time timestamp with time zone NOT NULL,
    status character varying(50) COLLATE pg_catalog."default" DEFAULT 'pending'::character varying,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT reminders_pkey PRIMARY KEY (id),
    CONSTRAINT reminders_session_id_fkey FOREIGN KEY (session_id)
        REFERENCES public.chat_sessions (session_id) MATCH SIMPLE
        ON UPDATE NO ACTION
        ON DELETE NO ACTION
)
TABLESPACE pg_default;

-- 3. VINCULAR LA SECUENCIA A LA COLUMNA DE LA TABLA
-- Establece la propiedad de la secuencia a la columna 'id' para mantener la integridad referencial.
ALTER SEQUENCE public.reminders_id_seq
    OWNED BY public.reminders.id;

-- 4. ASIGNAR PROPIETARIOS (BUENA PRÁCTICA)
ALTER TABLE IF EXISTS public.reminders
    OWNER to postgres;
ALTER SEQUENCE public.reminders_id_seq
    OWNER TO postgres;

-- 5. CREAR LOS ÍNDICES PARA OPTIMIZAR EL RENDIMIENTO DE LAS CONSULTAS
CREATE INDEX IF NOT EXISTS idx_reminders_session_id
    ON public.reminders USING btree (session_id COLLATE pg_catalog."default" ASC NULLS LAST)
    WITH (fillfactor=100, deduplicate_items=True)
    TABLESPACE pg_default;

-- Índice compuesto para búsquedas comunes por estado y fecha programada.
CREATE INDEX IF NOT EXISTS idx_reminders_status_time
    ON public.reminders USING btree (status COLLATE pg_catalog."default" ASC NULLS LAST, scheduled_time ASC NULLS LAST)
    WITH (fillfactor=100, deduplicate_items=True)
    TABLESPACE pg_default;


    




-- -- Crear la tabla de recordatorios
-- CREATE TABLE IF NOT EXISTS reminders (
--   id SERIAL PRIMARY KEY,
--   session_id VARCHAR(255) REFERENCES chat_sessions(session_id),
--   title VARCHAR(255) NOT NULL,
--   description TEXT,
--   scheduled_time TIMESTAMP WITH TIME ZONE NOT NULL,
--   status VARCHAR(50) DEFAULT 'pending',
--   created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
--   updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
-- );

-- -- Índices para mejorar el rendimiento
-- CREATE INDEX IF NOT EXISTS idx_reminders_session_id ON reminders(session_id);
-- CREATE INDEX IF NOT EXISTS idx_reminders_status_time ON reminders(status, scheduled_time);

-- -- Script copiado desde pgAdmin


-- -- SEQUENCE: public.reminders_id_seq

-- -- DROP SEQUENCE IF EXISTS public.reminders_id_seq;

-- CREATE SEQUENCE IF NOT EXISTS public.reminders_id_seq
--     INCREMENT 1
--     START 1
--     MINVALUE 1
--     MAXVALUE 2147483647
--     CACHE 1;

-- ALTER SEQUENCE public.reminders_id_seq
--     OWNED BY public.reminders.id;

-- ALTER SEQUENCE public.reminders_id_seq
--     OWNER TO postgres;



-- -- Table: public.reminders

-- -- DROP TABLE IF EXISTS public.reminders;

-- CREATE TABLE IF NOT EXISTS public.reminders
-- (
--     id integer NOT NULL DEFAULT nextval('reminders_id_seq'::regclass),
--     session_id character varying(255) COLLATE pg_catalog."default",
--     title character varying(255) COLLATE pg_catalog."default" NOT NULL,
--     description text COLLATE pg_catalog."default",
--     scheduled_time timestamp with time zone NOT NULL,
--     status character varying(50) COLLATE pg_catalog."default" DEFAULT 'pending'::character varying,
--     created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
--     updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
--     CONSTRAINT reminders_pkey PRIMARY KEY (id),
--     CONSTRAINT reminders_session_id_fkey FOREIGN KEY (session_id)
--         REFERENCES public.chat_sessions (session_id) MATCH SIMPLE
--         ON UPDATE NO ACTION
--         ON DELETE NO ACTION
-- )

-- TABLESPACE pg_default;

-- ALTER TABLE IF EXISTS public.reminders
--     OWNER to postgres;
-- -- Index: idx_reminders_session_id

-- -- DROP INDEX IF EXISTS public.idx_reminders_session_id;

-- CREATE INDEX IF NOT EXISTS idx_reminders_session_id
--     ON public.reminders USING btree
--     (session_id COLLATE pg_catalog."default" ASC NULLS LAST)
--     WITH (fillfactor=100, deduplicate_items=True)
--     TABLESPACE pg_default;
-- -- Index: idx_reminders_status_time

-- -- DROP INDEX IF EXISTS public.idx_reminders_status_time;

-- CREATE INDEX IF NOT EXISTS idx_reminders_status_time
--     ON public.reminders USING btree
--     (status COLLATE pg_catalog."default" ASC NULLS LAST, scheduled_time ASC NULLS LAST)
--     WITH (fillfactor=100, deduplicate_items=True)
--     TABLESPACE pg_default;