import pkg from 'pg';
const { Pool } = pkg;

// Constantes descriptivas
const DEFAULT_HOST = 'localhost';
const DEFAULT_PORT = 5433;
const DEFAULT_DATABASE = 'mayoriadb';
const DEFAULT_USER = 'postgres';
const DEFAULT_PASSWORD = 'password123';
const MAX_CONNECTIONS = 20;
const IDLE_TIMEOUT = 30000;
const CONNECTION_TIMEOUT = 2000;

const pool = new Pool({
  host: process.env.DB_HOST ?? DEFAULT_HOST,
  port: process.env.DB_PORT ?? DEFAULT_PORT,
  database: process.env.DB_NAME ?? DEFAULT_DATABASE,
  user: process.env.DB_USER ?? DEFAULT_USER,
  password: process.env.DB_PASSWORD ?? DEFAULT_PASSWORD,
  max: MAX_CONNECTIONS,
  idleTimeoutMillis: IDLE_TIMEOUT,
  connectionTimeoutMillis: CONNECTION_TIMEOUT,
});

// Clase de error personalizada para DB
class DatabaseError extends Error {
  constructor(message, originalError) {
    super(message);
    this.name = 'DatabaseError';
    this.originalError = originalError;
  }
}

export const executeQuery = async (query, params = []) => {
  const client = await pool.connect();
  try {
    const result = await client.query(query, params);
    return result.rows; // Devuelve solo los datos en éxito
  } catch (error) {
    console.error('Database query error:', error);
    throw new DatabaseError(`Query failed: ${error.message}`, error); // Lanza error en lugar de devolver objeto
  } finally {
    client.release();
  }
};

export default pool;
