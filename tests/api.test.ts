import 'reflect-metadata';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import app from '../src/app';
import { AppDataSource } from '../src/config/database';
import { ContactMessage } from '../src/entities/contact-message.entity';
import { Session } from '../src/entities/session.entity';
import { User } from '../src/entities/user.entity';
import { purgeExpired } from '../src/services/retention.service';

const api = '/api/v1';
const credentials = { email: 'admin@test.dev', password: 'una-clave-de-prueba' };
let token = '';
let cookie = '';
const auth = (): [string, string] => ['Authorization', `Bearer ${token}`];

beforeAll(async () => {
  await AppDataSource.initialize();
  await AppDataSource.dropDatabase();
  await AppDataSource.runMigrations();
  await AppDataSource.getRepository(User).save({
    email: credentials.email,
    password: await bcrypt.hash(credentials.password, 4),
    name: 'Admin',
  });
  const login = await request(app).post(`${api}/auth/login`).send(credentials).expect(200);
  token = login.body.data.accessToken;
  cookie = login.headers['set-cookie'][0];
});

afterAll(() => AppDataSource.destroy());

test('las migraciones dejan el esquema igual que las entidades', async () => {
  const pending = await AppDataSource.driver.createSchemaBuilder().log();
  expect(pending.upQueries.map(({ query }) => query)).toEqual([]);
});

describe('autenticación', () => {
  test('mismo 401 con usuario desconocido y con contraseña errónea', async () => {
    const unknown = await request(app).post(`${api}/auth/login`).send({ email: 'x@test.dev', password: 'x' }).expect(401);
    const wrong = await request(app).post(`${api}/auth/login`).send({ email: credentials.email, password: 'x' }).expect(401);
    expect(unknown.body).toEqual(wrong.body);
  });

  test('datos mal formados devuelven 400', () => request(app).post(`${api}/auth/login`).send({ email: 'no' }).expect(400));

  test('la sesión va en una cookie que JavaScript no puede leer, y no en la respuesta', async () => {
    expect(cookie).toMatch(/^lcv_session=[\w-]{43};.*HttpOnly; SameSite=Strict$/);
    const { body } = await request(app).post(`${api}/auth/login`).send(credentials).expect(200);
    expect(Object.keys(body.data).sort()).toEqual(['accessToken', 'user']);
  });

  test('la cookie da un token de acceso que funciona', async () => {
    const { body } = await request(app).post(`${api}/auth/refresh`).set('Cookie', cookie).expect(200);
    await request(app).get(`${api}/auth/me`).set('Authorization', `Bearer ${body.data.accessToken}`).expect(200);
  });

  test('sin cookie, o con una inventada, no hay token de acceso', async () => {
    await request(app).post(`${api}/auth/refresh`).expect(401);
    await request(app).post(`${api}/auth/refresh`).set('Cookie', 'lcv_session=inventada').expect(401);
  });

  test('al cerrar sesión, la misma cookie deja de servir', async () => {
    const login = await request(app).post(`${api}/auth/login`).send(credentials).expect(200);
    const mine = login.headers['set-cookie'][0];
    await request(app).post(`${api}/auth/refresh`).set('Cookie', mine).expect(200);
    await request(app).post(`${api}/auth/logout`).set('Cookie', mine).expect(204);
    await request(app).post(`${api}/auth/refresh`).set('Cookie', mine).expect(401);
    await request(app).post(`${api}/auth/refresh`).set('Cookie', cookie).expect(200);
  });

  test('un token firmado con la antigua clave de desarrollo no entra', async () => {
    const forged = jwt.sign({ userId: 1, email: credentials.email }, 'dev-only-jwt_secret');
    await request(app).get(`${api}/contact`).set('Authorization', `Bearer ${forged}`).expect(401);
  });

  test.each(['experiences', 'projects', 'skills', 'education'])('escribir en %s exige sesión', async (path) => {
    await request(app).post(`${api}/${path}`).send({}).expect(401);
    await request(app).put(`${api}/${path}/1`).send({}).expect(401);
    await request(app)
      .put(`${api}/${path}/order`)
      .send({ ids: [1] })
      .expect(401);
    await request(app).delete(`${api}/${path}/1`).expect(401);
  });
});

