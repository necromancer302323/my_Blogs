import { ArrowUpRight, GithubIcon } from './Icons'

/** "owner/repo" pill that opens the GitHub repo a post is about. */
export default function RepoLink({ url }: { url: string }) {
  const name = url.replace(/^https?:\/\/(www\.)?github\.com\//, '').replace(/\/$/, '')
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex items-center gap-2 rounded-md border border-neutral-800 bg-neutral-950 px-3 py-1.5 font-mono text-xs text-neutral-300 transition-colors hover:border-neutral-600 hover:text-white"
    >
      <GithubIcon className="size-3.5" />
      {name}
      <ArrowUpRight className="size-3 text-neutral-500 transition-transform group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-white" />
    </a>
  )
}
