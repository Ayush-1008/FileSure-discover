import { companies, sameName, STATES, STATUSES } from '../../src/data'
import { EXAMPLES, PLAIN_EXAMPLES, TWIN_NAME } from '../../src/data/examples'
import { findInPaste, MAX_QUERY, nearestNames, runSearch, type Filters, type SortKey } from '../../src/search'

const none: Filters = { states: [], statuses: [] }
const find = (q: string, filters = none, sort?: SortKey) => runSearch({ q, filters, sort })
const top = (q: string) => find(q).results[0]
const names = (q: string) => find(q).results.map((r) => r.company.name)

describe('names', () => {
  test('exact current name', () => expect(top('Bluepeak Infra India Limited')).toMatchObject({ kind: 'name-exact', company: { number: 'U26441RJ1988PLC100137' } }))
  test('partial name', () => expect(find('lotus').results).toHaveLength(companies.filter((c) => /lotus/i.test(`${c.name} ${c.oldName}`)).length))
  test('middle of a word', () => expect(find('peak').results.every((r) => /peak/i.test(`${r.company.name} ${r.company.oldName}`))).toBe(true))
  test('misspelled name', () => expect(top('Blupeak Tradng')).toMatchObject({ kind: 'name-spelling', company: { name: 'Bluepeak Trading Private Limited' } }))
  test('sound-alike spelling', () => {
    expect(top('wasundhara agro')!.company.name).toContain('Vasundhra Agro')
    expect(top('yasodip foods')!.company.name).toContain('Yashodeep Foods')
  })
  test('exact old name beats a looser current name', () => expect(top('Everline Foods Pvt Ltd')).toMatchObject({ kind: 'old-exact', company: { number: 'U91543WB1991PTC100411' } }))
  test('misspelled old name', () => expect(top('Udyan Sofware Pvt Ltd')!.company.name).toMatch(/Software/))
  test('misspelled old name, no current twin', () => expect(top('evreline fods')).toMatchObject({ kind: 'old-spelling', company: { number: 'U91543WB1991PTC100411' } }))
  test('every company is found by its own name and old name', () => {
    for (const c of companies) {
      expect(find(c.name).results.some((r) => r.company === c), c.name).toBe(true)
      if (c.oldName) expect(find(c.oldName).results.some((r) => r.company === c), c.oldName).toBe(true)
    }
  })
  test('shared old name returns every company', () => {
    const want = companies.filter((c) => c.oldName && /^Rangoliya Steels (Private Limited|Pvt Ltd)$/.test(c.oldName))
    expect(want).toHaveLength(3)
    const got = find('Rangoliya Steels Private Limited').results.map((r) => r.company)
    for (const c of want) expect(got).toContain(c)
  })
  test('case, extra spaces, punctuation and abbreviations do not matter', () => {
    const want = names('Bluepeak Trading Private Limited')
    for (const q of ['BLUEPEAK TRADING PRIVATE LIMITED', '  bluepeak    trading pvt. ltd. ', 'Bluepeak-Trading (P) Ltd', 'bluepeak trading pvt ltd', 'BluepeakTradingPvtLtd']) expect(names(q), q).toEqual(want)
  })
  test('word order does not matter', () => expect(new Set(names('trading bluepeak'))).toEqual(new Set(names('bluepeak trading'))))
  test('split and joined words', () => expect(names('blue peak trading')).toEqual(names('bluepeak trading')))
  test('initials', () => expect(top('BTPL')).toMatchObject({ kind: 'abbreviation' }))
  test('an unknown extra word is reported, not dropped silently', () => {
    const r = find('bluepeak motors')
    expect(r.note).toEqual({ kind: 'missing-words', missing: ['motors'], kept: ['bluepeak'] })
    expect(r.results.every((x) => /Bluepeak/.test(`${x.company.name} ${x.company.oldName}`))).toBe(true)
  })
  test('legal words alone are too general', () => {
    for (const q of ['private limited', 'pvt ltd', 'Limited', 'company']) expect(find(q).status, q).toBe('generic')
  })
  test('order is stable', () => expect(find('chemicals').results.map((r) => r.company.number)).toEqual(find('chemicals').results.map((r) => r.company.number)))
  test('highlighted ranges stay inside the text', () => {
    for (const q of ['lotus', 'wasundhara agro', 'peak', 'chem', '105754'])
      for (const r of find(q).results) {
        for (const x of r.nameRanges) expect(x.end).toBeLessThanOrEqual(r.company.name.length)
        for (const x of r.oldRanges) expect(x.end).toBeLessThanOrEqual(r.company.oldName!.length)
      }
  })
})

describe('company numbers', () => {
  const n = 'U63241UP2023PTC100000'
  test('exact, in any case, spacing or label', () => {
    for (const q of [n, n.toLowerCase(), 'u63241 up 2023 ptc 100000', 'U63241-UP-2023-PTC-100000', `CIN: ${n}`, `company no. ${n}`]) expect(find(q).results, q).toMatchObject([{ kind: 'number-exact', company: { number: n } }])
  })
  test('partial', () => {
    expect(top('100000')).toMatchObject({ kind: 'number-partial', company: { number: n } })
    expect(top('U63241')!.company.number).toBe(n)
    expect(find('UP2023').results.every((r) => r.company.number.includes('UP2023'))).toBe(true)
  })
  test('mistyped numbers are only ever possible matches', () => {
    for (const q of ['U63241UP2023PTC100009', 'U63241UP2032PTC100000', 'U6324UP2023PTC100000', 'U63241UP2O23PTC1OOOOO']) {
      const r = find(q)
      expect(r.results[0], q).toMatchObject({ kind: 'number-possible', company: { number: n } })
      expect(r.note?.kind).toBe('number-possible')
      expect(r.results[0]!.numberDiff.length + Number(q.length < 21)).toBeGreaterThan(0)
    }
  })
  test('unknown number', () => expect(find('L99999ZZ1900XXX000000').status).toBe('none'))
  test('name and number together', () => expect(find('bluepeak 101096').results).toMatchObject([{ company: { number: 'U15116WB1993PTC101096' } }]))
})

