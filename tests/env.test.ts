const load = (variables: Record<string, string | undefined>): { jwt: { accessSecret: string } } => {
  const before = process.env;
  process.env = { ...before, JWT_SECRET: '', DB_PASSWORD: '', ...variables };
  try {
    let env!: { jwt: { accessSecret: string } };
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      ({ env } = require('../src/config/env'));
    });
    return env;
  } finally {
    process.env = before;
  }
};
const strong = 'a'.repeat(64);

test('en producción no arranca sin clave de firma ni contraseña de la base de datos', () => {
  expect(() => load({ NODE_ENV: 'production', DB_PASSWORD: 'x' })).toThrow('JWT_SECRET');
  expect(() => load({ NODE_ENV: 'production', JWT_SECRET: strong })).toThrow('DB_PASSWORD');
  expect(load({ NODE_ENV: 'production', DB_PASSWORD: 'x', JWT_SECRET: strong }).jwt.accessSecret).toBe(strong);
});

test('fuera de producción, sin clave, usa una distinta en cada arranque', () => {
  const first = load({ NODE_ENV: undefined }).jwt.accessSecret;
  expect(first).toHaveLength(64);
  expect(load({ NODE_ENV: undefined }).jwt.accessSecret).not.toBe(first);
});

test('una clave corta no se acepta', () => {
  expect(() => load({ NODE_ENV: 'development', JWT_SECRET: 'corta' })).toThrow('32 characters');
});
