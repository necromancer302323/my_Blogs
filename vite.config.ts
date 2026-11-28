import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { existsSync } from 'node:fs'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/**
 * Dev only: serves /api/* from the files in /api (the same handlers Vercel runs),
 * so `npm run dev` works end-to-end without the Vercel CLI.
 */
function localApi(): Plugin {
  return {
    name: 'local-vercel-api',
    apply: 'serve',
    configureServer(server) {
      Object.assign(process.env, loadEnv('development', process.cwd(), ''))
      server.middlewares.use('/api', async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const name = url.pathname.replace(/^\/|\/$/g, '')
        const file = `${process.cwd()}/api/${name}.ts`
        if (!/^[\w-]+$/.test(name) || !existsSync(file)) return next()

        const chunks: Buffer[] = []
        for await (const c of req) chunks.push(c as Buffer)
        const raw = Buffer.concat(chunks).toString()

        const vreq = Object.assign(req, {
          query: Object.fromEntries(url.searchParams),
          body: raw && req.headers['content-type']?.includes('json') ? JSON.parse(raw) : raw || undefined,
        })
        const vres = Object.assign(res, {
          status(code: number) {
            res.statusCode = code
            return vres
          },
          json(data: unknown) {
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(data))
            return vres
          },
        })
        try {
          const mod = await server.ssrLoadModule(file)
          await mod.default(vreq, vres)
        } catch (err) {
          server.config.logger.error(String(err))
          if (!res.headersSent) vres.status(500).json({ error: String(err) })
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApi()],
})
