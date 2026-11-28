// Fails the Vercel build early with a readable message when no database is connected.
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
if (!url) {
  console.error(`
  ✖ No database connection string found (DATABASE_URL / POSTGRES_URL).

    Fix: Vercel → your project → Storage → Create Database (Prisma Postgres or Neon)
         → Connect it to this project with all environments ticked → Redeploy.
`)
  process.exit(1)
}
if (url.startsWith('prisma+postgres://')) {
  console.error('\n  ✖ DATABASE_URL is a prisma+postgres:// (Accelerate) URL. Use the direct postgres:// URL instead.\n')
  process.exit(1)
}
console.log('✔ Database connection string found')
