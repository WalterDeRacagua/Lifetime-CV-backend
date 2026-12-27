import { randomBytes } from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

const requiredInProduction = (name: string): string | undefined => {
  if (isProduction && !process.env[name]) throw new Error(`Missing required environment variable ${name}`);
  return process.env[name];
};

/**
 * Nunca se firma con un valor conocido: este código es público. Fuera de producción, si falta,
 * se inventa uno en cada arranque.
 */
const secret = (name: string): string => {
  const value = requiredInProduction(name) || randomBytes(32).toString('hex');
  if (value.length < 32) throw new Error(`${name} must have 32 characters or more: openssl rand -hex 32`);
  return value;
};

export const env = {
  isProduction,
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:4200',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || 'postgres',
    password: requiredInProduction('DB_PASSWORD') || 'postgres',
    name: process.env.DB_NAME || 'lifetime_cv',
    logging: process.env.TYPEORM_LOGGING === 'true',
  },
  jwt: {
    accessSecret: secret('JWT_SECRET'),
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    notifyTo: process.env.CONTACT_NOTIFY_TO,
  },
  github: {
    token: process.env.GITHUB_TOKEN,
  },
};
