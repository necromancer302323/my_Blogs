import type { VercelRequest } from '@vercel/node'
import { createHash, timingSafeEqual } from 'node:crypto'

const sha256 = (s: string) => createHash('sha256').update(s).digest()

/** True when the request carries `Authorization: Bearer <ADMIN_PASSWORD>`. */
export function isAdmin(req: VercelRequest) {
  const expected = process.env.ADMIN_PASSWORD
  if (!expected) return false
  const header = req.headers.authorization ?? ''
  const given = header.startsWith('Bearer ') ? header.slice(7) : ''
  return timingSafeEqual(sha256(given), sha256(expected))
}

/** Slows down password guessing. */
export const penalty = () => new Promise((r) => setTimeout(r, 800))
