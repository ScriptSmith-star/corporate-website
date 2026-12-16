#!/bin/sh
set -e
mkdir -p data/uploads
if [ ! -f data/app.db ]; then
  echo "First boot — creating schema and seeding demo content..."
  ./node_modules/.bin/drizzle-kit push
  ./node_modules/.bin/tsx scripts/seed.ts
fi
exec node ./node_modules/next/dist/bin/next start -p 3000
