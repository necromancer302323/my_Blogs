# my_Blogs

Minimal black-themed personal blog. React + Vite + TypeScript + Tailwind, Prisma + Postgres, deployed on Vercel.

- `/` — all posts (title, date, description)
- `/blog/:slug` — a post: big title, date, optional GitHub repo link, Markdown body with terminal-style, syntax-highlighted code blocks and a copy button
- `/about` — about me
- `/admin` — **private editor** (password protected) to write, edit, and delete posts

## Writing posts

Go to `https://<your-site>/admin`, sign in with `ADMIN_PASSWORD`, and write in Markdown. Posts go live as soon as you publish.

- **GitHub link:** paste a repo URL into the *GitHub repo link* field and it shows as a button under the title.
- **Code blocks:** use fenced blocks with a language, or the `+ ts` / `+ tsx` / `+ bash` buttons:

  ````md
  ```ts
  const greet = (name: string) => `hi ${name}`
  ```
  ````

  Supported: `ts`, `tsx`, `js`, `jsx`, `json`, `bash`/`sh`, `yaml`, `css`, `python`, `go`, `rust`, `sql`, `diff`, `docker`, and more.

Only requests carrying the password can create, edit, or delete posts. The check happens on the server, so knowing the `/admin` URL alone gets nobody in.

Edit your name, tagline, and about text in `src/config.ts`.

## Environment variables

| Name | What |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (Prisma Postgres, Neon, Supabase, …) |
| `ADMIN_PASSWORD` | Password for `/admin`. Use a long random one. |

## Local development

```bash
npm install
npx prisma dev -d -n my-blogs        # local Postgres; copy the printed URL into .env as DATABASE_URL
cp .env.example .env                 # then fill in DATABASE_URL and ADMIN_PASSWORD
npx prisma migrate deploy            # create tables
npm run db:seed                      # optional: add a sample post
npm run dev                          # http://localhost:5173 (API included)
```

Schema changes: edit `prisma/schema.prisma`, then `npm run db:migrate`.

## Deploying (Vercel)

1. Import the GitHub repo in Vercel (Framework preset: Vite).
2. Project → **Storage** → create a Postgres database (e.g. Prisma Postgres or Neon) and connect it. That sets `DATABASE_URL`.
3. Project → Settings → Environment Variables → add `ADMIN_PASSWORD`.
4. Redeploy. The `vercel-build` script runs `prisma migrate deploy` so tables are created automatically.
