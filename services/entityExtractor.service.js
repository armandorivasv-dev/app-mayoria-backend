import * as chrono from 'chrono-node';
import { ENTITY_EXTRACTOR_CONFIG } from '../config/entityExtractor.config.js';

export class EntityExtractorService {
  static config = ENTITY_EXTRACTOR_CONFIG;

  static parser = chrono.es.casual;

  static extractDateTime(text) {
    try {
      // Intentar extraer fecha/hora
      const results = this.parser.parse(text, { timezone: this.config.chrono.timezone });

      if (results.length === 0) {
        // Si no se encontró fecha/hora, establecer por defecto 1 hora después
        const defaultTime = new Date();
        defaultTime.setHours(defaultTime.getHours() + 1);
        return defaultTime;
      }

      // Obtener la primera fecha encontrada
      let scheduledTime = results[0].start.date();

      // Verificar que la fecha sea futura
      const now = new Date();
      if (scheduledTime <= now) {
        // Si la fecha es pasada o presente, ajustar según configuración
        const minFutureTimeMs = this.config.minimumFutureTime * 60 * 1000;
        scheduledTime = new Date(now.getTime() + minFutureTimeMs);
      }

      return scheduledTime;
    } catch (error) {
      console.error('Error extrayendo fecha/hora:', error);

      // En caso de error, devolver fecha por defecto (1 hora después)
      const defaultTime = new Date();
      defaultTime.setHours(defaultTime.getHours() + 1);
      return defaultTime;
    }
  }

  static extractTitle(text) {
    try {
      // Estrategia 1: Buscar después de palabras clave
      const reminderKeywords = [
        'recuérdame',
        'recuerdame',
        'recordar',
        'recordarme',
        'no olvidar',
        'alarma',
        'avísame',
        'avisame',
        'alerta',
        'notifícame',
        'notificame',
        'recordatorio',
      ];

      for (const keyword of reminderKeywords) {
        if (text.toLowerCase().includes(keyword)) {
          // Obtener el texto después de la palabra clave
          const parts = text.toLowerCase().split(keyword);
          if (parts.length > 1) {
            // Limpiar y extraer el título
            let title = parts[1].trim();

            // Eliminar referencias temporales del título
            const timeKeywords = [
              'hoy',
              'mañana',
              'pasado mañana',
              'próximo',
              'proximo',
              'lunes',
              'martes',
              'miércoles',
              'miercoles',
              'jueves',
              'viernes',
              'sábado',
              'sabado',
              'domingo',
              'a las',
              'en',
              'dentro de',
              'el día',
              'el dia',
            ];

            for (const timeKeyword of timeKeywords) {
              const timeIndex = title.indexOf(timeKeyword);
              if (timeIndex !== -1) {
                title = title.substring(0, timeIndex).trim();
              }
            }

            // Capitalizar primera letra
            if (title) {
              title = title.charAt(0).toUpperCase() + title.slice(1);

              // Añadir punto final si no tiene
              if (!title.endsWith('.') && !title.endsWith('!') && !title.endsWith('?')) {
                title += '.';
              }

              return title;
            }
          }
        }
      }

      // Estrategia 2: Usar las primeras palabras del mensaje
      const words = text.split(' ');
      if (words.length > 3) {
        const title = words.slice(0, 5).join(' ');
        return title.charAt(0).toUpperCase() + title.slice(1) + '...';
      }

      // Estrategia 3: Usar todo el mensaje si es corto
      if (text.length < 50) {
        return text;
      }

      // Fallback
      return 'Recordatorio';
    } catch (error) {
      console.error('Error extrayendo título:', error);
      return 'Recordatorio';
    }
  }

  static extractEntities(text) {
    const scheduledTime = this.extractDateTime(text);
    const title = this.extractTitle(text);

    return {
      title,
      description: text,
      scheduledTime,
    };
  }
}

// import * as chrono from 'chrono-node';
// import { ENTITY_EXTRACTOR_CONFIG } from '../config/entityExtractor.config.js';

