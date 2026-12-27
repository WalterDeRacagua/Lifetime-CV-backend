import compression from 'compression';
import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { openApiDocument } from './config/openapi';
import { apiLimiter } from './middlewares/rate-limit.middleware';
import analyticsRoutes from './routes/analytics.routes';
import authRoutes from './routes/auth.routes';
import contactMessageRoutes from './routes/contact-message.routes';
import contentRoutes from './routes/content.routes';

const app: Application = express();

// Detrás de un proxy (Render, Railway, Nginx...) la IP real llega en X-Forwarded-For: la necesita el rate limit
if (env.isProduction) app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: env.frontendUrl, credentials: true }));
app.use(compression());
app.use(express.json({ limit: '100kb' }));
// Sin IP ni navegador: el registro no identifica a quien visita la web
if (env.nodeEnv !== 'test') app.use(morgan(env.isProduction ? ':date[iso] :method :url :status :response-time ms' : 'dev'));

app.get('/health', (_request: Request, response: Response) => {
  response.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

app.use('/api/v1', apiLimiter);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/contact', contactMessageRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1', contentRoutes);

app.use((request: Request, response: Response) => {
  response.status(404).json({ status: 'error', message: 'Route not found', path: request.path });
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((error: Error & { statusCode?: number }, _request: Request, response: Response, _next: NextFunction) => {
  const statusCode = error.statusCode ?? 500;
  if (statusCode >= 500) console.error(error);
  // Los fallos internos no se cuentan fuera: el detalle queda en el log
  response.status(statusCode).json({ status: 'error', message: statusCode === 500 ? 'Internal server error' : error.message });
});

export default app;
