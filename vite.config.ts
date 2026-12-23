
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { securityHeaders } from './server/headers.ts'
import { loadEnv } from 'vite'
import { GET, POST } from './server/vercel.ts'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // Load Gemini credentials on the server only.
  process.env.GEMINI_API_KEY =
    env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || ''

  process.env.GEMINI_MODEL =
    env.GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'

  return {
    base: './',

    plugins: [
      // Local Gemini API middleware
      {
        name: 'local-discover-api',

        configureServer(server) {
          server.middlewares.use('/api/discover', async (req, res) => {
            try {
              const method = req.method || 'GET'

              if (method !== 'GET' && method !== 'POST') {
                res.statusCode = 405
                res.end('Method not allowed')
                return
              }

              const chunks: Buffer[] = []
              let bodySize = 0

              if (method === 'POST') {
                for await (const chunk of req) {
                  const buffer = Buffer.from(chunk)
                  bodySize += buffer.length

                  if (bodySize > 2000) {
                    res.statusCode = 413
                    res.setHeader('Content-Type', 'application/json')
                    res.end(JSON.stringify({ error: 'too-long' }))
                    return
                  }

                  chunks.push(buffer)
                }
              }

              const headers = new Headers()

              for (const [key, value] of Object.entries(req.headers)) {
                if (value !== undefined) {
                  headers.set(
                    key,
                    Array.isArray(value) ? value.join(', ') : value
                  )
                }
              }

              const request = new Request(
                `http://${req.headers.host}/api/discover`,
                {
                  method,
                  headers,
                  body:
                    method === 'POST'
                      ? Buffer.concat(chunks).toString()
                      : undefined,
                }
              )

              const response =
                method === 'GET'
                  ? await GET(request)
                  : await POST(request)

              res.statusCode = response.status

              response.headers.forEach((value, key) => {
                res.setHeader(key, value)
              })

              res.end(await response.text())

            } catch (error) {
              console.error('Discover API error:', error)

              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(
                JSON.stringify({
                  error: 'internal-server-error',
                })
              )
            }
          })
        },
      },

      react(),

      tailwindcss(),

      VitePWA({
        registerType: 'prompt',

        includeAssets: [
          'favicon.svg',
          'apple-touch-icon.png',
        ],

        manifest: {
          id: './',
          name: 'FileSure Discover',
          short_name: 'Discover',

          description:
            'Find the right company by name, old name or company number, even with a spelling mistake.',

          lang: 'en-IN',
          start_url: './',
          scope: './',
          display: 'standalone',
          theme_color: '#EDF2FB',
          background_color: '#EDF2FB',

          categories: ['business', 'productivity'],

          icons: [
            {
              src: 'icon-192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'icon-maskable-192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'maskable',
            },
            {
              src: 'icon-maskable-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],

          shortcuts: [
            {
              name: 'Saved companies',
              url: './?view=saved',
              icons: [
                {
                  src: 'icon-192.png',
                  sizes: '192x192',
                },
              ],
            },
            {
              name: 'Compare companies',
              url: './?view=compare',
              icons: [
                {
                  src: 'icon-192.png',
                  sizes: '192x192',
                },
              ],
            },
          ],

          screenshots: [
            {
              src: 'screenshot-wide.png',
              sizes: '1280x800',
              type: 'image/png',
              form_factor: 'wide',
              label: 'Search on a laptop',
            },
            {
              src: 'screenshot-narrow.png',
              sizes: '780x1688',
              type: 'image/png',
              form_factor: 'narrow',
              label: 'Search on a phone',
            },
          ],
        },

        workbox: {
          globPatterns: [
            '**/*.{js,css,html,svg,woff2}',
            'icon-*.png',
          ],

          globIgnores: [
            '**/DiscoveryScene-*.js',
          ],

          navigateFallback: 'index.html',

          navigateFallbackDenylist: [
            /\/api\//,
          ],

          cleanupOutdatedCaches: true,

          runtimeCaching: [
            {
              urlPattern: ({ url }) =>
                url.pathname.includes('/assets/DiscoveryScene-'),

              handler: 'CacheFirst',

              options: {
                cacheName: 'scene',
                expiration: {
                  maxEntries: 2,
                },
              },
            },
          ],
        },
      }),
    ],

    build: {
      target: 'es2022',
      chunkSizeWarningLimit: 1200,
    },

    preview: {
      headers: securityHeaders,
    },

    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['tests/setup.ts'],
      include: ['tests/unit/**/*.test.{ts,tsx}'],
      testTimeout: 60000,
    },
  }
})
