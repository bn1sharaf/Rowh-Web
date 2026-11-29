#!/bin/sh
# Production entrypoint: prepare the database, seed once, create the first admin, start.
set -e
npx prisma db push --skip-generate
node prisma/seed.mjs
if [ -n "$ADMIN_EMAIL" ] && [ -n "$ADMIN_PASSWORD" ]; then
  node scripts/create-admin.mjs "$ADMIN_EMAIL" "${ADMIN_NAME:-مالكة روح}" "$ADMIN_PASSWORD" OWNER --if-missing
fi
mkdir -p "${UPLOAD_DIR:-./uploads}"
exec npx next start -p "${PORT:-3000}"
