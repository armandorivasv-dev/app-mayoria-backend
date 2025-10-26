import { WSresponse } from '../libs/WSresponse.js';
import { HealthMetricsModel } from '../models/healthMetrics.model.js';

export const countAllSymptoms = async (req, res, next) => {
  try {
    const result = await HealthMetricsModel.countAllSymptoms();
    const response = new WSresponse(result, 'Conteo de síntomas obtenido exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al contar síntomas: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const getRecent5Symptoms = async (req, res, next) => {
  try {
    const result = await HealthMetricsModel.getRecent5Symptoms();
    const response = new WSresponse(result, 'Últimos 5 síntomas obtenidos exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al obtener últimos síntomas: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};
