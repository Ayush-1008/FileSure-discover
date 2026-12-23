import { useSyncExternalStore } from 'react'
import { getCompany, STATES, STATUSES } from '../data'
import { hasFilters, MAX_PASTE, type Bounds, type Filters, type SortKey } from '../search'

export type View = 'home' | 'search' | 'compare' | 'saved' | 'recent'
export interface Route {
  view: View
  q: string
  filters: Filters
  sort?: SortKey
  /** Company number of the open details panel. May be unknown if the link was wrong. */
  company?: string
  ids: string[]
}

const SORTS: SortKey[] = ['relevance', 'name-asc', 'name-desc', 'newest', 'oldest', 'capital-desc', 'capital-asc']
const list = (v: string | null, allowed: string[]) =>
  v ? [...new Set(v.split(',').map((x) => allowed.find((a) => a.toLowerCase() === x.trim().toLowerCase())).filter((x): x is string => !!x))] : []
const int = (v: string | null, min: number, max: number) => {
  if (v === null || !/^\d{1,12}$/.test(v)) return undefined
  const n = Number(v)
  return n >= min && n <= max ? n : undefined
}
const bounds = (min?: number, max?: number): Bounds | undefined => (min === undefined && max === undefined ? undefined : { min, max })

/** Reads the address bar. Anything malformed is ignored rather than trusted. */
export function parseRoute(search: string): Route {
  const p = new URLSearchParams(search)
  const q = (p.get('q') ?? '').slice(0, MAX_PASTE)
  const filters: Filters = {
    states: list(p.get('state'), STATES),
    statuses: list(p.get('status'), STATUSES),
    year: bounds(int(p.get('from'), 1900, 2100), int(p.get('to'), 1900, 2100)),
    capital: bounds(int(p.get('capmin'), 0, 1e12), int(p.get('capmax'), 0, 1e12)),
  }
  const v = p.get('view')
  const view: View = v === 'compare' || v === 'saved' || v === 'recent' || v === 'search' ? v : q || hasFilters(filters) ? 'search' : 'home'
  const sort = p.get('sort') as SortKey
  return {
    view, q, filters,
    sort: SORTS.includes(sort) ? sort : undefined,
    company: p.get('company')?.slice(0, 40) || undefined,
    ids: (p.get('ids') ?? '').split(',').flatMap((n) => getCompany(n)?.number ?? []).slice(0, 3),
  }
}

export function buildSearch(r: Route): string {
  const p = new URLSearchParams()
  const blank = !r.q && !hasFilters(r.filters)
  if (r.view !== 'home' && (r.view !== 'search' || blank)) p.set('view', r.view)
  if (r.view === 'search') {
    // Very long pasted text stays out of the address bar
    if (r.q && r.q.length <= 300) p.set('q', r.q)
    if (r.filters.states.length) p.set('state', r.filters.states.join(','))
    if (r.filters.statuses.length) p.set('status', r.filters.statuses.join(','))
    if (r.filters.year?.min !== undefined) p.set('from', String(r.filters.year.min))
    if (r.filters.year?.max !== undefined) p.set('to', String(r.filters.year.max))
    if (r.filters.capital?.min !== undefined) p.set('capmin', String(r.filters.capital.min))
    if (r.filters.capital?.max !== undefined) p.set('capmax', String(r.filters.capital.max))
    if (r.sort) p.set('sort', r.sort)
  }
  if (r.view === 'compare' && r.ids.length) p.set('ids', r.ids.join(','))
  if (r.company) p.set('company', r.company)
  const s = p.toString().replace(/%2C/g, ',').replace(/%20/g, '+')
  return s ? `?${s}` : ''
}

let route: Route = parseRoute(typeof location === 'undefined' ? '' : location.search)
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
if (typeof window !== 'undefined')
  window.addEventListener('popstate', () => {
    route = parseRoute(location.search)
    emit()
  })

export const getRoute = () => route
export const useRoute = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), getRoute)

export function navigate(patch: Partial<Route>, opts: { replace?: boolean; keepScroll?: boolean } = {}) {
  const before = route
  route = { ...route, ...patch }
  const url = location.pathname + buildSearch(route)
  try {
    if (opts.replace) history.replaceState(history.state, '', url)
    else history.pushState({ panel: !!patch.company }, '', url)
  } catch {
    /* Safari limits how often the address can change. The view still updates. */
  }
  emit()
  if (before.view !== route.view && !opts.keepScroll) window.scrollTo(0, 0)
}

export const openCompany = (number: string) => navigate({ company: number }, { replace: !!route.company, keepScroll: true })
export function closeCompany() {
  if ((history.state as { panel?: boolean } | null)?.panel) history.back()
  else navigate({ company: undefined }, { replace: true, keepScroll: true })
}
export const goSearch = (q: string, filters: Filters = { states: [], statuses: [] }, extra: Partial<Route> = {}) =>
  navigate({ view: 'search', q, filters, sort: undefined, company: undefined, ...extra })

const origin = () => location.origin + location.pathname
export const companyLink = (n: string) => `${origin()}?company=${n}`
export const currentLink = () => origin() + buildSearch({ ...route, company: undefined })