describe('unusual input', () => {
  test('empty and spaces', () => {
    for (const q of ['', '   ', '\t\n']) expect(find(q).status).toBe('empty')
  })
  test('symbols, emoji, markup and other scripts', () => {
    for (const q of ['!!!', '🙂🙂', '<img src=x onerror=alert(1)>', '((((', '[xq]*', '\\', 'नमस्ते', '\u0000', '%', "'; DROP TABLE"]) expect(find(q).results, q).toHaveLength(0)
  })
  test('too long', () => {
    expect(find('a'.repeat(MAX_QUERY + 1)).status).toBe('too-long')
    expect(find('a'.repeat(MAX_QUERY)).status).toBe('none')
  })
  test('the longest allowed query is fast', () => {
    const t = performance.now()
    for (const q of ['bluepeaktrading'.repeat(6), 'ab '.repeat(33), 'vasundhra '.repeat(10), '1234567890'.repeat(10)]) find(q)
    expect(performance.now() - t).toBeLessThan(1000)
  })
  test('finds companies inside pasted text', () => {
    const found = findInPaste(`Dear sir, please file for U30258TG2003PTC141100 and Bluepeak Infra India Ltd. ${'filler '.repeat(500)}`)
    expect(found.map((c) => c.number).sort()).toEqual(['U26441RJ1988PLC100137', 'U30258TG2003PTC141100'])
  })
  test('irrelevant input finds nothing', () => {
    for (const q of ['Reliance Industries', 'Tata Motors', 'pizza', 'asdfghjkl', 'Sun Pharma']) expect(find(q).status, q).toBe('none')
  })
  test('nearest names come from the list', () => {
    for (const n of nearestNames('Aarogya Homes')) expect(companies.some((c) => c.name === n.name)).toBe(true)
  })
})

describe('filters and sorting', () => {
  test('each state and status matches the CSV', () => {
    for (const s of STATES) expect(find('', { ...none, states: [s] }).results).toHaveLength(companies.filter((c) => c.state === s).length)
    for (const s of STATUSES) expect(find('', { ...none, statuses: [s] }).results).toHaveLength(companies.filter((c) => c.status === s).length)
  })
  test('combined with a search', () => {
    const r = find('kaveriya trading', { states: ['Karnataka'], statuses: ['Active'] })
    expect(r.results.map((x) => x.company.number)).toEqual(['U80190KA2024PTC165760'])
  })
  test('several states mean any of them', () => expect(find('', { ...none, states: ['Delhi', 'Kerala'] }).results).toHaveLength(122))
  test('counts say what choosing an option would give', () => {
    const r = find('chemicals', { ...none, statuses: ['Active'] })
    for (const s of STATES) expect(r.facets.states[s], s).toBe(find('chemicals', { states: [s], statuses: ['Active'] }).results.length)
    for (const s of STATUSES) expect(r.facets.statuses[s], s).toBe(find('chemicals', { ...none, statuses: [s] }).results.length)
  })
  test('hidden by filters is not the same as no match', () => {
    expect(find('bluepeak trading', { states: ['Kerala'], statuses: ['Active'] })).toMatchObject({ status: 'filtered-out', beforeFilters: 3 })
    expect(find('reliance', { ...none, states: ['Kerala'] }).status).toBe('none')
  })
  test('sorting with filters', () => {
    const f = { ...none, states: ['Gujarat'] }
    const by = (s: SortKey) => find('foods', f, s).results.map((r) => r.company)
    expect(by('newest').map((c) => c.incorporated)).toEqual(by('newest').map((c) => c.incorporated).sort().reverse())
    expect(by('oldest').map((c) => c.incorporated)).toEqual(by('oldest').map((c) => c.incorporated).sort())
    expect(by('capital-desc')[0]!.capital).toBe(Math.max(...by('oldest').map((c) => c.capital!)))
    expect(by('capital-asc')[0]!.capital).toBe(Math.min(...by('oldest').map((c) => c.capital!)))
    expect(by('name-desc').map((c) => c.name)).toEqual(by('name-asc').map((c) => c.name).sort().reverse())
  })
})

describe('examples shown on the page', () => {
  test('all lead to the promised record', () => {
    for (const e of EXAMPLES) expect(find(e.q).results.some((r) => r.company.number === e.finds), e.q).toBe(true)
    expect(find('Udayan Software').results.some((r) => r.company.oldName === 'Udayan Software Pvt Ltd')).toBe(true)
    for (const q of PLAIN_EXAMPLES) expect(find(q).status, q).toBe('ok')
    expect(sameName(TWIN_NAME)).toHaveLength(5)
  })
})
