import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import requestIp from 'request-ip';
import cookieParser from 'cookie-parser';
import routes from './routes/index.js';
import { errorHandler } from './middleware/error.middleware.js';
import path from 'path';

const app = express();

const corsOptions = {
  origin: ['http://localhost:3000', 'https://app-infochat.vercel.app'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'Cookie',
    'Cache-Control',
    'Pragma',
    'Expires',
    'Surrogate-Control',
  ],
  exposedHeaders: ['set-cookie'],
};

app.use(helmet());
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(requestIp.mw());
app.use(express.json());
app.use(cookieParser());

// Servir archivos estáticos desde el directorio public
app.use(express.static(path.join(process.cwd(), 'public')));

app.use('/api', routes);

app.use(errorHandler);

export default app;
