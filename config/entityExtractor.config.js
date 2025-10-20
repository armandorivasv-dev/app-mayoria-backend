export const ENTITY_EXTRACTOR_CONFIG = {
  // Configuración para chrono-node
  chrono: {
    // Idioma preferido para la extracción de fechas
    locale: 'es',

    // Zona horaria por defecto
    timezone: 'America/Santiago', // Ajusta según tu ubicación

    // Formato de fecha preferido
    dateFormat: 'DD/MM/YYYY',

    // Formato de hora preferido
    timeFormat: 'HH:mm',
  },

  // Tiempo mínimo en el futuro para un recordatorio (en minutos)
  // Evita crear recordatorios para el pasado o muy inmediatos
  minimumFutureTime: 5,
};
