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

- Set `NODE_ENV=production`. `JWT_SECRET` (32 characters or more) and `DB_PASSWORD` are required: the API does not start without them.
- The site and the API must share a domain, such as `mydomain.com` and `api.mydomain.com`, and use HTTPS. Otherwise the browser does not send the session cookie.
- Contact messages are deleted after 12 months. Copies sent by email are yours to delete.
- The request log does not keep the IP. Check what your hosting provider keeps.
- With `SMTP_HOST` and `CONTACT_NOTIFY_TO`, each message is also sent by email.
- `npm run build && npm start`.

## Tests

```bash
docker compose exec postgres createdb -U postgres lifetime_cv_test
npm test
```

They run against PostgreSQL in a separate database, `lifetime_cv_test`, which is emptied every time. MIT [license](LICENSE).
