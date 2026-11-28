import { Prism } from 'prism-react-renderer'

// prism-react-renderer ships TS/TSX/JS/JSON/etc. Add a few extra grammars on top.
;(globalThis as unknown as { Prism: typeof Prism }).Prism = Prism
await Promise.all([
  import('prismjs/components/prism-bash'),
  import('prismjs/components/prism-docker'),
  import('prismjs/components/prism-diff'),
])
