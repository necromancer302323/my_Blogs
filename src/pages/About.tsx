import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { GithubIcon } from '../components/Icons'
import { site } from '../config'
import { useStaggerIn } from '../lib/useAnime'

export default function About() {
  const ref = useRef<HTMLDivElement>(null)
  useStaggerIn(ref)

  return (
    <div ref={ref} className="max-w-2xl">
      <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl" data-animate>
        About me
      </h1>

      <div className="mt-8 space-y-5 text-lg leading-8 text-neutral-300">
        {site.about.map((para, i) => (
          <p key={i} data-animate>
            {para}
          </p>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3" data-animate>
        <a
          href={site.github}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-medium text-black transition-opacity hover:opacity-85"
        >
          <GithubIcon /> github.com/{site.githubHandle}
        </a>
        <Link
            to="/"
            className="inline-flex items-center rounded-md border border-neutral-800 px-4 py-2 text-sm text-neutral-300 transition-colors hover:border-neutral-600 hover:text-white"
          >
            Read the blog →
          </Link>
      </div>
    </div>
  )
}
