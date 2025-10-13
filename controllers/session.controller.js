import { WSresponse } from '../libs/WSresponse.js';
import { SessionService } from '../services/session.service.js';

export const createSession = async (req, res, next) => {
  try {
    const { session_id } = req.body;
    const user_ip = req.clientIp ? req.clientIp.replace(/^::ffff:/, '') : null;
    const result = await SessionService.createSession({ session_id, user_ip });
    const response = new WSresponse(result, 'Sesión creada exitosamente');
    res.status(201).json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al crear sesión: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const getSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const result = await SessionService.getSessionById(sessionId);
    if (!result) {
      const errorResponse = new WSresponse(null, 'Sesión no encontrada', true, 404);
      return res.status(404).json(errorResponse);
    }
    const response = new WSresponse(result, 'Sesión obtenida exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al obtener sesión: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const getSessions = async (req, res, next) => {
  try {
    const {
      userIp: user_ip,
      page = 0,
      status: session_status,
      sort: sortBy = 'created_at',
      sortDir = 'desc',
      rowsPerPage = 10,
    } = req.query;

    const options = {
      filters: {
        user_ip: user_ip ?? null,
        session_status: session_status ?? null,
      },
      page: parseInt(page) ?? 0,
      rowsPerPage: parseInt(rowsPerPage) ?? 10,
      sortBy: sortBy ?? 'created_at',
      sortDir: sortDir ?? 'desc',
    };
    const result = await SessionService.getSessions(options);
    const response = new WSresponse(result, 'Sesiones obtenidas exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al obtener sesiones: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const getAllSessions = async (req, res, next) => {
  try {
    const result = await SessionService.getAllSessions();
    const response = new WSresponse(result, 'Todas las sesiones obtenidas exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al obtener todas las sesiones: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const getRecent5Sessions = async (req, res, next) => {
  try {
    const result = await SessionService.getRecent5Sessions();
    const response = new WSresponse(result, 'Últimas 5 sesiones obtenidas exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al obtener últimas 5 sesiones: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const countAllSessions = async (req, res, next) => {
  try {
    const result = await SessionService.countAllSessions();
    const response = new WSresponse(result, 'Conteo de sesiones obtenido exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al contar sesiones: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const getSessionsCountByMonth = async (req, res, next) => {
  try {
    const result = await SessionService.getSessionsCountByMonth();
    const response = new WSresponse(result, 'Conteo de sesiones por mes obtenido exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al obtener conteo por mes: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const updateSessionStatus = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { status } = req.body;
    const result = await SessionService.updateSessionStatus(sessionId, status);
    const response = new WSresponse(result, 'Estado de sesión actualizado exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al actualizar estado de sesión: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

// import { SessionService } from '../services/session.service.js';

// export const createSession = async (req, res, next) => {
//   try {
//     const { session_id } = req.body;
//     const user_ip = req.clientIp ? req.clientIp.replace(/^::ffff:/, '') : null;
//     const result = await SessionService.createSession({ session_id, user_ip });
//     res.status(201).json(result);
//   } catch (error) {
//     next(error);
//   }
// };

// export const getSession = async (req, res, next) => {
//   try {
//     const { sessionId } = req.params;
//     const result = await SessionService.getSessionById(sessionId);
//     if (!result) {
//       return res.status(404).json({ error: 'Sesión no encontrada.' });
//     }
//     res.json(result);
//   } catch (error) {
//     next(error);
//   }
// };

// export const getSessions = async (req, res, next) => {
//   try {
//     const {
//       userIp: user_ip,
//       page = 0,
//       status: session_status,
//       sort: sortBy = 'created_at',
//       sortDir = 'desc',
//       rowsPerPage = 10,
//     } = req.query;

//     const options = {
//       filters: {
//         user_ip: user_ip ?? null,
//         session_status: session_status ?? null,
//       },
//       page: parseInt(page) ?? 0,
//       rowsPerPage: parseInt(rowsPerPage) ?? 10,
//       sortBy: sortBy ?? 'created_at',
//       sortDir: sortDir ?? 'desc',
//     };
//     const result = await SessionService.getSessions(options);
//     res.json(result);
//   } catch (error) {
//     next(error);
//   }
// };

// export const getAllSessions = async (req, res, next) => {
//   try {
//     const result = await SessionService.getAllSessions();
//     res.json(result);
//   } catch (error) {
//     next(error);
//   }
// };

// export const getRecent5Sessions = async (req, res, next) => {
//   try {
//     const result = await SessionService.getRecent5Sessions();
//     res.json(result);
//   } catch (error) {
//     next(error);
//   }
// };

// export const countAllSessions = async (req, res, next) => {
//   try {
//     const result = await SessionService.countAllSessions();
//     res.json(result);
//   } catch (error) {
//     next(error);
//   }
// };

// export const getSessionsCountByMonth = async (req, res, next) => {
//   try {
//     const result = await SessionService.getSessionsCountByMonth();
//     res.json(result);
//   } catch (error) {
//     next(error);
//   }
// };

// export const updateSessionStatus = async (req, res, next) => {
//   try {
//     const { sessionId } = req.params;
//     const { status } = req.body;
//     const result = await SessionService.updateSessionStatus(sessionId, status);
//     res.json(result);
//   } catch (error) {
//     next(error);
//   }
// };
