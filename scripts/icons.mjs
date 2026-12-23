// Renders the PNG app icons from public/favicon.svg.
import { readFileSync } from 'node:fs'
import sharp from 'sharp'
const svg = readFileSync('public/favicon.svg', 'utf8')
const inner = svg.replace(/<\/?svg[^>]*>/g, '')
const square = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#12203F"/><g transform="translate(9.6 9.6) scale(.7)">${inner.replace(/<rect[^>]*>/, '')}</g></svg>`
const out = (src, size, file) => sharp(Buffer.from(src), { density: 600 }).resize(size, size).png().toFile(`public/${file}`)
await Promise.all([
  out(svg, 192, 'icon-192.png'), out(svg, 512, 'icon-512.png'),
  out(square, 192, 'icon-maskable-192.png'), out(square, 512, 'icon-maskable-512.png'), out(square, 180, 'apple-touch-icon.png'),
])
