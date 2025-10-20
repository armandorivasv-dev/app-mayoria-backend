-- =================================================================
-- SCRIPT PARA CREAR LA TABLA 'public.chat_messages' Y SUS OBJETOS
-- =================================================================

-- 1. CREAR LA SECUENCIA PARA EL ID AUTOINCREMENTAL
-- Esta secuencia se usará para la clave primaria de la tabla 'chat_messages'.
CREATE SEQUENCE IF NOT EXISTS public.chat_messages_id_seq
    INCREMENT 1
    START 1
    MINVALUE 1
    MAXVALUE 2147483647
    CACHE 1;

-- 2. CREAR LA TABLA PRINCIPAL 'chat_messages'
-- La tabla define una clave foránea que apunta a 'public.chat_sessions'.
CREATE TABLE IF NOT EXISTS public.chat_messages
(
    id integer NOT NULL DEFAULT nextval('chat_messages_id_seq'::regclass),
    session_id text COLLATE pg_catalog."default" NOT NULL,
    user_question text COLLATE pg_catalog."default",
    system_response text COLLATE pg_catalog."default",
    system_response_time integer,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT chat_messages_pkey PRIMARY KEY (id),
    CONSTRAINT chat_messages_session_id_fkey FOREIGN KEY (session_id)
        REFERENCES public.chat_sessions (session_id) MATCH SIMPLE
        ON UPDATE NO ACTION
        ON DELETE CASCADE
)
TABLESPACE pg_default;

-- 3. VINCULAR LA SECUENCIA A LA COLUMNA DE LA TABLA
-- Establece la propiedad de la secuencia a la columna 'id', asegurando consistencia.
ALTER SEQUENCE public.chat_messages_id_seq
    OWNED BY public.chat_messages.id;

-- 4. ASIGNAR PROPIETARIOS (BUENA PRÁCTICA)
ALTER TABLE IF EXISTS public.chat_messages
    OWNER to postgres;
ALTER SEQUENCE public.chat_messages_id_seq
    OWNER TO postgres;

-- 5. CREAR LOS ÍNDICES PARA OPTIMIZAR LAS CONSULTAS
-- Se crean índices para las columnas usadas frecuentemente en búsquedas y ordenamientos.
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at
    ON public.chat_messages USING btree (created_at ASC NULLS LAST)
    WITH (fillfactor=100, deduplicate_items=True)
    TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id
    ON public.chat_messages USING btree (session_id COLLATE pg_catalog."default" ASC NULLS LAST)
    WITH (fillfactor=100, deduplicate_items=True)
    TABLESPACE pg_default;

-- Este índice GIN está optimizado para búsquedas de texto completo en español.
CREATE INDEX IF NOT EXISTS idx_chat_messages_user_question
    ON public.chat_messages USING gin (to_tsvector('spanish'::regconfig, user_question))
    WITH (fastupdate=True, gin_pending_list_limit=4194304)
    TABLESPACE pg_default;

-- 6. CREAR EL TRIGGER PARA ACTUALIZAR LA FECHA DE MODIFICACIÓN
-- IMPORTANTE: La función 'public.update_updated_at_column()' debe existir previamente en la base de datos.
CREATE OR REPLACE TRIGGER update_chat_messages_updated_at
    BEFORE UPDATE 
    ON public.chat_messages
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();



-- -- SEQUENCE: public.chat_messages_id_seq

-- -- DROP SEQUENCE IF EXISTS public.chat_messages_id_seq;

-- CREATE SEQUENCE IF NOT EXISTS public.chat_messages_id_seq
--     INCREMENT 1
--     START 1
--     MINVALUE 1
--     MAXVALUE 2147483647
--     CACHE 1;

-- ALTER SEQUENCE public.chat_messages_id_seq
--     OWNED BY public.chat_messages.id;

-- ALTER SEQUENCE public.chat_messages_id_seq
--     OWNER TO postgres;




-- -- Table: public.chat_messages

-- -- DROP TABLE IF EXISTS public.chat_messages;

-- CREATE TABLE IF NOT EXISTS public.chat_messages
-- (
--     id integer NOT NULL DEFAULT nextval('chat_messages_id_seq'::regclass),
--     session_id text COLLATE pg_catalog."default" NOT NULL,
--     user_question text COLLATE pg_catalog."default",
--     system_response text COLLATE pg_catalog."default",
--     system_response_time integer,
--     created_at timestamp with time zone DEFAULT now(),
--     updated_at timestamp with time zone DEFAULT now(),
--     CONSTRAINT chat_messages_pkey PRIMARY KEY (id),
--     CONSTRAINT chat_messages_session_id_fkey FOREIGN KEY (session_id)
--         REFERENCES public.chat_sessions (session_id) MATCH SIMPLE
--         ON UPDATE NO ACTION
--         ON DELETE CASCADE
-- )

-- TABLESPACE pg_default;

-- ALTER TABLE IF EXISTS public.chat_messages
--     OWNER to postgres;
-- -- Index: idx_chat_messages_created_at

-- -- DROP INDEX IF EXISTS public.idx_chat_messages_created_at;

-- CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at
--     ON public.chat_messages USING btree
--     (created_at ASC NULLS LAST)
--     WITH (fillfactor=100, deduplicate_items=True)
--     TABLESPACE pg_default;
-- -- Index: idx_chat_messages_session_id

-- -- DROP INDEX IF EXISTS public.idx_chat_messages_session_id;

-- CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id
--     ON public.chat_messages USING btree
--     (session_id COLLATE pg_catalog."default" ASC NULLS LAST)
--     WITH (fillfactor=100, deduplicate_items=True)
--     TABLESPACE pg_default;
-- -- Index: idx_chat_messages_user_question

-- -- DROP INDEX IF EXISTS public.idx_chat_messages_user_question;

-- CREATE INDEX IF NOT EXISTS idx_chat_messages_user_question
--     ON public.chat_messages USING gin
--     (to_tsvector('spanish'::regconfig, user_question))
--     WITH (fastupdate=True, gin_pending_list_limit=4194304)
--     TABLESPACE pg_default;

-- -- Trigger: update_chat_messages_updated_at

-- -- DROP TRIGGER IF EXISTS update_chat_messages_updated_at ON public.chat_messages;

-- CREATE OR REPLACE TRIGGER update_chat_messages_updated_at
--     BEFORE UPDATE 
--     ON public.chat_messages
--     FOR EACH ROW
--     EXECUTE FUNCTION public.update_updated_at_column();