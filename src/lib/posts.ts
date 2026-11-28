import { useEffect, useState } from 'react'

export type PostSummary = {
  slug: string
  title: string
  date: string // YYYY-MM-DD
  description: string | null
  github: string | null
}

export type Post = PostSummary & { body: string }
export type Neighbour = { slug: string; title: string } | null
export type PostPage = { post: Post; newer: Neighbour; older: Neighbour }

// In-memory cache so moving back and forth between pages is instant.
const cache = new Map<string, unknown>()

export class NotFoundError extends Error {}

async function getJSON<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (res.status === 404) throw new NotFoundError()
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.json() as Promise<T>
}

export function invalidatePosts() {
  cache.clear()
}

type State<T> = { data?: T; error?: Error; loading: boolean }

function useCachedFetch<T>(url: string): State<T> {
  const [state, setState] = useState<State<T>>(() =>
    cache.has(url) ? { data: cache.get(url) as T, loading: false } : { loading: true },
  )

  useEffect(() => {
    let cancelled = false
    if (cache.has(url)) {
      setState({ data: cache.get(url) as T, loading: false })
    } else {
      setState({ loading: true })
    }
    // Always revalidate in the background.
    getJSON<T>(url)
      .then((data) => {
        cache.set(url, data)
        if (!cancelled) setState({ data, loading: false })
      })
      .catch((error: Error) => {
        if (!cancelled && !cache.has(url)) setState({ error, loading: false })
      })
    return () => {
      cancelled = true
    }
  }, [url])

  return state
}

export const usePosts = () => useCachedFetch<PostSummary[]>('/api/posts')
export const usePost = (slug: string) => useCachedFetch<PostPage>(`/api/posts?slug=${encodeURIComponent(slug)}`)
export const fetchPost = (slug: string) => getJSON<PostPage>(`/api/posts?slug=${encodeURIComponent(slug)}`)

export function formatDate(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function readingTime(body: string) {
  const words = body.trim().split(/\s+/).length
  return Math.max(1, Math.round(words / 220))
}
