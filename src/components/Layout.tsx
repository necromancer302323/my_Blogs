import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { site } from '../config'
import { GithubIcon } from './Icons'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm transition-colors ${
    isActive ? 'bg-neutral-900 text-white' : 'text-neutral-400 hover:text-white'
  }`

export default function Layout() {
  const { pathname } = useLocation()

  // Start every page at the top.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-neutral-900 bg-black/80 backdrop-blur">
        <nav className="mx-auto flex h-14 max-w-3xl items-center justify-between px-5">
          <Link to="/" className="font-mono text-sm font-semibold text-white">
            <span className="text-neutral-500">~/</span>
            {site.githubHandle}
          </Link>
          <div className="flex items-center gap-1">
            <NavLink to="/" end className={navClass}>
              Blogs
            </NavLink>
            <NavLink to="/about" className={navClass}>
              About me
            </NavLink>
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:py-16">
        <Outlet />
      </main>

      <footer className="border-t border-neutral-900">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-6 text-xs text-neutral-500">
          <span>© {new Date().getFullYear()} {site.name}</span>
          <a href={site.github} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-white">
            <GithubIcon className="size-3.5" /> GitHub
          </a>
        </div>
      </footer>
    </div>
  )
}
