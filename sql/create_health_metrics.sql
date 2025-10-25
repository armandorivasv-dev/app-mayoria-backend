-- =================================================================
-- TABLA: health_metrics
-- Propósito: Guardar métricas de salud del usuario para monitoreo
-- =================================================================

-- 1. CREAR LA SECUENCIA PARA EL ID AUTOINCREMENTAL
CREATE SEQUENCE IF NOT EXISTS public.health_metrics_id_seq
    INCREMENT 1
    START 1
    MINVALUE 1
    MAXVALUE 2147483647
    CACHE 1;

-- 2. CREAR LA TABLA PRINCIPAL 'health_metrics'
CREATE TABLE IF NOT EXISTS public.health_metrics
(
    id integer NOT NULL DEFAULT nextval('health_metrics_id_seq'::regclass),
    user_id integer NOT NULL,
    symptom text COLLATE pg_catalog."default" NOT NULL,
    frequency integer DEFAULT 1,
    severity character varying(20) DEFAULT 'LOW',
    last_reported timestamp with time zone DEFAULT now(),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT health_metrics_pkey PRIMARY KEY (id),
    CONSTRAINT health_metrics_user_id_fkey FOREIGN KEY (user_id)
        REFERENCES public.users (id) MATCH SIMPLE
        ON UPDATE NO ACTION
        ON DELETE CASCADE
)
TABLESPACE pg_default;

-- 3. VINCULAR LA SECUENCIA A LA COLUMNA DE LA TABLA
ALTER SEQUENCE public.health_metrics_id_seq
    OWNED BY public.health_metrics.id;

-- 4. ASIGNAR PROPIETARIOS
ALTER TABLE IF EXISTS public.health_metrics
    OWNER to postgres;
ALTER SEQUENCE public.health_metrics_id_seq
    OWNER TO postgres;

-- 5. CREAR ÍNDICES PARA OPTIMIZAR CONSULTAS
CREATE INDEX IF NOT EXISTS idx_health_metrics_user_id
    ON public.health_metrics USING btree (user_id ASC NULLS LAST)
    WITH (fillfactor=100, deduplicate_items=True)
    TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_health_metrics_symptom
    ON public.health_metrics USING btree (symptom COLLATE pg_catalog."default" ASC NULLS LAST)
    WITH (fillfactor=100, deduplicate_items=True)
    TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_health_metrics_last_reported
    ON public.health_metrics USING btree (last_reported DESC NULLS LAST)
    WITH (fillfactor=100, deduplicate_items=True)
    TABLESPACE pg_default;

-- 6. CREAR TRIGGER PARA ACTUALIZAR updated_at
CREATE OR REPLACE TRIGGER update_health_metrics_updated_at
    BEFORE UPDATE 
    ON public.health_metrics
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();