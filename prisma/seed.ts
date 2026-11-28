import 'dotenv/config'
import { prisma } from '../api/_lib/db.js'

// `npx prisma db seed` — adds a first post (only if it doesn't exist yet).
const body = `This blog runs on React, Vite, Tailwind and Prisma. Posts are written in **Markdown** from a private editor.

## Code blocks

Fenced code blocks get syntax highlighting and a copy button:

\`\`\`ts
type Post = {
  slug: string
  title: string
  date: Date
}

export async function getPosts(): Promise<Post[]> {
  const res = await fetch('/api/posts')
  if (!res.ok) throw new Error(\`Request failed: \${res.status}\`)
  return res.json()
}
\`\`\`

Shell commands work too:

\`\`\`bash
npm create vite@latest my-app -- --template react-ts
\`\`\`

Inline code like \`const x = 1\` stays in the sentence.
`

await prisma.post.upsert({
  where: { slug: 'hello-world' },
  update: {},
  create: {
    slug: 'hello-world',
    title: 'Hello, world',
    date: new Date(new Date().toISOString().slice(0, 10)),
    description: 'The first post — and a quick look at how code blocks render here.',
    github: 'https://github.com/necromancer302323/my_Blogs',
    body,
  },
})
console.log('Seeded hello-world')
await prisma.$disconnect()
