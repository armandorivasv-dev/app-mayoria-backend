import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/user.model.js';

const JWT_SECRET = process.env.JWT_SECRET ?? 'your-secret-key'; // Define en .env
const JWT_EXPIRES_IN = '7d'; // 7 días, ajustable

export class AuthService {
  static register = async ({ email, password, name }) => {
    try {
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) throw new Error('User already exists');

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await UserModel.create({ email, passwordHash, name });
      return user;
    } catch (error) {
      throw new Error(`Registration failed: ${error.message}`);
    }
  };

  static login = async ({ email, password }) => {
    try {
      const user = await UserModel.findByEmail(email);
      if (!user) throw new Error('Invalid credentials');

      const isValid = await bcrypt.compare(password, user.password_hash);
      if (!isValid) throw new Error('Invalid credentials');

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

      return { token, user: { id: user.id, email: user.email, name: user.name } };
    } catch (error) {
      throw new Error(`Login failed: ${error.message}`);
    }
  };

  static getUserById = async (id) => {
    try {
      const user = await UserModel.findById(id);
      if (!user) throw new Error('User not found');
      return user;
    } catch (error) {
      throw new Error(`Failed to get user: ${error.message}`);
    }
  };

  static verifyToken = (token) => {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  };
}
