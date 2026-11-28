import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="font-mono text-sm text-neutral-500">404</p>
      <h1 className="mt-2 text-3xl font-bold text-white">Page not found</h1>
      <Link to="/" className="mt-6 inline-block text-sm text-neutral-400 underline underline-offset-4 hover:text-white">
        Go back to all posts
      </Link>
    </div>
  )
}
