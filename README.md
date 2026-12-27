# Lifetime CV · Backend

English | [Español](README.es.md)

REST API for [Lifetime-CV-frontend](https://github.com/WalterDeRacagua/Lifetime-CV-frontend): it stores the CV content in four languages, the contact messages and the visits.

## Run it

You need Node.js 18 or later and Docker (or your own PostgreSQL 16).

```bash
npm install
cp .env.example .env      # fill in ADMIN_EMAIL and ADMIN_PASSWORD
docker compose up -d      # database
npm run migration:run     # tables
npm run seed              # panel user and initial content
npm run dev               # http://localhost:3000
```

The seed can be repeated: it only fills in what is empty. The API docs are at http://localhost:3000/api-docs.

## In production

- `JWT_SECRET` and `JWT_REFRESH_SECRET` are required: the API does not start without them.
- With `SMTP_HOST` and `CONTACT_NOTIFY_TO`, each message is also sent by email.
- `npm run build && npm start`.

## Tests

```bash
docker compose exec postgres createdb -U postgres lifetime_cv_test
npm test
```

They run against PostgreSQL in a separate database, `lifetime_cv_test`, which is emptied every time. MIT [license](LICENSE).
