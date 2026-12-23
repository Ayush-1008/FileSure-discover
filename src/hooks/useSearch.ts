import { useDeferredValue, useMemo } from 'react'
import { hasFilters, NO_FILTERS, removeDetected, runSearch, type Bounds, type Detected, type Filters, type SortKey } from '../search'
import { getRoute, navigate, useRoute } from '../state/route'

/** Results for the current address, plus the ways to change it. */
export function useSearch() {
  const route = useRoute()
  const q = useDeferredValue(route.q)
  const response = useMemo(() => runSearch({ q, filters: route.filters, sort: route.sort }), [q, route.filters, route.sort])
  return { route, response, stale: q !== route.q }
}

const TYPE = { states: 'state', statuses: 'status', year: 'year', capital: 'capital' } as const

/**
 * Changes one filter. If that filter was read from the typed text, its phrase leaves the
 * search box and the choice becomes a normal filter, so text and filters never disagree.
 */
export function setFilter<K extends keyof Filters>(key: K, value: Filters[K], detected: Detected[]) {
  const r = getRoute()
  const drop = detected.filter((d) => d.type === TYPE[key])
  navigate({ view: 'search', q: drop.length ? removeDetected(r.q, drop) : r.q, filters: { ...r.filters, [key]: value } }, { replace: true, keepScroll: true })
}
export const toggleIn = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

export function clearFilters(detected: Detected[]) {
  const r = getRoute()
  const drop = detected.filter((d) => d.type !== 'sort' && d.type !== 'oldName')
  navigate({ q: drop.length ? removeDetected(r.q, drop) : r.q, filters: NO_FILTERS }, { replace: true, keepScroll: true })
}
export function setSort(sort: SortKey, detected: Detected[]) {
  const r = getRoute()
  const drop = detected.filter((d) => d.type === 'sort')
  navigate({ q: drop.length ? removeDetected(r.q, drop) : r.q, sort: sort === 'relevance' ? undefined : sort }, { replace: true, keepScroll: true })
}
export const setQuery = (q: string) => navigate({ view: 'search', q }, { replace: true, keepScroll: true })
export const activeCount = (f: Filters) => f.states.length + f.statuses.length + (f.year ? 1 : 0) + (f.capital ? 1 : 0)
export { hasFilters, type Bounds }