describe('contenido', () => {
  const job = { company: 'ACME', position: 'Dev', description: 'Cosas', startDate: '2022-01-01', endDate: '2023-01-01' };

  test('crear, editar, vaciar un campo y borrar', async () => {
    const created = await request(app)
      .post(`${api}/experiences`)
      .set(...auth())
      .send({ ...job, id: 999, hacked: true, translations: { en: { position: 'Dev', nope: 'x' }, xx: { position: 'x' } } })
      .expect(201);
    const { id, translations } = created.body.data;
    expect(id).not.toBe(999);
    expect(created.body.data).not.toHaveProperty('hacked');
    expect(translations).toEqual({ en: { position: 'Dev' } });

    const updated = await request(app)
      .put(`${api}/experiences/${id}`)
      .set(...auth())
      .send({ endDate: null, isCurrent: true })
      .expect(200);
    expect(updated.body.data).toMatchObject({ company: 'ACME', endDate: null, isCurrent: true });

    await request(app)
      .delete(`${api}/experiences/${id}`)
      .set(...auth())
      .expect(204);
    await request(app).get(`${api}/experiences/${id}`).expect(404);
  });

  test('un id que no es número devuelve 400', () => request(app).get(`${api}/skills/abc`).expect(400));

  test('rechaza enlaces que no sean http(s)', () =>
    request(app)
      .post(`${api}/projects`)
      .set(...auth())
      .send({ name: 'P', description: 'd', technologies: ['Angular'], demoUrl: 'javascript:alert(1)' })
      .expect(400));

  test('los borradores no se ven sin sesión', async () => {
    const draft = await request(app)
      .post(`${api}/projects`)
      .set(...auth())
      .send({ name: 'Borrador', description: 'd', technologies: ['Angular', 'Node.js'], published: false })
      .expect(201);
    const { id } = draft.body.data;
    expect((await request(app).get(`${api}/projects`).expect(200)).body.data).toEqual([]);
    await request(app).get(`${api}/projects/${id}`).expect(404);
    await request(app).get(`${api}/projects/all`).expect(401);
    const all = await request(app)
      .get(`${api}/projects/all`)
      .set(...auth())
      .expect(200);
    expect(all.body.data[0]).toMatchObject({ name: 'Borrador', technologies: ['Angular', 'Node.js'] });
  });

  test('reordenar', async () => {
    const ids: number[] = [];
    for (const name of ['A', 'B', 'C']) {
      const { body } = await request(app)
        .post(`${api}/skills`)
        .set(...auth())
        .send({ name, category: 'Backend', level: 3 })
        .expect(201);
      ids.push(body.data.id);
    }
    const { body } = await request(app)
      .put(`${api}/skills/order`)
      .set(...auth())
      .send({ ids: ids.reverse() })
      .expect(200);
    expect(body.data.map(({ name }: { name: string }) => name)).toEqual(['C', 'B', 'A']);
  });

  test('una habilidad personal guarda su dibujo y su ejemplo, y un proyecto dónde se hizo', async () => {
    const skill = { name: 'Curiosidad', category: 'Personal', icon: 'curiosity', example: 'Aprendí Solidity para el TFG' };
    const saved = await request(app)
      .post(`${api}/skills`)
      .set(...auth())
      .send({ ...skill, translations: { en: { example: 'I learnt Solidity' } } })
      .expect(201);
    expect(saved.body.data).toMatchObject(skill);
    expect(saved.body.data.translations.en.example).toBe('I learnt Solidity');
    const project = { name: 'TFG', description: 'Pagos', technologies: ['Java'] };
    const send = (kind: string) =>
      request(app)
        .post(`${api}/projects`)
        .set(...auth())
        .send({ ...project, kind });
    expect((await send('university').expect(201)).body.data.kind).toBe('university');
    await send('otro').expect(400);
  });

  test('el perfil se crea y se actualiza', async () => {
    await request(app).get(`${api}/profile`).expect(404);
    const profile = { fullName: 'Ada', headline: 'Dev', intro: 'Hola', about: 'Más', email: 'ada@test.dev' };
    await request(app)
      .put(`${api}/profile`)
      .set(...auth())
      .send(profile)
      .expect(200);
    await request(app)
      .put(`${api}/profile`)
      .set(...auth())
      .send({ headline: 'Lead' })
      .expect(200);
    const { body } = await request(app).get(`${api}/profile`).expect(200);
    expect(body.data).toMatchObject({ fullName: 'Ada', headline: 'Lead' });
  });
});

