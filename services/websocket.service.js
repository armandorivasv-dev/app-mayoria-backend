import { Server } from 'socket.io';

export class WebSocketService {
  static io = null;
  static userSessions = new Map();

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

      socket.on('register_session', (sessionId) => {
        if (sessionId) {
          this.userSessions.set(sessionId, socket.id);
          socket.join(`session_${sessionId}`);
          console.log(`Sesión ${sessionId} registrada con socket ${socket.id}`);
        }
      });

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

    this.io.to(`session_${sessionId}`).emit('reminder_notification', {
      reminder,
      message,
      audioUrl,
    });
  }
}
