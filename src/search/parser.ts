/**
 * Turns everyday phrasing into filters, with rules only (works offline):
 *   "active logistics companies in Rajasthan" -> logistics + Active + Rajasthan
 * Each detected filter remembers the characters it came from, so removing its chip
 * can remove exactly that phrase from the search box.
 */
import { STATES, STATUSES } from '../data'
import { editDistance } from './distance'
import { clean, compactNumber } from './normalize'

export interface Bounds { min?: number; max?: number }
export type SortKey = 'relevance' | 'name-asc' | 'name-desc' | 'newest' | 'oldest' | 'capital-desc' | 'capital-asc'

export type Detected = { start: number; end: number } & (
  | { type: 'state'; value: string }
  | { type: 'status'; value: string[] }
  | { type: 'year'; value: Bounds }
  | { type: 'capital'; value: Bounds }
  | { type: 'oldName'; value: true }
  | { type: 'sort'; value: SortKey }
)

export interface Parsed {
  /** What is left to match against names and numbers */
  text: string
  detected: Detected[]
}

const CITY_STATE: Record<string, string> = {
  mumbai: 'Maharashtra', bombay: 'Maharashtra', pune: 'Maharashtra', nagpur: 'Maharashtra',
  bengaluru: 'Karnataka', bangalore: 'Karnataka', mysuru: 'Karnataka', mysore: 'Karnataka',
  chennai: 'Tamil Nadu', madras: 'Tamil Nadu', coimbatore: 'Tamil Nadu',
  hyderabad: 'Telangana', kolkata: 'West Bengal', calcutta: 'West Bengal', bengal: 'West Bengal',
  ahmedabad: 'Gujarat', surat: 'Gujarat', vadodara: 'Gujarat',
  jaipur: 'Rajasthan', jodhpur: 'Rajasthan', udaipur: 'Rajasthan',
  lucknow: 'Uttar Pradesh', noida: 'Uttar Pradesh', kanpur: 'Uttar Pradesh',
  kochi: 'Kerala', cochin: 'Kerala', thiruvananthapuram: 'Kerala', trivandrum: 'Kerala',
}
const CODE_STATE: Record<string, string> = {
  UP: 'Uttar Pradesh', DL: 'Delhi', GJ: 'Gujarat', RJ: 'Rajasthan', KA: 'Karnataka',
  MH: 'Maharashtra', WB: 'West Bengal', TN: 'Tamil Nadu', KL: 'Kerala', TG: 'Telangana', TS: 'Telangana',
}

const FILLER = new Set(
  ('company companies co firm firms business businesses the a an all any list show me find search for please which that are is was were with ' +
    'having have has registered incorporated located based in of from by name names named called and give get need want looking look i its their who').split(' '),
)

const NUM = String.raw`(?:₹|rs\.?|inr)?\s*(\d[\d,]*(?:\.\d+)?)\s*(crores?|cr|lakhs?|lacs?|lac|million|mn|thousand|k)?\b(?:\s*(?:rupees|rs))?`
const CAP = String.raw`(?:(?:with|having|whose)\s+)?(?:a\s+)?(?:(?:paid[\s-]*up|share|authorised)\s+)*capital\s*(?:is|of)?\s*`
const YEAR = String.raw`((?:19|20)\d{2})`
const INC = String.raw`(?:(?:that\s+were|which\s+were|were|was)\s+)?(?:(?:incorporated|registered|founded|formed|started|established|set\s+up|born)\s+)?`
const OVER = String.raw`(?:above|over|more\s+than|greater\s+than|exceeding|at\s*least|minimum|min|>=?)`
const UNDER = String.raw`(?:below|under|less\s+than|up\s*to|at\s*most|maximum|max|<=?)`

function rupees(n: string, unit = ''): number {
  const value = Number(n.replace(/,/g, ''))
  const u = unit.toLowerCase()
  if (u.startsWith('cr')) return value * 1e7
  if (u.startsWith('la')) return value * 1e5
  if (u === 'million' || u === 'mn') return value * 1e6
  if (u === 'thousand' || u === 'k') return value * 1e3
  return value
}

