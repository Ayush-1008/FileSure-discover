import Fuse from 'fuse.js'
import { companies, getCompany, STATES, STATUSES, type Company } from '../data'
import { createEngine, type Note, type SearchResult } from './engine'
import { clean, compactNumber } from './normalize'
import { parseQuery, type Bounds, type Detected, type SortKey } from './parser'

export type { SearchResult, Note, MatchKind, Range } from './engine'
export type { Bounds, Detected, SortKey } from './parser'
export { removeDetected } from './parser'

/** The longest name in the list is 45 characters. 100 leaves room for a name, a state and conditions. */
export const MAX_QUERY = 100
/** Pasted text beyond this is cut before it is scanned, so a huge paste cannot slow the page. */
export const MAX_PASTE = 5000

export const engine = createEngine(companies)
export const parse = (q: string) => parseQuery(q, (w) => engine.hasWord(w))

export interface Filters {
  states: string[]
  statuses: string[]
  year?: Bounds
  capital?: Bounds
}
export const NO_FILTERS: Filters = { states: [], statuses: [] }
export const hasFilters = (f: Filters) => !!(f.states.length || f.statuses.length || f.year || f.capital)

export interface SearchRequest { q: string; filters: Filters; sort?: SortKey }

export interface SearchResponse {
  status: 'empty' | 'too-long' | 'generic' | 'none' | 'filtered-out' | 'ok'
  results: SearchResult[]
  /** Matches before filters */
  beforeFilters: number
  text: string
  detected: Detected[]
  /** Filters in force: chosen by hand, or read from the text */
  filters: Filters
  oldNameOnly: boolean
  sort: SortKey
  note?: Note
  facets: { states: Record<string, number>; statuses: Record<string, number> }
}

const within = (v: number | null, b?: Bounds) =>
  !b || (v !== null && (b.min === undefined || v >= b.min) && (b.max === undefined || v <= b.max))
const yearOf = (c: Company) => (c.incorporated ? Number(c.incorporated.slice(0, 4)) : null)

export function passes(c: Company, f: Filters, skip?: 'states' | 'statuses'): boolean {
  return (
    (skip === 'states' || !f.states.length || (!!c.state && f.states.includes(c.state))) &&
    (skip === 'statuses' || !f.statuses.length || (!!c.status && f.statuses.includes(c.status))) &&
    within(yearOf(c), f.year) &&
    within(c.capital, f.capital)
  )
}

const tie = (a: SearchResult, b: SearchResult) =>
  b.score - a.score || a.company.name.localeCompare(b.company.name) || a.company.number.localeCompare(b.company.number)
/** Missing values always go last. */
const cmp = (a: number | string | null, b: number | string | null, dir: 1 | -1) =>
  a === null ? (b === null ? 0 : 1) : b === null ? -1 : a < b ? -dir : a > b ? dir : 0

export function sortResults(list: SearchResult[], sort: SortKey): SearchResult[] {
  if (sort === 'relevance') return list
  const by: Record<Exclude<SortKey, 'relevance'>, (a: Company, b: Company) => number> = {
    'name-asc': (a, b) => a.name.localeCompare(b.name),
    'name-desc': (a, b) => b.name.localeCompare(a.name),
    newest: (a, b) => cmp(a.incorporated, b.incorporated, -1),
    oldest: (a, b) => cmp(a.incorporated, b.incorporated, 1),
    'capital-desc': (a, b) => cmp(a.capital, b.capital, -1),
    'capital-asc': (a, b) => cmp(a.capital, b.capital, 1),
  }
  return [...list].sort((a, b) => by[sort](a.company, b.company) || tie(a, b))
}

const browse: SearchResult[] = [...companies]
  .sort((a, b) => a.name.localeCompare(b.name) || a.number.localeCompare(b.number))
  .map((company) => ({ company, kind: 'browse', reason: '', score: 0, nameRanges: [], oldRanges: [], numberRanges: [], numberDiff: [] }))

