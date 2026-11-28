import type { VercelRequest, VercelResponse } from '@vercel/node'
import { isAdmin, penalty } from './_lib/auth.js'

// GET /api/auth — "is my password right?" check for the /admin login screen.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: 'ADMIN_PASSWORD is not set on the server.' })
  if (!isAdmin(req)) {
    await penalty()
    return res.status(401).json({ error: 'Wrong password.' })
  }
  return res.status(200).json({ ok: true })
}