/** `isNameWord` tells the parser which words already mean something in the company names. */
export function parseQuery(input: string, isNameWord: (w: string) => boolean = () => false): Parsed {
  // A company number typed with spaces ("u63241 up 2023 ptc 100000") holds a state code and a year, but is not a description.
  const compact = compactNumber(input.replace(/^\s*cin\b/i, ''))
  if (/^[LU]?\d{3,}([A-Z]{2}(\d{1,4}([A-Z]{1,3}\d{0,8})?)?)?$/.test(compact) || /^[A-Z]{2}\d{4}[A-Z]{3}\d*$/.test(compact)) return { text: input.trim(), detected: [] }

  let s = input
  const detected: Detected[] = []

  const take = (m: RegExpMatchArray, make: () => Omit<Detected, 'start' | 'end'>) => {
    const start = m.index!
    const end = start + m[0].length
    detected.push({ ...make(), start, end } as Detected)
    s = s.slice(0, start) + '\u0000'.repeat(end - start) + s.slice(end)
  }
  const match = (source: string) => new RegExp(source, 'i').exec(s)
  const has = (type: Detected['type']) => detected.some((d) => d.type === type)

  // Paid-up capital. Needs a unit, the word "capital", or a figure of at least one lakh.
  const plausible = (m: RegExpMatchArray, pairs: [number, number][]) =>
    /capital|₹|\brs\b|\binr\b/i.test(m[0]) || pairs.some(([n, u]) => m[u] || rupees(m[n]!) >= 1e5)
  let m = match(String.raw`(?:${CAP})?\bbetween\s+${NUM}\s*(?:and|to|-)\s*${NUM}(?:\s+(?:paid[\s-]*up\s+)?capital)?`)
  if (m && plausible(m, [[1, 2], [3, 4]])) {
    const [, a, au, b, bu] = m
    take(m, () => ({ type: 'capital', value: { min: rupees(a!, au ?? bu), max: rupees(b!, bu ?? au) } }))
  }
  for (const [words, side] of [[OVER, 'min'], [UNDER, 'max']] as const) {
    if (has('capital')) break
    m = match(String.raw`(?:${CAP}|(?:with|having)\s+)?(?<![\w])${words}\s*${NUM}(?:\s+(?:in\s+)?(?:paid[\s-]*up\s+)?capital)?`)
    if (m && plausible(m, [[1, 2]])) {
      const v = rupees(m[1]!, m[2])
      take(m, () => ({ type: 'capital', value: { [side]: v } }))
    }
  }
  if (!has('capital') && (m = match(CAP + NUM)) && m[1]) {
    const v = rupees(m[1], m[2])
    take(m, () => ({ type: 'capital', value: { min: v, max: v } }))
  }

  // Sort words
  const sorts: [string, SortKey][] = [
    [String.raw`\b(?:highest|largest|biggest|most)\s+(?:(?:paid[\s-]*up|share)\s+)*capital\b`, 'capital-desc'],
    [String.raw`\b(?:lowest|smallest|least)\s+(?:(?:paid[\s-]*up|share)\s+)*capital\b`, 'capital-asc'],
    [String.raw`\b(?:newest|latest|youngest|most\s+recent)\b(?:\s+first)?`, 'newest'],
    [String.raw`\boldest\b(?:\s+first)?`, 'oldest'],
  ]
  for (const [re, value] of sorts) if (!has('sort') && (m = match(re))) take(m, () => ({ type: 'sort', value }))

  // Incorporation year
  const years: [string, (a: number, b: number) => Bounds][] = [
    [String.raw`${INC}\b(?:between|from)\s+${YEAR}\s*(?:and|to|till|until|-|–)\s*${YEAR}\b`, (a, b) => ({ min: Math.min(a, b), max: Math.max(a, b) })],
    [String.raw`${INC}(?<!\w)(?:before|prior\s+to|earlier\s+than|older\s+than|until|<)\s*${YEAR}\b`, (a) => ({ max: a - 1 })],
    [String.raw`${INC}(?<!\w)(?:after|later\s+than|newer\s+than|post|>)\s*${YEAR}\b`, (a) => ({ min: a + 1 })],
    [String.raw`${INC}\b(?:since|from)\s+${YEAR}\b(?:\s+onwards?)?`, (a) => ({ min: a })],
    [String.raw`${INC}(?:\b(?:in|during)\s+(?:the\s+)?)?${YEAR}['’]?s\b`, (a) => ({ min: Math.floor(a / 10) * 10, max: Math.floor(a / 10) * 10 + 9 })],
    [String.raw`${INC}\b(?:in|during|of)\s+(?:the\s+)?(?:year\s+)?${YEAR}\b(?!\s*[a-z]{3}\d)`, (a) => ({ min: a, max: a })],
    [String.raw`\b(?:incorporated|registered|founded|formed|started|established)\s+${YEAR}\b`, (a) => ({ min: a, max: a })],
  ]
  for (const [re, make] of years)
    if (!has('year') && (m = match(re))) {
      const a = Number(m[1])
      const b = Number(m[2])
      take(m, () => ({ type: 'year', value: make(a, b) }))
    }

  // Status. "Not active" means any of the others.
  const only = (list: string[]) => list.filter((x) => STATUSES.includes(x))
  const statuses: [string, string[]][] = [
    [String.raw`\b(?:not\s+active|non[\s-]?active|inactive|not\s+operating)\b`, STATUSES.filter((x) => x !== 'Active')],
    [String.raw`\b(?:currently\s+|still\s+)?active\b`, ['Active']],
    [String.raw`\b(?:(?:strike|struck|striked)[\s-]*(?:off|of))\b`, ['Strike Off']],
    [String.raw`\b(?:amalgamated|amalgamation|merged)\b`, ['Amalgamated']],
    [String.raw`\b(?:(?:under|in)\s+)?(?:liquidation|liquidated|liquidating)\b`, ['Under Liquidation']],
  ]
  for (const [re, value] of statuses) while ((m = match(re))) take(m, () => ({ type: 'status', value: only(value) }))

  // Old-name intent
  m = match(String.raw`\b(?:(?:that\s+)?(?:was|were)\s+)?(?:(?:previously|formerly|earlier|once|originally)\s+(?:known|called|named)(?:\s+as)?|used\s+to\s+be(?:\s+(?:called|known\s+as|named))?|formerly|previously|(?:old|former|previous|earlier)\s+name(?:\s+(?:is|was|of))?|renamed\s+from)\b\s*:?`)
  if (m) take(m, () => ({ type: 'oldName', value: true }))

  // States: full names, close misspellings, major cities, and two-letter codes
  const words = [...s.matchAll(/[\p{L}\p{N}]+/gu)].map((w) => ({ raw: w[0], w: clean(w[0]), start: w.index, end: w.index + w[0].length }))
  const stateKeys = STATES.map((x) => ({ state: x, key: clean(x).replace(/ /g, '') }))
  const used = new Set<number>()
  const tryState = (text: string, exactOnly: boolean): string | undefined => {
    const exact = stateKeys.find((k) => k.key === text)?.state ?? CITY_STATE[text]
    if (exact || exactOnly || text.length < 5) return exact
    const limit = text.length >= 8 ? 2 : 1
    return stateKeys
      .map((k) => ({ ...k, d: editDistance(text, k.key, limit) }))
      .filter((k) => k.d <= limit && k.key[0] === text[0])
      .sort((a, b) => a.d - b.d)[0]?.state
  }
  for (let i = 0; i < words.length; i++) {
    if (used.has(i)) continue
    const a = words[i]!
    const b = words[i + 1]
    let state: string | undefined
    let last = i
    if (b && s.slice(a.end, b.start).trim() === '') {
      state = tryState(a.w + b.w, false)
      if (state && !CITY_STATE[a.w]) last = i + 1
      else state = undefined
    }
    if (!state && !isNameWord(a.w)) state = tryState(a.w, false)
    const prev = words[i - 1]
    if (!state && a.raw.length === 2) {
      const code = CODE_STATE[a.raw.toUpperCase()]
      const afterIn = prev?.w === 'in' || prev?.w === 'from'
      if (code && (afterIn || (a.raw === a.raw.toUpperCase() && /[a-z]/.test(input)))) state = code
    }
    if (!state) continue
    for (let k = i; k <= last; k++) used.add(k)
    // Swallow the joining word: "in Kerala", "from Delhi"
    const lead = prev && !used.has(i - 1) && /^(in|from|at|of|near)$/.test(prev.w) ? prev.start : a.start
    if (!detected.some((d) => d.type === 'state' && d.value === state))
      detected.push({ type: 'state', value: state, start: lead, end: words[last]!.end })
    s = s.slice(0, lead) + '\u0000'.repeat(words[last]!.end - lead) + s.slice(words[last]!.end)
  }

  // A bare year beside other words: "bluepeak 2012"
  if (!has('year') && /\p{L}{3,}/u.test(s.replace(/\u0000/g, '')) && (m = match(String.raw`(?<![\w])${YEAR}(?![\w])`)) && Number(m[1]) >= 1980 && Number(m[1]) <= 2030) {
    const y = Number(m[1])
    take(m, () => ({ type: 'year', value: { min: y, max: y } }))
  }

  // All companies in the list are Indian, so "in India" is not a condition on the name.
  s = s.replace(/\b(companies|company|firms?)\s+in\s+india\b/i, (x) => ' '.repeat(x.length))
  const left = s.replace(/\u0000+/g, ' ').split(/\s+/).filter(Boolean)
  // A lone short word such as "in" may be the start of "Indrayani", so it stays searchable.
  const kept =
    left.length === 1 && !detected.length && (clean(left[0]!).length <= 2 || !FILLER.has(clean(left[0]!)))
      ? left
      : left.filter((w) => !FILLER.has(clean(w)) && clean(w) !== '')
  return { text: kept.join(' '), detected: detected.sort((a, b) => a.start - b.start) }
}

/** Removes the phrases behind some detected filters from the typed text. */
export function removeDetected(input: string, drop: Detected[]): string {
  let out = input
  for (const d of [...drop].sort((a, b) => b.start - a.start)) out = out.slice(0, d.start) + ' ' + out.slice(d.end)
  out = out.replace(/\s+/g, ' ').trim()
  // "companies" alone is not a search once its filters are gone
  return out.split(' ').every((w) => FILLER.has(clean(w))) ? '' : out
}
