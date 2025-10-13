import { WSresponse } from '../libs/WSresponse.js';
import { MessageService } from '../services/message.service.js';

export const createMessage = async (req, res, next) => {
  try {
    const { session_id, user_question, system_response, system_response_time } = req.body;
    const result = await MessageService.createMessage({
      session_id,
      user_question,
      system_response,
      system_response_time,
    });
    const response = new WSresponse(result, 'Mensaje creado exitosamente');
    res.status(201).json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al crear mensaje: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const getMessages = async (req, res, next) => {
  try {
    const {
      userQuestion: user_question,
      page = 0,
      status: session_status,
      sort: sortBy = 'created_at',
      sortDir = 'desc',
      rowsPerPage = 10,
    } = req.query;

    const options = {
      filters: {
        user_question: user_question ?? null,
        session_status: session_status ?? null,
      },
      page: parseInt(page) ?? 0,
      rowsPerPage: parseInt(rowsPerPage) ?? 10,
      sortBy: sortBy ?? 'created_at',
      sortDir: sortDir ?? 'desc',
    };
    const result = await MessageService.getMessages(options);
    const response = new WSresponse(result, 'Mensajes obtenidos exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al obtener mensajes: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const getAllMessages = async (req, res, next) => {
  try {
    const result = await MessageService.getAllMessages();
    const response = new WSresponse(result, 'Todos los mensajes obtenidos exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al obtener todos los mensajes: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const getRecent5Messages = async (req, res, next) => {
  try {
    const result = await MessageService.getRecent5Messages();
    const response = new WSresponse(result, 'Últimos 5 mensajes obtenidos exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al obtener últimos 5 mensajes: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const countAllMessages = async (req, res, next) => {
  try {
    const result = await MessageService.countAllMessages();
    const response = new WSresponse(result, 'Conteo de mensajes obtenido exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al contar mensajes: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const getMessagesCountByMonth = async (req, res, next) => {
  try {
    const result = await MessageService.getMessagesCountByMonth();
    const response = new WSresponse(result, 'Conteo de mensajes por mes obtenido exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al obtener conteo por mes: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const getMessagesBySession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const messages = await MessageService.getMessagesBySession(sessionId);
    const response = new WSresponse(messages, 'Mensajes por sesión obtenidos exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al obtener mensajes por sesión: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};
