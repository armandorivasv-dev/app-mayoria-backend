import { Server } from 'socket.io';

export class WebSocketService {
  static io = null;
  static userSessions = new Map(); // Mapeo de sessionId a socketId

  static initialize(server) {
    this.io = new Server(server, {
      cors: {
        origin: process.env.NODE_ENV === 'production' ? ['https://app-mayoria.vercel.app'] : ['http://localhost:3000'],
        methods: ['GET', 'POST'],
        credentials: true,
      },
    });

    this.io.on('connection', (socket) => {
      console.log('Cliente conectado:', socket.id);

      // Registrar sesión del usuario
      socket.on('register_session', (sessionId) => {
        if (sessionId) {
          this.userSessions.set(sessionId, socket.id);
          socket.join(`session_${sessionId}`);
          console.log(`Sesión ${sessionId} registrada con socket ${socket.id}`);
        }
      });

      // Limpiar al desconectar
      socket.on('disconnect', () => {
        for (const [sessionId, socketId] of this.userSessions.entries()) {
          if (socketId === socket.id) {
            this.userSessions.delete(sessionId);
            console.log(`Sesión ${sessionId} desconectada`);
          }
        }
      });
    });

    console.log('Servicio WebSocket inicializado');
  }

  static sendReminderNotification(sessionId, reminder, message, audioUrl) {
    if (!this.io) {
      console.error('WebSocket no inicializado');
      return;
    }

    // Enviar a la sala específica de la sesión
    this.io.to(`session_${sessionId}`).emit('reminder_notification', {
      reminder,
      message,
      audioUrl,
    });

    console.log(`Notificación enviada a sesión ${sessionId}`);
  }
}
// import { Server } from 'socket.io';

// class WebSocketService {
//   constructor() {
//     this.io = null;
//     this.userSessions = new Map(); // Mapeo de sessionId a socketId
//   }

//   initialize(server) {
//     this.io = new Server(server, {
//       cors: {
//         origin: process.env.NODE_ENV === 'production' ? ['https://app-mayoria.vercel.app'] : ['http://localhost:3000'],
//         methods: ['GET', 'POST'],
//         credentials: true,
//       },
//     });

//     this.io.on('connection', (socket) => {
//       console.log('Cliente conectado:', socket.id);

//       // Registrar sesión del usuario
//       socket.on('register_session', (sessionId) => {
//         if (sessionId) {
//           this.userSessions.set(sessionId, socket.id);
//           socket.join(`session_${sessionId}`);
//           console.log(`Sesión ${sessionId} registrada con socket ${socket.id}`);
//         }
//       });

//       // Limpiar al desconectar
//       socket.on('disconnect', () => {
//         for (const [sessionId, socketId] of this.userSessions.entries()) {
//           if (socketId === socket.id) {
//             this.userSessions.delete(sessionId);
//             console.log(`Sesión ${sessionId} desconectada`);
//           }
//         }
//       });
//     });

//     console.log('Servicio WebSocket inicializado');
//   }

//   sendReminderNotification(sessionId, reminder, message, audioUrl) {
//     if (!this.io) {
//       console.error('WebSocket no inicializado');
//       return;
//     }

//     // Enviar a la sala específica de la sesión
//     this.io.to(`session_${sessionId}`).emit('reminder_notification', {
//       reminder,
//       message,
//       audioUrl,
//     });

//     console.log(`Notificación enviada a sesión ${sessionId}`);
//   }
// }

// export const webSocketService = new WebSocketService();