// class EntityExtractorService {
//   constructor() {
//     this.config = ENTITY_EXTRACTOR_CONFIG;

//     // Configurar chrono para español
//     this.parser = chrono.es.casual;
//   }

//   extractDateTime(text) {
//     try {
//       // Intentar extraer fecha/hora
//       const results = this.parser.parse(text, { timezone: this.config.chrono.timezone });

//       if (results.length === 0) {
//         // Si no se encontró fecha/hora, establecer por defecto 1 hora después
//         const defaultTime = new Date();
//         defaultTime.setHours(defaultTime.getHours() + 1);
//         return defaultTime;
//       }

//       // Obtener la primera fecha encontrada
//       let scheduledTime = results[0].start.date();

//       // Verificar que la fecha sea futura
//       const now = new Date();
//       if (scheduledTime <= now) {
//         // Si la fecha es pasada o presente, ajustar según configuración
//         const minFutureTimeMs = this.config.minimumFutureTime * 60 * 1000;
//         scheduledTime = new Date(now.getTime() + minFutureTimeMs);
//       }

//       return scheduledTime;
//     } catch (error) {
//       console.error('Error extrayendo fecha/hora:', error);

//       // En caso de error, devolver fecha por defecto (1 hora después)
//       const defaultTime = new Date();
//       defaultTime.setHours(defaultTime.getHours() + 1);
//       return defaultTime;
//     }
//   }

//   extractTitle(text) {
//     try {
//       // Estrategia 1: Buscar después de palabras clave
//       const reminderKeywords = [
//         'recuérdame',
//         'recuerdame',
//         'recordar',
//         'recordarme',
//         'no olvidar',
//         'alarma',
//         'avísame',
//         'avisame',
//         'alerta',
//         'notifícame',
//         'notificame',
//         'recordatorio',
//       ];

//       for (const keyword of reminderKeywords) {
//         if (text.toLowerCase().includes(keyword)) {
//           // Obtener el texto después de la palabra clave
//           const parts = text.toLowerCase().split(keyword);
//           if (parts.length > 1) {
//             // Limpiar y extraer el título
//             let title = parts[1].trim();

//             // Eliminar referencias temporales del título
//             const timeKeywords = [
//               'hoy',
//               'mañana',
//               'pasado mañana',
//               'próximo',
//               'proximo',
//               'lunes',
//               'martes',
//               'miércoles',
//               'miercoles',
//               'jueves',
//               'viernes',
//               'sábado',
//               'sabado',
//               'domingo',
//               'a las',
//               'en',
//               'dentro de',
//               'el día',
//               'el dia',
//             ];

//             for (const timeKeyword of timeKeywords) {
//               const timeIndex = title.indexOf(timeKeyword);
//               if (timeIndex !== -1) {
//                 title = title.substring(0, timeIndex).trim();
//               }
//             }

//             // Capitalizar primera letra
//             if (title) {
//               title = title.charAt(0).toUpperCase() + title.slice(1);

//               // Añadir punto final si no tiene
//               if (!title.endsWith('.') && !title.endsWith('!') && !title.endsWith('?')) {
//                 title += '.';
//               }

//               return title;
//             }
//           }
//         }
//       }

//       // Estrategia 2: Usar las primeras palabras del mensaje
//       const words = text.split(' ');
//       if (words.length > 3) {
//         const title = words.slice(0, 5).join(' ');
//         return title.charAt(0).toUpperCase() + title.slice(1) + '...';
//       }

//       // Estrategia 3: Usar todo el mensaje si es corto
//       if (text.length < 50) {
//         return text;
//       }

//       // Fallback
//       return 'Recordatorio';
//     } catch (error) {
//       console.error('Error extrayendo título:', error);
//       return 'Recordatorio';
//     }
//   }

//   extractEntities(text) {
//     const scheduledTime = this.extractDateTime(text);
//     const title = this.extractTitle(text);

//     return {
//       title,
//       description: text,
//       scheduledTime,
//     };
//   }
// }

// export const entityExtractorService = new EntityExtractorService();
