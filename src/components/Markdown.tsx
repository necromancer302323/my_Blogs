import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import CodeBlock from './CodeBlock'

type CodeProps = { className?: string; children?: ReactNode }

export default function Markdown({ children }: { children: string }) {
  return (
    <div
      className="prose prose-invert prose-neutral max-w-none
        prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-white
        prose-p:leading-8 prose-li:leading-7
        prose-a:text-white prose-a:underline-offset-4 prose-a:decoration-neutral-600 hover:prose-a:decoration-white
        prose-code:rounded prose-code:bg-neutral-900 prose-code:px-1.5 prose-code:py-0.5 prose-code:font-normal prose-code:text-neutral-200
        prose-code:before:content-none prose-code:after:content-none
        prose-blockquote:border-neutral-700 prose-blockquote:text-neutral-400
        prose-hr:border-neutral-800 prose-img:rounded-lg"
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Fenced code blocks → terminal-style block with syntax highlighting.
          pre({ children }) {
            const child = Children.toArray(children)[0]
            if (!isValidElement(child)) return <pre>{children}</pre>
            const { className = '', children: code } = (child as ReactElement<CodeProps>).props
            const language = /language-([\w-]+)/.exec(className)?.[1] ?? 'text'
            return <CodeBlock code={String(code ?? '').replace(/\n$/, '')} language={language} />
          },
          a({ href, children }) {
            const external = href?.startsWith('http')
            return (
              <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                {children}
              </a>
            )
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
