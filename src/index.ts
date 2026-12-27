import 'reflect-metadata';
import app from './app';
import { AppDataSource } from './config/database';
import { env } from './config/env';

const startServer = async (): Promise<void> => {
  await AppDataSource.initialize();
  const server = app.listen(env.port, () => {
    console.log(`Lifetime CV API: http://localhost:${env.port} (${env.nodeEnv})`);
    console.log(`Docs: http://localhost:${env.port}/api-docs`);
  });

  const shutdown = (): void => {
    server.close(() => {
      AppDataSource.destroy().finally(() => process.exit(0));
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
};

startServer().catch((error) => {
  console.error('Error starting server:', error);
  process.exit(1);
});
