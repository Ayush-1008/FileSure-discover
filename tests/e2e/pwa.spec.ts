import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'

test.use({ viewport: { width: 1366, height: 768 } })

test('manifest and icons are valid', async ({ page, request }) => {
  await page.goto('/')
  const href = await page.locator('link[rel=manifest]').getAttribute('href')
  const m = await (await request.get('/' + href!.replace('./', ''))).json()
  expect(m).toMatchObject({ name: 'FileSure Discover', short_name: 'Discover', display: 'standalone', theme_color: '#EDF2FB', background_color: '#EDF2FB' })
  for (const i of [...m.icons, ...m.screenshots]) {
    const r = await request.get('/' + i.src)
    expect(r.headers()['content-type']).toBe('image/png')
    const png = await r.body()
    expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`).toBe(i.sizes)
  }
  // Chrome's own check for whether the page can be installed
  const cdp = await page.context().newCDPSession(page)
  await page.evaluate(() => navigator.serviceWorker.ready)
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors')
  expect(installabilityErrors.filter((e) => e.errorId !== 'in-incognito')).toEqual([])
})

test('after one visit, everything core works offline', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  expect(await page.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).length))).reduce((a, b) => a + b, 0))).toBeGreaterThan(10)

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText("You're offline.")).toBeVisible()
  await page.getByRole('combobox').fill('wasundhara agro')
  await page.keyboard.press('Enter')
  await expect(page.locator('.row').first()).toContainText('Vasundhra Agro')
  await page.getByRole('button', { name: /^Active/ }).click()
  await page.locator('.row').first().getByRole('button', { name: /^Save/ }).click()
  for (const i of [0, 1]) await page.locator('.row').nth(i).getByRole('button', { name: /^Compare/ }).click()
  await page.locator('.row').first().getByRole('button', { name: /^View details/ }).click()
  await expect(page.getByRole('dialog').getByText('Company number')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.screenshot({ path: 'docs/evidence/pwa-offline.jpg' })
  await page.locator('.tray').getByRole('button', { name: 'Compare', exact: true }).click()
  await expect(page.locator('.cmp')).toBeVisible()
  await page.goto('/?q=active+logistics+companies+in+rajasthan')
  await expect(page.locator('.row')).toHaveCount(1)
  await page.goto('/?view=saved')
  await expect(page.locator('.row')).toHaveCount(1)
  await page.goto('/?view=recent')
  await expect(page.getByText('wasundhara agro')).toBeVisible()
  await page.getByRole('button', { name: 'Quick guide' }).click()
  await expect(page.getByRole('dialog', { name: 'Quick guide' })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Ask Discover AI' }).click()
  await expect(page.getByText('Generative AI is unavailable right now')).toBeVisible()
})

test('a new version shows a notice and updates only when asked', async ({ page }) => {
  // A tiny host for the real build, so the test can publish a "new version" of the worker
  let suffix = ''
  const types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' }
  const server = createServer((req, res) => {
    const path = new URL(req.url!, 'http://x').pathname
    const file = join('dist', path === '/' ? 'index.html' : path)
    try {
      const body = readFileSync(file)
      res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' })
      res.end(path === '/sw.js' ? body + suffix : body)
    } catch {
      res.writeHead(404).end()
    }
  }).listen(4199)
  try {
    await page.goto('http://localhost:4199/')
    await page.evaluate(() => navigator.serviceWorker.ready)
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    suffix = '\n// next version'
    await page.evaluate(async () => void (await (await navigator.serviceWorker.getRegistration())!.update()))
    await expect(page.getByText('A new version is ready.')).toBeVisible({ timeout: 15000 })
    const loaded = page.waitForEvent('load')
    await page.getByRole('button', { name: 'Refresh now' }).click()
    await loaded
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByText('A new version is ready.')).toHaveCount(0)
  } finally {
    server.closeAllConnections()
    server.close()
  }
})

test('install panel gives honest steps when the browser offers no prompt', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Install App' }).click()
  const panel = page.getByRole('dialog', { name: 'Install the app' })
  await expect(panel).toBeVisible()
  await expect(panel.getByText('is installed on your device')).toHaveCount(0)
})
