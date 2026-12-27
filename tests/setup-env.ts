// Los tests usan siempre su propia base de datos: nunca la de desarrollo
process.env.NODE_ENV = 'test';
process.env.DB_NAME = process.env.TEST_DB_NAME || 'lifetime_cv_test';