describe('contacto y visitas', () => {
  test('el mensaje llega al panel y cuenta como no leído hasta abrirlo', async () => {
    const message = { name: 'Ada', email: 'ada@test.dev', subject: 'Hola', message: 'Tengo un proyecto' };
    await request(app)
      .post(`${api}/contact`)
      .send({ ...message, message: 'corto' })
      .expect(400);
    await request(app)
      .post(`${api}/contact`)
      .send({ ...message, isRead: true })
      .expect(201);
    await request(app).get(`${api}/contact`).expect(401);

    const { body } = await request(app)
      .get(`${api}/contact`)
      .set(...auth())
      .expect(200);
    expect(body.data).toHaveLength(1);
    expect(body.data[0]).toMatchObject({ ...message, isRead: false });
    expect(
      (
        await request(app)
          .get(`${api}/analytics/stats`)
          .set(...auth())
      ).body.data.unreadMessages,
    ).toBe(1);

    await request(app)
      .patch(`${api}/contact/${body.data[0].id}/read`)
      .set(...auth())
      .send({ isRead: true })
      .expect(200);
    expect(
      (
        await request(app)
          .get(`${api}/analytics/stats`)
          .set(...auth())
      ).body.data.unreadMessages,
    ).toBe(0);
  });

  test('las visitas se cuentan por día, página e idioma', async () => {
    await request(app).post(`${api}/analytics/visit`).send({ path: 'home', language: 'es' }).expect(204);
    await request(app).post(`${api}/analytics/visit`).send({ path: 'home', language: 'en' }).expect(204);
    await request(app).post(`${api}/analytics/visit`).send({ path: '/otra', language: 'es' }).expect(400);
    const { data } = (
      await request(app)
        .get(`${api}/analytics/stats`)
        .set(...auth())
        .expect(200)
    ).body;
    expect(data).toMatchObject({ totalVisits: 2, visitsLast30Days: 2, byPath: [{ path: 'home', visits: 2 }] });
    expect(data.byDay).toHaveLength(30);
    expect(data.byDay.at(-1).visits).toBe(2);
  });

  test('el formulario se limita a 5 envíos por hora', async () => {
    let status = 0;
    for (let i = 0; i < 6; i++) status = (await request(app).post(`${api}/contact`).send({})).status;
    expect(status).toBe(429);
  });
});

test('se borran los mensajes de más de 12 meses y las sesiones caducadas', async () => {
  const messages = AppDataSource.getRepository(ContactMessage);
  const sessions = AppDataSource.getRepository(Session);
  const message = { name: 'Ada', email: 'ada@test.dev', subject: 'Hola', message: 'Un mensaje de prueba' };
  const monthsAgo = (months: number): Date => {
    const date = new Date();
    date.setMonth(date.getMonth() - months);
    return date;
  };
  const old = await messages.save({ ...message, createdAt: monthsAgo(13) });
  const recent = await messages.save({ ...message, createdAt: monthsAgo(11) });
  const user = await AppDataSource.getRepository(User).findOneByOrFail({ email: credentials.email });
  const expired = await sessions.save({ tokenHash: 'caducada', user, expiresAt: monthsAgo(1) });
  const open = await sessions.countBy({ user: { id: user.id } });

  await purgeExpired();

  expect(await messages.existsBy({ id: old.id })).toBe(false);
  expect(await messages.existsBy({ id: recent.id })).toBe(true);
  expect(await sessions.existsBy({ id: expired.id })).toBe(false);
  expect(await sessions.countBy({ user: { id: user.id } })).toBe(open - 1);
});
