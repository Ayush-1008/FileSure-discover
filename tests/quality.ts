/**
 * Search-quality evaluation. Real records, realistic typing. Run: npm run eval
 * Writes docs/search-quality.json, and compares against a plain Fuse.js setup.
 */
import Fuse from 'fuse.js'
import { companies } from '../src/data'
import { runSearch } from '../src/search'
import { tokenize } from '../src/search/normalize'

const same = (s: string | null) => (s ? tokenize(s).join(' ') : '')

/** Typed by hand to imitate real users. [typed, a name or number that must come up] */
export const CURATED: [string, string][] = [
  ['blupeak trading', 'Bluepeak Trading Private Limited'], ['Blue Peak Software', 'Bluepeak Software Private Limited'],
  ['wasundhara agro', 'Vasundhra Agro Private Limited'], ['vasundhara chemicals', 'Vasundhra Chemicals Private Limited'],
  ['vasundra packging', 'Vasundhra Packaging Private Limited'], ['yashodip foods', 'Yashodeep Foods Private Limited'],
  ['yasodeep agro', 'Yashodeep Agro Private Limited'], ['yeshodeep steels', 'Yashodeep Steels Private Limited'],
  ['sahyadri foods', 'Sahyadriya Foods Private Limited'], ['sahiadria healthcare', 'Sahyadriya Healthcare Private Limited'],
  ['sahyadriya helthcare', 'Sahyadriya Healthcare Private Limited'], ['manthn logistcs', 'Manthan Logistics Private Limited'],
  ['manthan logistic pvt ltd', 'Manthan Logistics Private Limited'], ['kaveria trading', 'Kaveriya Trading Private Limited'],
  ['kaveri chemicals', 'Kaveriya Chemicals Private Limited'], ['caveriya foods', 'Kaveriya Foods Private Limited'],
  ['devgri textile', 'Devgiri Textiles Private Limited'], ['dev giri chemicals', 'Devgiri Chemicals Private Limited'],
  ['zephirus electricals', 'Zephyrus Electricals Private Limited'], ['zefyrus steels', 'Zephyrus Steels Private Limited'],
  ['zephrus infra', 'Zephyrus Infra Private Limited'], ['quilon steels', 'Quillon Steels Private Limited'],
  ['qullion chemicals', 'Quillon Chemicals Private Limited'], ['nilgiri foods', 'Nilgirica Foods Limited'],
  ['nilgirika packaging', 'Nilgirica Packaging Private Limited'], ['arohan agro', 'Aarohan Agro Private Limited'],
  ['aarohn steels', 'Aarohan Steels Private Limited'], ['chandrika textiles', 'Chandika Textiles Private Limited'],
  ['chandika electrical', 'Chandika Electricals Private Limited'], ['jaldara infra', 'Jaldhara Infra Private Limited'],
  ['jal dhara textiles', 'Jaldhara Textiles Private Limited'], ['orchidel steels', 'Orchidale Steels Private Limited'],
  ['orchid ale software', 'Orchidale Software Private Limited'], ['harborly foods', 'Harbourly Foods Private Limited'],
  ['harbourley steels', 'Harbourly Steels Private Limited'], ['west brook packaging', 'Westbrooke Packaging Private Limited'],
  ['westbroke steels', 'Westbrooke Steels Private Limited'], ['falconary software', 'Falconry Software Private Limited'],
  ['tarngini textiles', 'Tarangini Textiles Private Limited'], ['tarangni packaging', 'Tarangini Packaging Private Limited'],
  ['udyan healthcare', 'Udayan Healthcare Private Limited'], ['udaan electricals', 'Udayan Electricals Private Limited'],
  ['indrayni foods', 'Indrayani Foods Private Limited'], ['indryani chem', 'Indrayani Chemicals Private Limited'],
  ['lotus field agro', 'Lotusfield Agro Private Limited'], ['lotusfeild trading', 'Lotusfield Trading Private Limited'],
  ['girnaar infra', 'Girnar Infra Private Limited'], ['gernar textiles', 'Girnar Textiles Private Limited'],
  ['parvtiya trading', 'Parvatiya Trading Private Limited'], ['parvatia healthcare', 'Parvatiya Healthcare Private Limited'],
  ['rangolia textiles', 'Rangoliya Textiles Private Limited'], ['rangoli chemicals', 'Rangoliya Chemicals Private Limited'],
  ['everlne packaging', 'Everline Packaging India Limited'], ['evarline agro', 'Everline Agro Private Limited'],
  ['TRADING BLUEPEAK', 'Bluepeak Trading Private Limited'], ['  bluepeak   trading  (p) ltd. ', 'Bluepeak Trading Private Limited'],
  ['udayan sofware', 'Udayan Software Pvt Ltd'], ['parvatya logistic', 'Parvatiya Logistics Pvt Ltd'],
  ['quillon food', 'Quillon Foods Private Limited'], ['zephyrus textile pvt ltd', 'Zephyrus Textiles Pvt Ltd'],
  ['manthan steel', 'Manthan Steels Pvt Ltd'], ['jaldhara softwear', 'Jaldhara Software Private Limited'],
]

