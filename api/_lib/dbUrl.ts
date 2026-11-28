/**
 * Finds the Postgres connection string. Vercel's database integrations name it
 * differently (DATABASE_URL, POSTGRES_URL, or with a custom prefix like STORAGE_DATABASE_URL).
 */
export function findDatabaseUrl(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const direct = (v?: string) => (v && /^postgres(ql)?:\/\//.test(v) ? v : undefined)
  const preferred = ['DATABASE_URL', 'POSTGRES_URL', 'DATABASE_URL_UNPOOLED', 'POSTGRES_URL_NON_POOLING']
  for (const key of preferred) if (direct(env[key])) return env[key]
  for (const [key, value] of Object.entries(env))
    if (/(DATABASE_URL|POSTGRES_URL)$/.test(key) && direct(value)) return value
  return undefined
}
