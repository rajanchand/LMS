#!/bin/sh
set -e

echo "[entrypoint] Waiting for database..."
i=0
until node -e "
const { Client } = require('pg');
const c = new Client({ connectionString: process.env.DATABASE_URL });
c.connect().then(() => c.end()).catch((e) => { console.error(e.message); process.exit(1); });
" 2>/dev/null; do
  i=$((i + 1))
  if [ "$i" -gt 60 ]; then
    echo "[entrypoint] Database not ready after 60s"
    exit 1
  fi
  sleep 1
done

# Prefer migrations when present; fall back to db push for greenfield deploys
if [ -d "./prisma/migrations" ] && [ "$(ls -A ./prisma/migrations 2>/dev/null)" ]; then
  echo "[entrypoint] Running prisma migrate deploy..."
  npx prisma migrate deploy
else
  echo "[entrypoint] No migrations found — applying schema with db push..."
  npx prisma db push --skip-generate
fi

echo "[entrypoint] Starting app..."
exec "$@"
