import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../config'
import { formatDate, usePosts } from '../lib/posts'
import { useStaggerIn } from '../lib/useAnime'

export default function Home() {
  const ref = useRef<HTMLDivElement>(null)
  const { data: posts, error, loading } = usePosts()
  useStaggerIn(ref, '[data-animate]', [Boolean(posts)])

  return (
    <div ref={ref}>
      <section className="mb-14">
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{site.name}</h1>
        <p className="mt-3 text-neutral-400">{site.tagline}</p>
      </section>

      <h2 className="mb-2 font-mono text-xs uppercase tracking-widest text-neutral-500">
        All posts{posts ? ` · ${posts.length}` : ''}
      </h2>

      {loading && <ListSkeleton />}
      {error && <p className="py-8 text-neutral-500">Couldn't load posts. Try refreshing.</p>}
      {posts?.length === 0 && <p className="py-8 text-neutral-500">No posts yet.</p>}

      {posts && posts.length > 0 && (
        <ul className="divide-y divide-neutral-900">
          {posts.map((post) => (
            <li key={post.slug} data-animate>
              <Link to={`/blog/${post.slug}`} className="group block py-6">
                <time dateTime={post.date} className="font-mono text-xs text-neutral-500">
                  {formatDate(post.date)}
                </time>
                <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-neutral-100 transition-colors group-hover:text-white sm:text-2xl">
                  {post.title}
                  <span className="ml-2 inline-block text-neutral-600 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100">
                    →
                  </span>
                </h3>
                {post.description && <p className="mt-2 leading-7 text-neutral-400">{post.description}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ListSkeleton() {
  return (
    <div className="divide-y divide-neutral-900" aria-label="Loading posts">
      {[0, 1, 2].map((i) => (
        <div key={i} className="animate-pulse py-6">
          <div className="h-3 w-28 rounded bg-neutral-900" />
          <div className="mt-3 h-6 w-3/4 rounded bg-neutral-900" />
          <div className="mt-3 h-4 w-1/2 rounded bg-neutral-900" />
        </div>
      ))}
    </div>
  )
}
