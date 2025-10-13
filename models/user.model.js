import { executeQuery } from '../config/database.js';

export class UserModel {
  static create = async ({ email, passwordHash, name }) => {
    const query = `
      INSERT INTO users (email, password_hash, name)
      VALUES ($1, $2, $3)
      RETURNING id, email, name, created_at;
    `;
    try {
      const rows = await executeQuery(query, [email, passwordHash, name]);
      return rows[0]; // Devuelve el primer resultado (usuario creado)
    } catch (error) {
      throw new Error(`Failed to create user: ${error.message}`);
    }
  };

  static findByEmail = async (email) => {
    const query = 'SELECT * FROM users WHERE email = $1';
    try {
      const rows = await executeQuery(query, [email]);
      return rows[0] ?? null; // Devuelve el usuario o null si no existe
    } catch (error) {
      throw new Error(`Failed to find user by email: ${error.message}`);
    }
  };

  static findById = async (id) => {
    const query = 'SELECT id, email, name, created_at FROM users WHERE id = $1';
    try {
      const rows = await executeQuery(query, [id]);
      return rows[0] ?? null; // Devuelve el usuario o null si no existe
    } catch (error) {
      throw new Error(`Failed to find user by ID: ${error.message}`);
    }
  };
}
