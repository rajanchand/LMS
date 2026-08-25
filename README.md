# Rajanodes Technologies LMS

Corporate learning platform for Rajanodes Technologies — courses, quizzes, certificates, automations, and compliance reporting.

## Stack

- Next.js 16 (App Router) + React 19
- Prisma 7 + PostgreSQL 16
- Auth.js (credentials)
- Redis (rate limiting; falls back to in-memory if unset)
- Nodemailer SMTP (or console in development)
- Docker Compose for production

## Local development

```bash
# Start Postgres + Redis
docker compose -f docker-compose.dev.yml up -d

cp .env.example .env
# DATABASE_URL=postgresql://postgres:postgrespassword@localhost:5432/company_lms
# REDIS_URL=redis://:devredis@localhost:6379
# AUTH_SECRET=$(openssl rand -base64 32)

npm install
npx prisma generate
npx prisma db push
npm run db:seed   # optional demo data (blocked in production unless ALLOW_PRODUCTION_SEED=true)

npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo admin (after seed): `alex@rajanodes.com` / `Admin123!`

## Production (Docker)

```bash
cp .env.example .env
# Fill POSTGRES_PASSWORD, AUTH_SECRET, CRON_SECRET, REDIS_PASSWORD, NEXTAUTH_URL
# For real email: EMAIL_PROVIDER=smtp and SMTP_HOST / SMTP_USER / SMTP_PASSWORD

docker compose up -d --build
```

Containers: `rajanodes-lms-app`, `rajanodes-lms-postgres`, `rajanodes-lms-redis`.

App: `http://localhost:3000` (or `APP_PORT`). Health: `GET /api/health`.

Entrypoint runs `prisma migrate deploy` when migrations exist; otherwise `db push`. Prefer adding migrations for production.

### Cron

Schedule an external job (GitHub Actions, crontab, Kubernetes CronJob) to hit:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://your-host/api/cron
# or: curl -H "x-cron-secret: $CRON_SECRET" https://your-host/api/cron
```

Query-string secrets (`?secret=`) are not accepted.

### Email

| `EMAIL_PROVIDER` | Behavior |
|------------------|----------|
| `console` (default) | Logs messages to stdout |
| `smtp` | Sends via Nodemailer using `SMTP_*` or company settings |

## CI

GitHub Actions runs lint → Prisma generate → typecheck → build on `main` and PRs.
