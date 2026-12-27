import path from 'path';
import { DataSource } from 'typeorm';
import { env } from './env';

/** Única conexión del proyecto: la usan la aplicación, el CLI de TypeORM y los seeds. */
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: env.db.host,
  port: env.db.port,
  username: env.db.user,
  password: env.db.password,
  database: env.db.name,
  synchronize: false,
  logging: env.db.logging,
  entities: [path.join(__dirname, '../entities/**/*.{ts,js}')],
  migrations: [path.join(__dirname, '../migrations/**/*.{ts,js}')],
});
