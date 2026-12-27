# Lifetime CV · Backend

[English](README.md) | Español

API REST de [Lifetime-CV-frontend](https://github.com/WalterDeRacagua/Lifetime-CV-frontend): guarda el contenido del CV en cuatro idiomas, los mensajes de contacto y las visitas.

## Ponerlo en marcha

Necesitas Node.js 18 o superior y Docker (o un PostgreSQL 16 propio).

```bash
npm install
cp .env.example .env      # rellena ADMIN_EMAIL y ADMIN_PASSWORD
docker compose up -d      # base de datos
npm run migration:run     # tablas
npm run seed              # usuario del panel y contenido inicial
npm run dev               # http://localhost:3000
```

El seed se puede repetir: solo rellena lo que está vacío. La documentación de la API está en http://localhost:3000/api-docs.

## Rutas

Todas empiezan por `/api/v1`. Leer es público; escribir exige sesión.

| Ruta | Qué hace |
| --- | --- |
| `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me` | Sesión: token de 15 minutos y renovación de 7 días |
| `GET, PUT /profile` | Perfil |
| `/experiences`, `/projects`, `/skills`, `/education` | Listar, crear, editar, borrar y ordenar (`PUT /…/order`) |
| `GET /projects/all` | Proyectos con borradores (privado) |
| `POST /contact` | Enviar un mensaje, 5 por hora y visitante |
| `GET /contact`, `PATCH /contact/:id/read`, `DELETE /contact/:id` | Mensajes (privado) |
| `POST /analytics/visit` | Contar una visita: solo página e idioma, sin datos personales |
| `GET /analytics/stats` | Visitas y mensajes sin leer (privado) |
| `GET /analytics/github` | Últimos repositorios, guardados una hora |

## En producción

- `JWT_SECRET` y `JWT_REFRESH_SECRET` son obligatorios: sin ellos la API no arranca.
- Con `SMTP_HOST` y `CONTACT_NOTIFY_TO`, cada mensaje llega también por correo.
- `npm run build && npm start`.

## Tests

```bash
docker compose exec postgres createdb -U postgres lifetime_cv_test
npm test
```

Se ejecutan contra PostgreSQL en una base de datos propia, `lifetime_cv_test`, que se vacía cada vez.

Hecho con Express, TypeORM y PostgreSQL. Licencia [MIT](LICENSE).
