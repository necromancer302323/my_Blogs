import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Markdown from '../components/Markdown'
import RepoLink from '../components/RepoLink'
import { fetchPost, invalidatePosts, usePosts } from '../lib/posts'

const TOKEN_KEY = 'blog-admin-password'
const DRAFT_KEY = 'blog-admin-draft'

type Draft = {
  originalSlug: string // empty = new post; otherwise the post being edited
  title: string
  date: string
  description: string
  github: string
  body: string
}

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const emptyDraft = (): Draft => ({
  originalSlug: '',
  title: '',
  date: today(),
  description: '',
  github: '',
  body: '',
})

const input =
  'w-full rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:border-neutral-500 focus:outline-none'
const label = 'mb-1.5 block font-mono text-xs text-neutral-500'

export default function Admin() {
  const [password, setPassword] = useState(() => sessionStorage.getItem(TOKEN_KEY) ?? '')
  const [authed, setAuthed] = useState(false)

  // Keep /admin out of search engines.
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  return authed ? (
    <Editor
      password={password}
      onLogout={() => {
        sessionStorage.removeItem(TOKEN_KEY)
        setPassword('')
        setAuthed(false)
      }}
    />
  ) : (
    <Login
      initial={password}
      onSuccess={(pw) => {
        sessionStorage.setItem(TOKEN_KEY, pw)
        setPassword(pw)
        setAuthed(true)
      }}
    />
  )
}

function Login({ initial, onSuccess }: { initial: string; onSuccess: (pw: string) => void }) {
  const [pw, setPw] = useState(initial)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const check = async (value: string) => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/auth', { headers: { Authorization: `Bearer ${value}` } })
      if (res.ok) return onSuccess(value)
      const data = await res.json().catch(() => ({}))
      setError(data.error ?? `Login failed (${res.status}).`)
    } catch {
      setError('Could not reach the server. (The API only runs on Vercel or with `vercel dev`.)')
    } finally {
      setLoading(false)
    }
  }

  // Auto sign in if this tab already has the password.
  useEffect(() => {
    if (initial) check(initial)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (pw) check(pw)
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm py-16">
      <h1 className="text-2xl font-bold text-white">Editor</h1>
      <p className="mt-2 text-sm text-neutral-500">This page is private.</p>
      <input
        type="password"
        autoFocus
        autoComplete="current-password"
        placeholder="Password"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
        className={`${input} mt-6`}
      />
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={loading || !pw}
        className="mt-4 w-full rounded-md bg-white px-4 py-2 text-sm font-medium text-black disabled:opacity-40"
      >
        {loading ? 'Checking…' : 'Sign in'}
      </button>
    </form>
  )
}

