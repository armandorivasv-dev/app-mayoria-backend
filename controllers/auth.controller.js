import { AuthService } from '../services/auth.service.js';

export const register = async (req, res, next) => {
  try {
    const { email, name, password } = req.body;
    const user = await AuthService.register({ email, name, password });
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const result = await AuthService.login(req.body);
    res.json({ user: result.user, token: result.token });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');

    res.json(req.user);
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    // Solo responder con mensaje - el frontend maneja localStorage
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};
