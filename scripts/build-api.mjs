// Bundles server/ into one plain JavaScript file per host, so neither host has to compile TypeScript.
import { rolldown } from 'rolldown'
const banner = '// Generated from server/ by "npm run build:api". Edit the source, not this file.'
for (const [input, file] of [['server/vercel.ts', 'api/discover.js'], ['server/netlify.ts', 'netlify/functions/discover.mjs']]) {
  const b = await rolldown({ input, platform: 'node' })
  await b.write({ file, format: 'esm', banner })
}
