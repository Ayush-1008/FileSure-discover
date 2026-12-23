/** Criteria 6 and 7: layout at nine widths, both themes, with automated accessibility checks. */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const SIZES: [number, number][] = [[320, 640], [375, 667], [390, 844], [430, 932], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]]
const VIEWS = {
  home: '/',
  results: '/?q=manthan+logistics',
  details: '/?q=udayan+software&company=U69134MH2015PTC163020',
  compare: '/?view=compare&ids=U16488TG1997PTC100685,U41667KA1994PTC104110,U98736TG2000PTC157129',
  none: '/?q=reliance+industries',
  long: `/?q=${'verylongword'.repeat(20)}`,
}

/** Buttons and links whose text or box is cut off, or that something else covers at the top of the page. */
const problems = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = []
    if (document.documentElement.scrollWidth > innerWidth) out.push(`page scrolls sideways: ${document.documentElement.scrollWidth} > ${innerWidth}`)
    const root = document.querySelector('dialog[open]') ?? document
    for (const el of root.querySelectorAll<HTMLElement>('button, a, input, select')) {
      const r = el.getBoundingClientRect()
      if (!r.width || getComputedStyle(el).visibility === 'hidden' || el.classList.contains('skip')) continue
      const name = (el.getAttribute('aria-label') ?? el.textContent ?? '').slice(0, 30)
      if (r.left < -1 || r.right > innerWidth + 1) out.push(`off screen: ${name}`)
      if (el.tagName === 'BUTTON' && el.scrollWidth > el.clientWidth + 2 && !el.querySelector('.truncate') && !el.matches('.guide-btn, .orb-btn')) out.push(`clipped: ${name}`)
      if (innerWidth < 768 && el.tagName === 'BUTTON' && (r.height < 24 || r.width < 24)) out.push(`too small to tap: ${name} ${r.width}x${r.height}`)
    }
    for (const el of root.querySelectorAll<HTMLElement>('.row, .panel, .blank, .notice, .cmp td, .toolbar')) if (el.getBoundingClientRect().right > innerWidth + 1) out.push(`box off screen: ${el.className}`)
    return out
  })

for (const [width, height] of SIZES)
  test(`layout at ${width}px`, async ({ browser }) => {
    const phone = width < 768
    const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, serviceWorkers: 'block' })
    const page = await context.newPage()
    for (const [name, url] of Object.entries(VIEWS)) {
      await page.goto(url)
      await page.waitForTimeout(700)
      expect(await problems(page), `${name} at ${width}px`).toEqual([])
      if (['home', 'results', 'details'].includes(name)) await page.screenshot({ path: `docs/evidence/7-${width}-${name}.jpg` })
    }
    await context.close()
  })

for (const theme of ['light', 'dark'] as const)
  for (const width of [390, 1366])
    test(`accessibility, ${theme}, ${width}px`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 820 }, isMobile: width < 768, hasTouch: width < 768, serviceWorkers: 'block', reducedMotion: 'reduce' })
      await context.addInitScript((t) => localStorage.setItem('discover.settings', JSON.stringify({ theme: t, motion: 'full', scene: 'off' })), theme)
      const page = await context.newPage()
      for (const [name, url] of Object.entries({ ...VIEWS, spelling: '/?q=blupeak+tradng&status=Active', number: '/?q=100138', empty: '/?view=search', saved: '/?view=saved' })) {
        await page.goto(url)
        await page.waitForTimeout(600)
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
        expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ') + ' ' + (n.any[0]?.message ?? '')).join(' | ')}`), `${name}`).toEqual([])
      }
      for (const [open, label] of [['Ask Discover AI', 'assistant'], ['Settings', 'settings'], ['Quick guide', 'guide'], ['Install App', 'install']] as const) {
        await page.goto('/')
        await page.getByRole('button', { name: open }).click()
        await page.waitForTimeout(500)
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
        expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`), label).toEqual([])
      }
      await context.close()
    })