/** Nothing in the list should be offered for these. */
export const IRRELEVANT = [
  'Reliance Industries', 'Tata Motors', 'Infosys', 'Wipro', 'Zomato', 'Flipkart', 'Paytm', 'Apollo Hospitals', 'Sun Pharma',
  'Hindustan Unilever', 'Asian Paints', 'Maruti Suzuki', 'Bajaj Finance', 'Godrej', 'Larsen and Toubro', 'HDFC Bank', 'Airtel',
  'Britannia', 'Nestle', 'Amul Dairy', 'Swiggy', 'Ola Cabs', 'Razorpay', 'Zerodha', 'Dr Reddys', 'Cipla', 'Biocon', 'Vedanta',
  'Mahindra', 'Microsoft', 'Google', 'Amazon', 'pizza', 'weather today', 'income tax return', 'director details', 'GST number',
  'asdfghjkl', 'qwerty', 'xyzzy', 'lorem ipsum', 'hello', 'test', 'abcd', '!!!', '@@##', '🙂🙂', '999999999', 'L99999ZZ1900XXX000000',
  'Ramesh Kumar', 'Sharma Brothers', 'Krishna Jewellers', 'Shree Ganesh', 'Balaji Enterprises', 'Laxmi Finance', 'Patel Motors',
]

// Small seeded generator so every run uses the same typos
let seed = 20261223
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)
const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)]!
const letters = [...'abcdefghijklmnopqrstuvwxyz']
function typo(word: string): string {
  const i = 1 + Math.floor(rnd() * (word.length - 2))
  switch (Math.floor(rnd() * 4)) {
    case 0: return word.slice(0, i) + word.slice(i + 1)
    case 1: return word.slice(0, i) + pick(letters) + word.slice(i)
    case 2: return word.slice(0, i) + pick(letters) + word.slice(i + 1)
    default: return word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2)
  }
}
const digitTypo = (n: string) => {
  const spots = [...n].flatMap((c, i) => (/\d/.test(c) ? [i] : []))
  const i = pick(spots)
  return n.slice(0, i) + pick([...'0123456789'].filter((d) => d !== n[i])) + n.slice(i + 1)
}

const fuse = new Fuse(companies, { keys: ['name', 'oldName', 'number'], threshold: 0.4, ignoreLocation: true })
const ours = (q: string) => runSearch({ q, filters: { states: [], statuses: [] } }).results.map((r) => r.company)
const plain = (q: string) => fuse.search(q.slice(0, 32)).map((r) => r.item)

type Case = { q: string; hit: (c: (typeof companies)[number]) => boolean }
const cut2 = (s: string) => s.split(' ').slice(0, 2)
const nameHit = (n: string) => (c: (typeof companies)[number]) => same(c.name) === same(n) || same(c.oldName) === same(n)
const withOld = companies.filter((c) => c.oldName)

export function buildSets(): Record<string, Case[]> {
  const typed = (list: { n: string }[], f: (w: string[]) => string): Case[] => list.map(({ n }) => ({ q: f(cut2(n)), hit: (c) => c.name.startsWith(cut2(n).join(' ')) || !!c.oldName?.startsWith(cut2(n).join(' ')) }))
  const cur = companies.map((c) => ({ n: c.name }))
  const old = withOld.map((c) => ({ n: c.oldName! }))
  return {
    'Exact current name': companies.map((c) => ({ q: c.name, hit: nameHit(c.name) })),
    'Current name, 1 typo in first word': typed(cur, ([a, b]) => `${typo(a!)} ${b}`),
    'Current name, typo in both words': typed(cur, ([a, b]) => `${typo(a!)} ${typo(b!)}`),
    'Exact old name': withOld.map((c) => ({ q: c.oldName!, hit: (x) => x === c || nameHit(c.oldName!)(x) })),
    'Old name, 1 typo in first word': typed(old, ([a, b]) => `${typo(a!)} ${b}`),
    'Exact company number': companies.map((c) => ({ q: c.number, hit: (x) => x === c })),
    'Last 6 digits of number': companies.map((c) => ({ q: c.number.slice(-6), hit: (x) => x === c })),
    'Company number, 1 wrong digit': companies.map((c) => ({ q: digitTypo(c.number), hit: (x) => x === c })),
    'Hand-written misspellings': CURATED.map(([q, n]) => ({ q, hit: nameHit(n) })),
  }
}

export function score(cases: Case[], search: (q: string) => typeof companies) {
  const at = { top1: 0, top3: 0, top5: 0 }
  const misses: string[] = []
  let shown = 0
  let relevant = 0
  for (const c of cases) {
    const list = search(c.q)
    shown += list.length
    relevant += list.filter(c.hit).length
    const rank = list.findIndex(c.hit)
    if (rank === 0) at.top1++
    if (rank >= 0 && rank < 3) at.top3++
    if (rank >= 0 && rank < 5) at.top5++
    else misses.push(c.q)
  }
  const pct = (n: number) => Math.round((1000 * n) / cases.length) / 10
  return { queries: cases.length, top1: pct(at.top1), top3: pct(at.top3), top5: pct(at.top5), avgShown: Math.round((10 * shown) / cases.length) / 10, relevantPct: Math.round((1000 * relevant) / Math.max(1, shown)) / 10, misses: misses.slice(0, 12) }
}

/** Every record searched by its old name must itself be listed, however many share that name. */
export const oldNameRecall = () => withOld.filter((c) => ours(c.oldName!).includes(c)).length / withOld.length
export const sameNameRecall = () => companies.filter((c) => companies.filter((x) => x.name === c.name).every((x) => ours(c.name).includes(x))).length / companies.length

export function evaluate() {
  const sets = buildSets()
  const table = Object.entries(sets).map(([name, cases]) => ({ name, ours: score(cases, ours), fuse: score(cases, plain) }))
  const responses = IRRELEVANT.map((q) => ({ q, r: runSearch({ q, filters: { states: [], statuses: [] } }) }))
  return {
    table,
    irrelevant: {
      queries: IRRELEVANT.length,
      oursReturned: responses.filter((x) => x.r.results.length).map((x) => `${x.q} (${x.r.results.length})`),
      fuseReturned: IRRELEVANT.filter((q) => plain(q).length).length,
    },
    oldNameRecall: oldNameRecall(),
    sameNameRecall: sameNameRecall(),
  }
}
