import type { VercelRequest, VercelResponse } from '@vercel/node'
import { isAdmin, penalty } from './_lib/auth.js'
import { prisma } from './_lib/db.js'

/**
 * GET    /api/posts               → list of posts (no bodies), newest first   [public]
 * GET    /api/posts?slug=abc      → one post + its newer/older neighbours     [public]
 * POST   /api/posts               → create, or update when `originalSlug` set [admin]
 * DELETE /api/posts?slug=abc      → delete a post                             [admin]
 */

const summary = { slug: true, title: true, date: true, description: true, github: true } as const

const toDay = (d: Date) => d.toISOString().slice(0, 10)
const serialize = <T extends { date: Date }>(p: T) => ({ ...p, date: toDay(p.date) })

const oneLine = (s: unknown) => String(s ?? '').replace(/[\r\n]+/g, ' ').trim()

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

const queryParam = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method === 'GET') return await read(req, res)

    if (req.method === 'POST' || req.method === 'DELETE') {
      res.setHeader('Cache-Control', 'no-store')
      if (!isAdmin(req)) {
        await penalty()
        return res.status(401).json({ error: 'Wrong password.' })
      }
      return req.method === 'POST' ? await save(req, res) : await remove(req, res)
    }

    res.setHeader('Allow', 'GET, POST, DELETE')
    return res.status(405).json({ error: 'Method not allowed.' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Something went wrong on the server.' })
  }
}

async function read(req: VercelRequest, res: VercelResponse) {
  // Short CDN cache so the database isn't hit on every visit; edits show up within seconds.
  res.setHeader('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=60')
  const slug = queryParam(req.query.slug)
  const order = [{ date: 'desc' as const }, { id: 'desc' as const }]

  if (!slug) {
    const posts = await prisma.post.findMany({ select: summary, orderBy: order })
    return res.status(200).json(posts.map(serialize))
  }

  const post = await prisma.post.findUnique({
    where: { slug },
    select: { ...summary, id: true, body: true },
  })
  if (!post) return res.status(404).json({ error: 'Post not found.' })

  // Neighbours in the same order as the list (date desc, id desc).
  const [newer, older] = await Promise.all([
    prisma.post.findFirst({
      where: { OR: [{ date: { gt: post.date } }, { date: post.date, id: { gt: post.id } }] },
      orderBy: [{ date: 'asc' }, { id: 'asc' }],
      select: { slug: true, title: true },
    }),
    prisma.post.findFirst({
      where: { OR: [{ date: { lt: post.date } }, { date: post.date, id: { lt: post.id } }] },
      orderBy: order,
      select: { slug: true, title: true },
    }),
  ])

  const { id: _id, ...rest } = post
  return res.status(200).json({ post: serialize(rest), newer, older })
}

async function save(req: VercelRequest, res: VercelResponse) {
  const input = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) ?? {}
  const title = oneLine(input.title)
  const date = oneLine(input.date)
  const description = oneLine(input.description) || null
  const github = oneLine(input.github) || null
  const body = String(input.body ?? '').trim()
  const originalSlug = oneLine(input.originalSlug)
  // Editing keeps the existing URL even if the title changes.
  const slug = slugify(oneLine(input.slug) || originalSlug || title)

  if (!title) return res.status(400).json({ error: 'Title is required.' })
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)))
    return res.status(400).json({ error: 'Date must be YYYY-MM-DD.' })
  if (!slug) return res.status(400).json({ error: 'Could not make a URL slug from the title.' })
  if (github && !/^https:\/\/github\.com\/[\w.-]+(\/[\w.-]+)?\/?$/.test(github))
    return res.status(400).json({ error: 'GitHub link must look like https://github.com/owner/repo' })
  if (!body) return res.status(400).json({ error: 'Post body is empty.' })

  const data = { slug, title, date: new Date(`${date}T00:00:00Z`), description, github, body }

  const clash = await prisma.post.findUnique({ where: { slug }, select: { slug: true } })
  if (clash && clash.slug !== originalSlug)
    return res.status(409).json({ error: `A post with the URL "/blog/${slug}" already exists. Change the title or slug.` })

  if (originalSlug) {
    const updated = await prisma.post.update({ where: { slug: originalSlug }, data }).catch(() => null)
    if (!updated) return res.status(404).json({ error: 'The post you were editing no longer exists.' })
    return res.status(200).json({ slug: updated.slug, updated: true })
  }

  const created = await prisma.post.create({ data })
  return res.status(201).json({ slug: created.slug, updated: false })
}

async function remove(req: VercelRequest, res: VercelResponse) {
  const slug = queryParam(req.query.slug)
  const deleted = await prisma.post.delete({ where: { slug } }).catch(() => null)
  if (!deleted) return res.status(404).json({ error: 'Post not found.' })
  return res.status(200).json({ ok: true })
}
