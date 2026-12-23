import { ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { STATES, STATUSES, YEAR_RANGE } from '../data'
import { activeCount, clearFilters, setFilter, setSort, toggleIn } from '../hooks/useSearch'
import { capitalLabel, plural, yearLabel } from '../lib/format'
import { hasFilters, removeDetected, type Bounds, type SearchResponse, type SortKey } from '../search'
import { getRoute, navigate } from '../state/route'
import { useMedia } from '../state/settings'
import { StatusIcon } from './bits'
import { Dialog } from './Dialog'

const SORT_LABELS: Record<SortKey, string> = {
  relevance: 'Best match', 'name-asc': 'Name, A to Z', 'name-desc': 'Name, Z to A', newest: 'Newest first', oldest: 'Oldest first',
  'capital-desc': 'Highest capital', 'capital-asc': 'Lowest capital',
}

export function SortSelect({ res }: { res: SearchResponse }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm min-w-0 max-md:max-w-[46%]">
      <span className="text-ink2 whitespace-nowrap max-[420px]:sr-only">Sort by</span>
      <select className="field" style={{ minHeight: 40, fontSize: 15, minWidth: 0 }} value={res.sort} onChange={(e) => setSort(e.target.value as SortKey, res.detected)}>
        {Object.entries(SORT_LABELS).map(([k, v]) => <option key={k} value={k}>{k === 'relevance' && !res.text ? 'Default (A to Z)' : v}</option>)}
      </select>
    </label>
  )
}

function StateChecks({ res }: { res: SearchResponse }) {
  return (
    <div role="group" aria-label="State">
      {STATES.map((s) => (
        <label className="check" key={s}>
          <input type="checkbox" checked={res.filters.states.includes(s)} onChange={() => setFilter('states', toggleIn(res.filters.states, s), res.detected)} />
          {s}
          <span className="n" aria-label={plural(res.facets.states[s] ?? 0, 'company', 'companies')}>{res.facets.states[s] ?? 0}</span>
        </label>
      ))}
    </div>
  )
}

function StatusToggles({ res }: { res: SearchResponse }) {
  return (
    <div role="group" aria-label="Status" className="status-group">
      {STATUSES.map((s) => (
        <button key={s} className="toggle" aria-pressed={res.filters.statuses.includes(s)} onClick={() => setFilter('statuses', toggleIn(res.filters.statuses, s), res.detected)}>
          <StatusIcon status={s} /> {s} <span className="n">{res.facets.statuses[s] ?? 0}</span>
        </button>
      ))}
    </div>
  )
}

const CAPS: [string, number][] = [['₹10 lakh', 1e6], ['₹50 lakh', 5e6], ['₹1 crore', 1e7], ['₹2 crore', 2e7], ['₹3 crore', 3e7], ['₹4 crore', 4e7], ['₹5 crore', 5e7]]

function Advanced({ res }: { res: SearchResponse }) {
  const id = useId()
  const year = res.filters.year
  const cap = res.filters.capital
  const put = (key: 'year' | 'capital', b: Bounds) => setFilter(key, b.min === undefined && b.max === undefined ? undefined : b, res.detected)
  const years = Array.from({ length: YEAR_RANGE.max - YEAR_RANGE.min + 1 }, (_, i) => YEAR_RANGE.min + i)
  const num = (v: string) => (v ? Number(v) : undefined)
  const swapped = (b: Bounds) => b.min !== undefined && b.max !== undefined && b.min > b.max
  const withExtra = (list: [string, number][], v?: number): [string, number][] => (v === undefined || list.some((x) => x[1] === v) ? list : [...list, [capitalLabel({ min: v, max: v }).replace('Capital ', ''), v] as [string, number]].sort((a, b) => a[1] - b[1]))
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <fieldset>
        <legend className="text-sm font-semibold mb-1.5">Year of incorporation</legend>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor={`${id}y1`}>From year</label>
          <select id={`${id}y1`} className="field flex-1" value={year?.min ?? ''} onChange={(e) => put('year', { min: num(e.target.value), max: year?.max })}>
            <option value="">Any</option>{years.map((y) => <option key={y}>{y}</option>)}
          </select>
          to
          <label className="sr-only" htmlFor={`${id}y2`}>To year</label>
          <select id={`${id}y2`} className="field flex-1" value={year?.max ?? ''} onChange={(e) => put('year', { min: year?.min, max: num(e.target.value) })}>
            <option value="">Any</option>{years.map((y) => <option key={y}>{y}</option>)}
          </select>
        </div>
        {year && swapped(year) && <p className="text-sm mt-1.5" role="alert">The first year is later than the second, so nothing can match.</p>}
      </fieldset>
      <fieldset>
        <legend className="text-sm font-semibold mb-1.5">Paid-up capital</legend>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor={`${id}c1`}>Lowest capital</label>
          <select id={`${id}c1`} className="field flex-1" value={cap?.min ?? ''} onChange={(e) => put('capital', { min: num(e.target.value), max: cap?.max })}>
            <option value="">Any</option>{withExtra(CAPS, cap?.min).map(([l, v]) => <option key={v} value={v}>{l}</option>)}
          </select>
          to
          <label className="sr-only" htmlFor={`${id}c2`}>Highest capital</label>
          <select id={`${id}c2`} className="field flex-1" value={cap?.max ?? ''} onChange={(e) => put('capital', { min: cap?.min, max: num(e.target.value) })}>
            <option value="">Any</option>{withExtra(CAPS, cap?.max).map(([l, v]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        {cap && swapped(cap) && <p className="text-sm mt-1.5" role="alert">The first amount is higher than the second, so nothing can match.</p>}
      </fieldset>
    </div>
  )
}

function StatePicker({ res }: { res: SearchResponse }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('pointerdown', out)
    return () => document.removeEventListener('pointerdown', out)
  }, [open])
  const n = res.filters.states.length
  return (
    <div
      className="relative" ref={box}
      onKeyDown={(e) => { if (e.key === 'Escape' && open) { setOpen(false); box.current?.querySelector('button')?.focus() } }}
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <button className="toggle" aria-expanded={open} data-on={n > 0} onClick={() => setOpen(!open)}>
        State{n === 1 ? `: ${res.filters.states[0]}` : n > 1 ? `: ${n} chosen` : ''} <ChevronDown size={16} aria-hidden />
      </button>
      {open && (
        <div className="pop">
          <StateChecks res={res} />
          {n > 0 && <button className="btn btn-plain btn-sm w-full mt-1" onClick={() => setFilter('states', [], res.detected)}>Clear states</button>}
        </div>
      )}
    </div>
  )
}

