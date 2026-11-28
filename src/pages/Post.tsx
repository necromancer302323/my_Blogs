import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from '../components/Icons'
import Markdown from '../components/Markdown'
import RepoLink from '../components/RepoLink'
import { site } from '../config'
import { formatDate, NotFoundError, readingTime, usePost } from '../lib/posts'
import { useStaggerIn } from '../lib/useAnime'
import NotFound from './NotFound'

export default function Post() {
  const { slug = '' } = useParams()
  const { data, error, loading } = usePost(slug)
  const post = data?.post
  const ref = useRef<HTMLElement>(null)
  useStaggerIn(ref, '[data-animate]', [slug, Boolean(post)])

  useEffect(() => {
    document.title = post ? `${post.title} — ${site.name}` : `${site.name} — Blog`
    return () => {
      document.title = `${site.name} — Blog`
    }
  }, [post])

  if (error instanceof NotFoundError) return <NotFound />

  return (
    <article ref={ref}>
      <Link to="/" className="mb-10 inline-flex items-center gap-2 text-sm text-neutral-500 transition-colors hover:text-white">
        <ArrowLeft /> All posts
      </Link>

      {loading && <PostSkeleton />}
      {error && <p className="text-neutral-500">Couldn't load this post. Try refreshing.</p>}

      {post && (
        <>
          <header className="mb-10 border-b border-neutral-900 pb-8" data-animate>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">{post.title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-3 font-mono text-xs text-neutral-500">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span aria-hidden="true">·</span>
              <span>{readingTime(post.body)} min read</span>
            </div>
            {post.github && (
              <div className="mt-5">
                <RepoLink url={post.github} />
              </div>
            )}
          </header>

          <div data-animate>
            <Markdown>{post.body}</Markdown>
          </div>

          <nav className="mt-16 grid gap-4 border-t border-neutral-900 pt-8 sm:grid-cols-2">
            {data.older ? (
              <Link to={`/blog/${data.older.slug}`} className="group rounded-lg border border-neutral-900 p-4 transition-colors hover:border-neutral-700">
                <div className="font-mono text-xs text-neutral-500">← Older</div>
                <div className="mt-1 font-medium text-neutral-200 group-hover:text-white">{data.older.title}</div>
              </Link>
            ) : (
              <span className="hidden sm:block" />
            )}
            {data.newer && (
              <Link to={`/blog/${data.newer.slug}`} className="group rounded-lg border border-neutral-900 p-4 text-right transition-colors hover:border-neutral-700">
                <div className="font-mono text-xs text-neutral-500">Newer →</div>
                <div className="mt-1 font-medium text-neutral-200 group-hover:text-white">{data.newer.title}</div>
              </Link>
            )}
          </nav>

          <div className="mt-10 text-center">
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-neutral-500 transition-colors hover:text-white">
              <ArrowLeft /> Back to all posts
            </Link>
          </div>
        </>
      )}
    </article>
  )
}

function PostSkeleton() {
  return (
    <div className="animate-pulse" aria-label="Loading post">
      <div className="h-10 w-4/5 rounded bg-neutral-900" />
      <div className="mt-5 h-3 w-40 rounded bg-neutral-900" />
      <div className="mt-12 space-y-3">
        {[100, 92, 96, 70].map((w) => (
          <div key={w} className="h-4 rounded bg-neutral-900" style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  )
}
