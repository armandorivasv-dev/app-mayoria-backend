-- Limpiar tabla chat_messages
DELETE FROM chat_messages;

-- Limpiar tabla chat_sessions
DELETE FROM chat_sessions;

-- Limpiar tabla reminders
DELETE FROM reminders;

-- Limpiar tabla health_metrics (si ya existe)
DELETE FROM health_metrics;

DELETE FROM diet_tracking;

-- Resetear secuencias
ALTER SEQUENCE chat_messages_id_seq RESTART WITH 1;
ALTER SEQUENCE chat_sessions_id_seq RESTART WITH 1;
ALTER SEQUENCE reminders_id_seq RESTART WITH 1;
ALTER SEQUENCE health_metrics_id_seq RESTART WITH 1;
ALTER SEQUENCE diet_tracking_id_seq RESTART WITH 1;