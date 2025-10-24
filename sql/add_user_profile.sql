-- Agregar columna JSON a tabla users para guardar perfil del usuario
-- Esta columna almacenará información como edad, condiciones médicas, medicamentos, etc.
ALTER TABLE users ADD COLUMN IF NOT EXISTS user_profile JSONB DEFAULT '{}';

-- Crear índice para búsquedas rápidas en el JSON
-- Esto mejora el rendimiento cuando buscamos usuarios por características del perfil
CREATE INDEX IF NOT EXISTS idx_user_profile ON users USING GIN (user_profile);

-- Agregar columna a reminders para guardar el mensaje humanizado
-- Esto es para FASE 3, pero lo hacemos aquí para no tener múltiples migraciones
ALTER TABLE reminders ADD COLUMN IF NOT EXISTS humanized_message TEXT;