export function FilterBar({ res }: { res: SearchResponse }) {
  const phone = useMedia('(max-width: 767px)')
  const [sheet, setSheet] = useState(false)
  const [more, setMore] = useState(false)
  const extra = (res.filters.year ? 1 : 0) + (res.filters.capital ? 1 : 0)
  const count = activeCount(res.filters)

  if (phone)
    return (
      <div className="flex items-center gap-2 pt-2" data-tour="filters">
        <button className="toggle flex-1 justify-center" style={{ minHeight: 44 }} data-on={count > 0} onClick={() => setSheet(true)}>
          <SlidersHorizontal size={17} aria-hidden /> State and status {count > 0 && <span className="count">{count}</span>}
        </button>
        <SortSelect res={res} />
        <Dialog
          open={sheet} onClose={() => setSheet(false)} title="Filter companies"
          footer={
            <div className="flex gap-2">
              <button className="btn btn-quiet flex-1" disabled={!count} onClick={() => clearFilters(res.detected)}>Clear all</button>
              <button className="btn btn-primary flex-1" onClick={() => setSheet(false)}>Show {plural(res.results.length, 'company', 'companies')}</button>
            </div>
          }
        >
          <h3 className="text-base mb-2.5">Status</h3>
          <StatusToggles res={res} />
          <h3 className="text-base mt-6 mb-1">State</h3>
          <div style={{ marginInline: -10 }}><StateChecks res={res} /></div>
          <h3 className="text-base mt-5 mb-3">Year and capital</h3>
          <Advanced res={res} />
        </Dialog>
      </div>
    )

  return (
    <div className="px-1">
      <div className="filters" data-tour="filters">
        <StatePicker res={res} />
        <StatusToggles res={res} />
        <button className="toggle" aria-expanded={more} data-on={extra > 0} onClick={() => setMore(!more)}>
          Year and capital{extra > 0 && ` (${extra})`} <ChevronDown size={16} aria-hidden style={{ transform: more ? 'rotate(180deg)' : undefined, transition: 'transform 160ms' }} />
        </button>
      </div>
      {more && <div className="mt-3 pt-3 pb-1 border-t border-(--line) max-w-[760px]"><Advanced res={res} /></div>}
    </div>
  )
}

/** Everything narrowing the list, each removable on its own. */
export function ActiveChips({ res }: { res: SearchResponse }) {
  const f = res.filters
  const typed = (t: string) => res.detected.some((d) => d.type === t)
  const chips: { key: string; label: string; typed: boolean; remove: () => void }[] = [
    ...f.states.map((s) => ({ key: s, label: s, typed: typed('state'), remove: () => setFilter('states', f.states.filter((x) => x !== s), res.detected) })),
    ...f.statuses.map((s) => ({ key: s, label: s, typed: typed('status'), remove: () => setFilter('statuses', f.statuses.filter((x) => x !== s), res.detected) })),
    ...(f.year ? [{ key: 'year', label: yearLabel(f.year), typed: typed('year'), remove: () => setFilter('year', undefined, res.detected) }] : []),
    ...(f.capital ? [{ key: 'cap', label: capitalLabel(f.capital), typed: typed('capital'), remove: () => setFilter('capital', undefined, res.detected) }] : []),
    ...(res.oldNameOnly
      ? [{ key: 'old', label: 'Old names only', typed: true, remove: () => navigate({ q: removeDetected(getRoute().q, res.detected.filter((d) => d.type === 'oldName')) }, { replace: true, keepScroll: true }) }]
      : []),
  ]
  if (!chips.length) return null
  const fromText = chips.some((c) => c.typed)
  return (
    <div className="flex flex-wrap items-center gap-2 mt-3">
      {fromText && <span className="text-sm text-ink2">Read from your search:</span>}
      <ul className="contents" aria-label="Filters in use">
        {chips.map((c) => (
          <li className="chip" key={c.key}>
            {c.label}
            <button onClick={c.remove} aria-label={`Remove ${c.label}`}><X size={15} aria-hidden /></button>
          </li>
        ))}
      </ul>
      {hasFilters(f) && <button className="btn btn-plain btn-sm" onClick={() => clearFilters(res.detected)}>Clear filters</button>}
    </div>
  )
}