export function runSearch({ q, filters, sort }: SearchRequest): SearchResponse {
  const query = q.trim()
  const zero = { states: Object.fromEntries(STATES.map((s) => [s, 0])), statuses: Object.fromEntries(STATUSES.map((s) => [s, 0])) }
  const base = { results: [], beforeFilters: 0, text: '', detected: [] as Detected[], filters, oldNameOnly: false, sort: sort ?? ('relevance' as SortKey), facets: zero }
  if (query.length > MAX_QUERY) return { ...base, status: 'too-long' }

  const { text, detected } = parse(query)
  const read = <T extends Detected['type']>(type: T) =>
    detected.filter((d): d is Extract<Detected, { type: T }> => d.type === type).map((d) => d.value)
  const effective: Filters = {
    states: filters.states.length ? filters.states : (read('state') as string[]),
    statuses: filters.statuses.length ? filters.statuses : [...new Set((read('status') as string[][]).flat())],
    year: filters.year ?? (read('year')[0] as Bounds | undefined),
    capital: filters.capital ?? (read('capital')[0] as Bounds | undefined),
  }
  const oldNameOnly = read('oldName').length > 0
  const order = sort ?? (read('sort')[0] as SortKey | undefined) ?? 'relevance'

  let pool: SearchResult[]
  let note: Note | undefined
  // Letters or digits must remain for there to be anything to look up ("!!!" is not a search)
  if (clean(text)) {
    const out = engine.search(text, { field: oldNameOnly ? 'old' : 'any' })
    if (out.status !== 'ok') return { ...base, status: out.status, text, detected, filters: effective, oldNameOnly, sort: order }
    pool = out.results
    note = out.note
  } else if (oldNameOnly) pool = browse.filter((r) => r.company.oldName)
  else if (hasFilters(effective) || read('sort').length) pool = browse
  else {
    const symbolsOnly = query.length > 0 && !clean(query)
    const justFiller = !!clean(query)
    return { ...base, status: symbolsOnly ? 'none' : justFiller ? 'generic' : 'empty', text, detected, filters: effective }
  }

  const facets = structuredClone(zero)
  for (const r of pool) {
    const c = r.company
    if (c.state && passes(c, effective, 'states')) facets.states[c.state]!++
    if (c.status && passes(c, effective, 'statuses')) facets.statuses[c.status]!++
  }
  const results = sortResults(pool.filter((r) => passes(r.company, effective)), order)
  return { status: results.length ? 'ok' : 'filtered-out', results, beforeFilters: pool.length, text, detected, filters: effective, oldNameOnly, sort: order, note, facets }
}

/* ------------------------------------------------------------------ help when nothing matches */

let fuse: Fuse<{ name: string; count: number }> | undefined
/**
 * Loose Fuse.js lookup, used only on the "no match" screen to offer the nearest names.
 * These are never mixed into results.
 */
export function nearestNames(text: string, limit = 3): { name: string; count: number }[] {
  const q = clean(text)
  if (q.length < 3) return []
  if (!fuse) {
    const counts = new Map<string, number>()
    for (const c of companies) counts.set(c.name, (counts.get(c.name) ?? 0) + 1)
    fuse = new Fuse([...counts].map(([name, count]) => ({ name, count })), { keys: ['name'], threshold: 0.42, distance: 40, includeScore: true })
  }
  const lead = new Set<string>()
  return fuse
    .search(q.slice(0, 32), { limit: 40 })
    .filter((r) => {
      const first = r.item.name.split(' ')[0]!
      if (lead.has(first)) return false
      lead.add(first)
      return true
    })
    .slice(0, limit)
    .map((r) => r.item)
}

/** Finds company numbers and full registered names inside a long pasted text. */
export function findInPaste(text: string, limit = 6): Company[] {
  const cut = text.slice(0, MAX_PASTE)
  const found = new Map<string, Company>()
  for (const m of cut.toUpperCase().matchAll(/[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}/g)) {
    const c = getCompany(compactNumber(m[0]))
    if (c) found.set(c.number, c)
  }
  const flat = ` ${clean(cut).replace(/\bpvt\b/g, 'private').replace(/\bltd\b/g, 'limited')} `
  for (const c of companies) {
    if (found.size >= limit) break
    if (flat.includes(` ${clean(c.name)} `)) found.set(c.number, c)
  }
  return [...found.values()].slice(0, limit)
}
