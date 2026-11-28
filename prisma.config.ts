import 'dotenv/config'
import { defineConfig } from 'prisma/config'
import { findDatabaseUrl } from './api/_lib/dbUrl.ts'

const url = findDatabaseUrl()

// On Vercel a missing database must fail loudly instead of falling back to the placeholder.
if (!url && process.env.VERCEL) {
  const names = Object.keys(process.env).filter((k) => /DATABASE|POSTGRES|PRISMA/.test(k))
  throw new Error(
    [
      'No Postgres connection string found (looked for DATABASE_URL / POSTGRES_URL / *_DATABASE_URL).',
      `Database-looking env vars present: ${names.length ? names.join(', ') : 'none'}.`,
      'Fix: Vercel → project → Storage → connect a Postgres database to this project (all environments), then redeploy.',
    ].join('\n'),
  )
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Placeholder lets `prisma generate` run locally without a database (e.g. fresh clones).
    url: url ?? 'postgresql://placeholder:placeholder@localhost:5432/placeholder',
  },
})