function Editor({ password, onLogout }: { password: string; onLogout: () => void }) {
  const [draft, setDraft] = useState<Draft>(() => {
    try {
      return { ...emptyDraft(), ...JSON.parse(localStorage.getItem(DRAFT_KEY) ?? '{}') }
    } catch {
      return emptyDraft()
    }
  })
  const [tab, setTab] = useState<'write' | 'preview'>('write')
  const [status, setStatus] = useState<{ kind: 'idle' | 'saving' | 'ok' | 'error'; message?: string; url?: string }>({
    kind: 'idle',
  })
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  // Autosave the draft locally so nothing is lost on refresh.
  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
  }, [draft])

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }))

  const { data: posts } = usePosts()
  const [loadingPost, setLoadingPost] = useState(false)

  const loadPost = async (slug: string) => {
    setStatus({ kind: 'idle' })
    if (!slug) return setDraft(emptyDraft())
    setLoadingPost(true)
    try {
      const { post } = await fetchPost(slug)
      setDraft({
        originalSlug: post.slug,
        title: post.title,
        date: post.date,
        description: post.description ?? '',
        github: post.github ?? '',
        body: post.body,
      })
    } catch {
      setStatus({ kind: 'error', message: 'Could not load that post.' })
    } finally {
      setLoadingPost(false)
    }
  }

  const deletePost = async () => {
    if (!draft.originalSlug || !confirm(`Delete "${draft.title}"? This cannot be undone.`)) return
    const res = await fetch(`/api/posts?slug=${encodeURIComponent(draft.originalSlug)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${password}` },
    })
    if (res.status === 401) return onLogout()
    if (!res.ok) return setStatus({ kind: 'error', message: 'Delete failed.' })
    invalidatePosts()
    setDraft(emptyDraft())
    setStatus({ kind: 'ok', message: 'Post deleted.' })
  }

  const insertCodeBlock = (lang: string) => {
    const el = bodyRef.current
    if (!el) return
    const { selectionStart: s, selectionEnd: e, value } = el
    const selected = value.slice(s, e)
    const before = value.slice(0, s)
    const prefix = before && !before.endsWith('\n\n') ? (before.endsWith('\n') ? '\n' : '\n\n') : ''
    const snippet = `${prefix}\`\`\`${lang}\n${selected}`
    const next = `${before}${snippet}\n\`\`\`\n${value.slice(e)}`
    set('body', next)
    requestAnimationFrame(() => {
      el.focus()
      const cursor = before.length + snippet.length
      el.setSelectionRange(cursor, cursor)
    })
  }

  const publish = async () => {
    setStatus({ kind: 'saving' })
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${password}` },
        body: JSON.stringify(draft),
      })
      const data = await res.json().catch(() => ({}))
      if (res.status === 401) return onLogout()
      if (!res.ok) return setStatus({ kind: 'error', message: data.error ?? `Failed (${res.status}).` })
      setStatus({
        kind: 'ok',
        url: `/blog/${data.slug}`,
        message: data.updated ? 'Saved — your changes are live.' : 'Published — your post is live.',
      })
      invalidatePosts()
      setDraft((d) => ({ ...d, originalSlug: data.slug }))
    } catch {
      setStatus({ kind: 'error', message: 'Could not reach the server.' })
    }
  }

  const canPublish = draft.title.trim() && draft.body.trim() && status.kind !== 'saving'

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-white">{draft.originalSlug ? 'Edit post' : 'New post'}</h1>
        <div className="flex items-center gap-2">
          <select
            value={draft.originalSlug}
            disabled={loadingPost}
            onChange={(e) => loadPost(e.target.value)}
            className="rounded-md border border-neutral-800 bg-neutral-950 px-2 py-1.5 text-sm text-neutral-300"
          >
            <option value="">+ New post</option>
            {posts?.map((p) => (
              <option key={p.slug} value={p.slug}>
                Edit: {p.title}
              </option>
            ))}
          </select>
          <button onClick={onLogout} className="rounded-md px-3 py-1.5 text-sm text-neutral-500 hover:text-white">
            Sign out
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_11rem]">
        <div>
          <label className={label} htmlFor="title">Title</label>
          <input id="title" className={input} value={draft.title} onChange={(e) => set('title', e.target.value)} placeholder="Building a type-safe API client" />
        </div>
        <div>
          <label className={label} htmlFor="date">Date</label>
          <input id="date" type="date" className={input} value={draft.date} onChange={(e) => set('date', e.target.value)} />
        </div>
      </div>

      <div className="mt-4">
        <label className={label} htmlFor="desc">Short description (shown on the home page)</label>
        <input id="desc" className={input} value={draft.description} onChange={(e) => set('description', e.target.value)} placeholder="Optional" />
      </div>

      <div className="mt-4">
        <label className={label} htmlFor="github">GitHub repo link</label>
        <input
          id="github"
          className={input}
          value={draft.github}
          onChange={(e) => set('github', e.target.value.trim())}
          placeholder="https://github.com/necromancer302323/your-repo (optional)"
        />
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between border-b border-neutral-900">
          <div className="flex">
            {(['write', 'preview'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`-mb-px border-b-2 px-3 py-2 text-sm capitalize ${
                  tab === t ? 'border-white text-white' : 'border-transparent text-neutral-500 hover:text-neutral-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          {tab === 'write' && (
            <div className="flex gap-1 font-mono text-xs">
              {['ts', 'tsx', 'bash', 'json'].map((lang) => (
                <button
                  key={lang}
                  onClick={() => insertCodeBlock(lang)}
                  className="rounded px-2 py-1 text-neutral-500 hover:bg-neutral-900 hover:text-white"
                  title={`Insert a ${lang} code block`}
                >
                  + {lang}
                </button>
              ))}
            </div>
          )}
        </div>

        {tab === 'write' ? (
          <textarea
            ref={bodyRef}
            value={draft.body}
            onChange={(e) => set('body', e.target.value)}
            spellCheck
            placeholder={'Write in Markdown.\n\n## A section heading\n\nSome text, then a code block:\n\n```ts\nconst hello = (name: string) => `hi ${name}`\n```'}
            className="mt-3 min-h-[28rem] w-full resize-y rounded-md border border-neutral-800 bg-neutral-950 p-4 font-mono text-sm leading-6 text-neutral-200 placeholder:text-neutral-700 focus:border-neutral-500 focus:outline-none"
          />
        ) : (
          <div className="mt-6 min-h-[28rem]">
            <h1 className="text-4xl font-bold tracking-tight text-white">{draft.title || 'Untitled'}</h1>
            {draft.github && (
              <div className="mt-4">
                <RepoLink url={draft.github} />
              </div>
            )}
            <div className="mt-8">
              <Markdown>{draft.body || '_Nothing to preview yet._'}</Markdown>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          onClick={publish}
          disabled={!canPublish}
          className="rounded-md bg-white px-5 py-2 text-sm font-medium text-black disabled:opacity-40"
        >
          {status.kind === 'saving' ? 'Publishing…' : draft.originalSlug ? 'Save changes' : 'Publish'}
        </button>
        {draft.originalSlug && (
          <button onClick={deletePost} className="rounded-md px-3 py-2 text-sm text-neutral-500 hover:text-red-400">
            Delete
          </button>
        )}
        {status.kind === 'ok' && (
          <p className="text-sm text-green-400">
            {status.message}{' '}
            {status.url && (
              <Link to={status.url} className="underline underline-offset-4">
                View post
              </Link>
            )}
          </p>
        )}
        {status.kind === 'error' && <p className="text-sm text-red-400">{status.message}</p>}
      </div>
    </div>
  )
}
