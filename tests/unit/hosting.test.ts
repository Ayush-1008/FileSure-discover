// @vitest-environment node
import { readFileSync } from 'node:fs'
import { securityHeaders } from '../../server/headers'

test('both hosts send the same security headers as the local preview', () => {
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')).headers[0].headers as { key: string; value: string }[]
  expect(Object.fromEntries(vercel.map((h) => [h.key, h.value]))).toEqual(securityHeaders)
  const netlify = readFileSync('netlify.toml', 'utf8')
  for (const [k, v] of Object.entries(securityHeaders)) expect(netlify).toContain(`${k} = "${v}"`)
})

test('the bundled functions answer', async () => {
  delete process.env.GEMINI_API_KEY
  const vercel = await import('../../api/discover.js' as string)
  expect(await (await vercel.GET(new Request('https://a.example/api/discover'))).json()).toEqual({ configured: false })
  const netlify = await import('../../netlify/functions/discover.mjs' as string)
  expect(netlify.config.path).toBe('/api/discover')
  expect((await netlify.default(new Request('https://a.example/api/discover', { method: 'POST', body: '{}' }))).status).toBe(503)
})
