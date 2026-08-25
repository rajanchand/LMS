# Rajanodes Technologies LMS

Corporate learning platform for Rajanodes Technologies — courses, quizzes, certificates, automations, and compliance reporting.

## Stack

- Next.js 16 (App Router) + React 19
- Prisma 7 + PostgreSQL 16
- Auth.js (credentials)
- Docker Compose for production

## Local development

```bash
# Start Postgres + Redis
docker compose -f docker-compose.dev.yml up -d

cp .env.example .env
# Set DATABASE_URL to:
# postgresql://postgres:postgrespassword@localhost:5432/company_lms
# Generate AUTH_SECRET: openssl rand -base64 32

npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts   # optional demo data

npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production (Docker)

```bash
cp .env.example .env
# Fill POSTGRES_PASSWORD, AUTH_SECRET, CRON_SECRET, REDIS_PASSWORD, NEXTAUTH_URL

docker compose up -d --build
```

App: `http://localhost:3000` (or `APP_PORT`).

### Cron

```bash
curl -H "Authorization: Bearer \$CRON_SECRET" https://your-host/api/cron
```
