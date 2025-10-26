import { WSresponse } from '../libs/WSresponse.js';
import { DietTrackingModel } from '../models/dietTracking.model.js';

export const countAllFoods = async (req, res, next) => {
  try {
    const result = await DietTrackingModel.countAllFoods();
    const response = new WSresponse(result, 'Conteo de alimentos obtenido exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al contar alimentos: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};

export const getRecent5Foods = async (req, res, next) => {
  try {
    const result = await DietTrackingModel.getRecent5Foods();
    const response = new WSresponse(result, 'Últimos 5 alimentos obtenidos exitosamente');
    res.json(response);
  } catch (error) {
    const errorResponse = new WSresponse(null, `Error al obtener últimos alimentos: ${error.message}`, true, 500);
    res.status(500).json(errorResponse);
  }
};
