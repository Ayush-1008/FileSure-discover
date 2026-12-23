/** The eight FileSure criteria, checked in a real browser with real rows from the CSV. */
import { expect, test, type Page } from '@playwright/test'

const shot = (page: Page, name: string) => page.screenshot({ path: `docs/evidence/${name}.jpg` })
const search = async (page: Page, q: string) => {
  await page.goto('/')
  await page.getByRole('combobox', { name: 'Search companies' }).fill(q)
  await page.keyboard.press('Enter')
  await expect(page.locator('.toolbar')).toBeVisible()
}
const row = (page: Page, number: string) => page.locator(`[data-number="${number}"]`)
const settle = (page: Page) => page.waitForTimeout(700)

test.use({ viewport: { width: 1366, height: 768 } })

test.describe('1. Finds companies by name, old name or number, even misspelled', () => {
  const cases: [string, string, string, string][] = [
    ['exact name', 'Bluepeak Infra India Limited', 'U26441RJ1988PLC100137', 'Exact registered name'],
    ['misspelled name', 'blupeak infra', 'U26441RJ1988PLC100137', 'Possible spelling match'],
    ['exact old name', 'Everline Foods Pvt Ltd', 'U91543WB1991PTC100411', 'Exact old name'],
    ['misspelled old name', 'evreline fods', 'U91543WB1991PTC100411', 'Possible spelling match on old name'],
    ['exact number', 'U63241UP2023PTC100000', 'U63241UP2023PTC100000', 'Exact company number'],
    ['number with spaces and lowercase', 'u63241 up 2023 ptc 100000', 'U63241UP2023PTC100000', 'Exact company number'],
    ['part of a number', '100000', 'U63241UP2023PTC100000', 'Company number ends with this'],
    ['number with a wrong digit', 'U63241UP2023PTC100009', 'U63241UP2023PTC100000', 'Possible match'],
  ]
  for (const [what, q, number, reason] of cases)
    test(what, async ({ page }) => {
      await search(page, q)
      await expect(row(page, number)).toContainText(reason)
      if (what.includes('wrong digit')) await expect(page.getByText('No company has the number')).toBeVisible()
      await settle(page)
      await shot(page, `1-${what.replace(/ /g, '-')}`)
    })
})

test('2. Same-name companies can be told apart', async ({ page }) => {
  await search(page, 'Manthan Logistics Private Limited')
  const rows = page.locator('.row').filter({ hasText: 'Exact registered name' })
  await expect(rows).toHaveCount(5)
  const facts = await rows.locator('dl').allInnerTexts()
  expect(new Set(facts).size).toBe(5)
  await expect(row(page, 'U98736TG2000PTC157129')).toContainText('Old name: Harbourly Trading Pvt Ltd')
  await expect(row(page, 'U98736TG2000PTC157129')).toContainText('4 other companies with this exact name')
  await settle(page)
  await shot(page, '2-same-name')
  for (const n of ['U16488TG1997PTC100685', 'U98736TG2000PTC157129']) await row(page, n).getByRole('button', { name: /^Compare/ }).click()
  await page.locator('.tray').getByRole('button', { name: 'Compare', exact: true }).click()
  await expect(page.getByRole('row', { name: /State Same/ })).toBeVisible()
  await expect(page.getByRole('row', { name: /Incorporated Different/ })).toBeVisible()
  await settle(page)
  await shot(page, '2-compare')
})

test('3. State and status filters work alone, together, and can be removed', async ({ page }) => {
  await search(page, 'kaveriya trading')
  const rows = page.locator('.row')
  const all = await rows.count()
  await page.getByRole('button', { name: /^State/ }).click()
  await page.getByRole('checkbox', { name: /Karnataka/ }).check()
  await page.keyboard.press('Escape')
  await expect(rows).toHaveCount(2)
  await page.getByRole('button', { name: /^Active/ }).click()
  await expect(rows).toHaveCount(1)
  await expect(row(page, 'U80190KA2024PTC165760')).toBeVisible()
  await expect(page).toHaveURL(/state=Karnataka.*status=Active/)
  await settle(page)
  await shot(page, '3-filters')
  await page.getByRole('button', { name: 'Remove Karnataka' }).click()
  await expect(rows).toHaveCount(2)
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(rows).toHaveCount(all)
})

test('4. No match is clear, with next steps', async ({ page }) => {
  await search(page, 'reliance industries')
  await expect(page.getByRole('heading', { name: "We couldn't find a matching company." })).toBeVisible()
  await expect(page.locator('.row')).toHaveCount(0)
  await expect(page.locator('.try li')).not.toHaveCount(0)
  await settle(page)
  await shot(page, '4-no-match')
  await page.goto('/?q=bluepeak+trading&state=Kerala&status=Active')
  await expect(page.getByRole('heading', { name: 'Your filters hide every match' })).toBeVisible()
  await settle(page)
  await shot(page, '4-filters-hide-all')
  await page.getByRole('button', { name: /^Clear filters and show/ }).click()
  await expect(page.locator('.row')).toHaveCount(3)
})

test('5. First visit: search is ready at once, nothing in the way', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find the right company.')
  await expect(page.getByRole('combobox')).toBeFocused()
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await settle(page)
  await shot(page, '5-first-visit')
  // Every example leads to results that include the promised kind of match
  for (const [name, expected] of [['Lotusfield', 'Lotusfield'], ['wasundhara agro', 'Vasundhra Agro'], ['Udayan Software', 'Zephyrus Software'], ['105754', 'U24696KA2011PTC105754']] as const) {
    await page.goto('/')
    await page.locator('.example', { hasText: name }).click()
    await expect(page.locator('.row').filter({ hasText: expected.startsWith('U2') ? '105754' : expected }).first()).toBeVisible()
  }
})

test('8. Empty, wrong and very long input', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find the right company.')
  await page.goto('/?view=search')
  await expect(page.getByRole('heading', { name: 'What company are you looking for?' })).toBeVisible()
  await settle(page)
  await shot(page, '8-empty')
  const box = page.getByRole('searchbox', { name: 'Search companies' })
  await box.fill('      ')
  await expect(page.getByRole('heading', { name: 'What company are you looking for?' })).toBeVisible()
  await box.fill('!!! ### 🙂 <script>alert(1)</script>')
  await expect(page.getByRole('heading', { name: "We couldn't find a matching company." })).toBeVisible()
  await settle(page)
  await shot(page, '8-wrong')
  await box.fill('private limited')
  await expect(page.getByRole('heading', { name: 'Add a word from the name' })).toBeVisible()
  const started = Date.now()
  await box.fill('Please check the status of Girnar Foods India Private Limited (U30258TG2003PTC141100) before the meeting. '.repeat(60))
  await expect(page.getByRole('heading', { name: 'That search is too long' })).toBeVisible()
  expect(Date.now() - started).toBeLessThan(2000)
  await expect(page.locator('.mini', { hasText: 'Girnar Foods India Private Limited' })).toBeVisible()
  await settle(page)
  await shot(page, '8-very-long')
  await box.fill('x'.repeat(5000))
  await expect(page.getByRole('heading', { name: 'That search is too long' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Clear search' }).last().click()
  await expect(page.getByRole('heading', { name: 'What company are you looking for?' })).toBeVisible()
})
