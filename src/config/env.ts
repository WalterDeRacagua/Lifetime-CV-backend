import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

/** En producción un secreto ausente es un error de arranque: nunca se firma con un valor conocido. */
const secret = (name: string): string => {
  const value = process.env[name];
  if (value) return value;
  if (isProduction) throw new Error(`Missing required environment variable ${name}`);
  return `dev-only-${name.toLowerCase()}`;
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
    password: process.env.DB_PASSWORD || 'postgres',
    name: process.env.DB_NAME || 'lifetime_cv',
    logging: process.env.TYPEORM_LOGGING === 'true',
  },
  jwt: {
    accessSecret: secret('JWT_SECRET'),
    refreshSecret: secret('JWT_REFRESH_SECRET'),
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
