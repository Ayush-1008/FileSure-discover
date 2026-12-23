import { Info, Lightbulb, Scissors, SearchX, Share2, TriangleAlert } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CompanyRow, RowHeads } from '../components/CompanyRow'
import { CompanyNumber, StatusBadge } from '../components/bits'
import { ActiveChips, FilterBar, SortSelect } from '../components/Filters'
import { SearchBox } from '../components/SearchBox'
import { companies } from '../data'
import { EXAMPLES, PLAIN_EXAMPLES } from '../data/examples'
import { clearFilters, setFilter, setQuery, useSearch } from '../hooks/useSearch'
import { listWords, plural } from '../lib/format'
import { shareLink } from '../lib/share'
import { findInPaste, hasFilters, MAX_QUERY, nearestNames, runSearch, type Filters, type SearchResponse } from '../search'
import { addRecent, recent } from '../state/library'
import { currentLink, goSearch, openCompany } from '../state/route'

const PAGE = 24

function Tries({ items }: { items: (React.ReactNode | false | undefined)[] }) {
  return (
    <ul className="try">
      {items.filter(Boolean).map((x, i) => <li key={i}><Lightbulb size={17} aria-hidden /><span className="min-w-0">{x}</span></li>)}
    </ul>
  )
}
const Try = ({ q }: { q: string }) => <button className="text-link text-left" onClick={() => goSearch(q)}>{q}</button>

function EmptyInput() {
  const past = recent.use().slice(0, 4)
  return (
    <div className="blank panel">
      <h2>What company are you looking for?</h2>
      <p className="mt-2 text-ink2">Type a name, an old name or a company number. A few letters are enough, and spelling mistakes are fine.</p>
      <div className="examples">
        {EXAMPLES.map((e) => <button className="example" key={e.q} onClick={() => goSearch(e.q)} style={{ background: 'var(--bg-2)' }}><b>{e.q}</b><small>{e.why}</small></button>)}
      </div>
      <p className="mt-5">Or describe it: <Try q={PLAIN_EXAMPLES[0]!} />, or <Try q={PLAIN_EXAMPLES[2]!} /></p>
      {past.length > 0 && <p className="mt-3">Your recent searches: {past.map((r, i) => <span key={r.q}>{i > 0 && ', '}<Try q={r.q} /></span>)}</p>}
    </div>
  )
}

function TooLong({ text }: { text: string }) {
  const found = useMemo(() => findInPaste(text), [text])
  const words = text.trim().split(/\s+/)
  let short = ''
  for (const w of words) {
    if ((short + ' ' + w).trim().length > 45) break
    short = (short + ' ' + w).trim()
  }
  if (!short) short = text.trim().slice(0, 45)
  return (
    <div className="blank panel">
      <h2>That search is too long</h2>
      <p className="mt-2 text-ink2">You entered {text.trim().length.toLocaleString('en-IN')} characters. Searches work up to {MAX_QUERY}, and the longest name in this list has 45.</p>
      {found.length > 0 && (
        <>
          <p className="mt-5 mb-2 font-semibold">{found.length === 1 ? 'This company is mentioned in your text' : 'These companies are mentioned in your text'}</p>
          <div className="grid gap-2">
            {found.map((c) => (
              <button className="mini" key={c.number} onClick={() => openCompany(c.number)}>
                <b className="font-semibold">{c.name}</b><StatusBadge status={c.status} /><CompanyNumber number={c.number} /><span>{c.state}</span>
              </button>
            ))}
          </div>
        </>
      )}
      <div className="flex flex-wrap gap-2 mt-6">
        <button className={`btn max-w-full ${found.length ? 'btn-quiet' : 'btn-primary'}`} onClick={() => setQuery(short)}><Scissors size={17} aria-hidden /><span className="truncate">Search “{short.length > 26 ? short.slice(0, 26) + '…' : short}”</span></button>
        <button className="btn btn-quiet" onClick={() => setQuery('')}>Clear search</button>
      </div>
    </div>
  )
}

function NoMatch({ res, q }: { res: SearchResponse; q: string }) {
  const near = useMemo(() => nearestNames(res.text), [res.text])
  const words = res.text.split(' ').filter(Boolean)
  const isNumber = /\d{3}/.test(res.text)
  const first = words.length > 1 && runSearch({ q: words[0]!, filters: { states: [], statuses: [] } }).results.length > 0 ? words[0] : undefined
  return (
    <div className="blank panel">
      <SearchX size={34} aria-hidden style={{ color: 'var(--link)' }} />
      <h2 className="mt-3">We couldn't find a matching company.</h2>
      <p className="mt-2 text-ink2 wrap-anywhere">Nothing in this list of {companies.length} matches “{q.trim().length > 60 ? q.trim().slice(0, 60) + '…' : q.trim()}”{res.oldNameOnly && ' as an old name'}. Similar spellings were checked too.</p>
      <Tries items={[
        near.length > 0 && <>The closest names we have: {near.map((n, i) => <span key={n.name}>{i > 0 && ', '}<Try q={n.name} /></span>)}</>,
        first && <>Search just the first word: <Try q={first} /></>,
        isNumber
          ? <>Check the number against the certificate. It has 21 characters, like <span className="num text-sm">{companies[0]!.number}</span>. The last 6 digits alone also work.</>
          : <>Check the spelling of the first word, which is usually the distinctive part.</>,
        !isNumber && 'Try a shorter version, such as only the first word of the name.',
        !isNumber && 'If the company was renamed, search its old name.',
        isNumber ? 'Search by the company name instead.' : 'Search by the company number, or just its last 6 digits.',
        hasFilters(res.filters) && <button className="text-link" onClick={() => clearFilters(res.detected)}>Clear the selected filters</button>,
      ]} />
      <div className="mt-6"><button className="btn btn-primary" onClick={() => setQuery('')}>Start a new search</button></div>
    </div>
  )
}

function Generic() {
  return (
    <div className="blank panel">
      <h2>Add a word from the name</h2>
      <p className="mt-2 text-ink2">Words like “Private Limited” or “company” are in almost every name, so they can't find one company. Add the first word of the name.</p>
      <div className="examples">{EXAMPLES.slice(0, 2).map((e) => <button className="example" key={e.q} onClick={() => goSearch(e.q)} style={{ background: 'var(--bg-2)' }}><b>{e.q}</b><small>{e.why}</small></button>)}</div>
    </div>
  )
}

function FilteredOut({ res }: { res: SearchResponse }) {
  const f = res.filters
  const drops: [string, keyof Filters, Filters][] = []
  if (f.states.length) drops.push([`state (${listWords(f.states)})`, 'states', { ...f, states: [] }])
  if (f.statuses.length) drops.push([`status (${listWords(f.statuses)})`, 'statuses', { ...f, statuses: [] }])
  if (f.year) drops.push(['year of incorporation', 'year', { ...f, year: undefined }])
  if (f.capital) drops.push(['paid-up capital', 'capital', { ...f, capital: undefined }])
  const counted = drops.map(([label, key, filters]) => {
    const text = `${res.oldNameOnly ? 'old name ' : ''}${res.text}`
    const r = runSearch({ q: text, filters })
    return { label, key, n: hasFilters(filters) || res.text ? r.results.length : companies.length }
  })
  return (
    <div className="blank panel">
      <h2>Your filters hide every match</h2>
      <p className="mt-2 text-ink2 wrap-anywhere">
        {plural(res.beforeFilters, 'company matches', 'companies match')} {res.text ? `“${res.text}”` : 'your search'}, but none fit all the filters you chose.
      </p>
      <ul className="try">
        {drops.length > 1 && counted.filter((d) => d.n > 0).map((d) => (
          <li key={d.key}><Lightbulb size={17} aria-hidden /><button className="text-link text-left" onClick={() => setFilter(d.key, (d.key === 'states' || d.key === 'statuses' ? [] : undefined) as never, res.detected)}>Remove {d.label} to see {plural(d.n, 'company', 'companies')}</button></li>
        ))}
      </ul>
      <div className="mt-5"><button className="btn btn-primary" onClick={() => clearFilters(res.detected)}>Clear filters and show {res.beforeFilters}</button></div>
    </div>
  )
}

function Notes({ res }: { res: SearchResponse }) {
  const n = res.note
  if (!n) return null
  if (n.kind === 'number-possible')
    return (
      <div className="notice" role="note"><TriangleAlert size={18} aria-hidden /><div><b>No company has the number <span className="num">{n.typed}</span>.</b> {res.results.length === 1 ? 'This one is close.' : 'These are close.'} The characters that differ are marked, so check them before you rely on it.</div></div>
    )
  if (n.kind === 'missing-words')
    return (
      <div className="notice" role="note"><Info size={18} aria-hidden /><div><b>No name has {listWords(n.missing.map((w) => `“${w}”`))} with {listWords(n.kept.map((w) => `“${w}”`))}.</b> Showing companies that match {listWords(n.kept.map((w) => `“${w}”`))} only.</div></div>
    )
  return (
    <div className="notice" role="note"><Info size={18} aria-hidden /><div>Nothing is spelled “{n.typed}”. Did you mean <button className="text-link" onClick={() => setQuery(n.shown)}>{n.shown}</button>? Those results are below.</div></div>
  )
}

export function Results() {
  const { route, response: res } = useSearch()
  const [shown, setShown] = useState(PAGE)
  const first = useRef(true)
  useEffect(() => setShown(PAGE), [route.q, route.filters, route.sort])
  useEffect(() => {
    const t = setTimeout(() => (first.current = false), 900)
    return () => clearTimeout(t)
  }, [])
  // Remember a search once the person has stopped typing and it found something
  useEffect(() => {
    if (res.status !== 'ok' || !route.q.trim()) return
    const t = setTimeout(() => addRecent(route.q), 1500)
    return () => clearTimeout(t)
  }, [route.q, res.status])

  const count = res.results.length
  const said =
    res.status === 'ok' ? `${plural(count, 'company', 'companies')} found` : res.status === 'none' ? 'No matching company' : res.status === 'filtered-out' ? 'Filters hide every match' : res.status === 'too-long' ? 'Search is too long' : ''
  const [announce, setAnnounce] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setAnnounce(said), 500)
    return () => clearTimeout(t)
  }, [said, route.q])

  return (
    <div className="wrap">
      <h1 className="sr-only">Search companies</h1>
      <div className="toolbar glass">
        <SearchBox value={route.q} onChange={setQuery} onSubmit={addRecent} autoFocus={!route.company} invalid={res.status === 'too-long'} />
        {res.status !== 'too-long' && res.status !== 'empty' && res.status !== 'generic' && <FilterBar res={res} />}
        {res.status === 'empty' && <FilterBar res={{ ...res, facets: browseFacets }} />}
      </div>
      <p className="sr-only" role="status">{announce}</p>

      <ActiveChips res={res} />
      <div className="mt-4 grid gap-3 grid-cols-[minmax(0,1fr)]">
        {res.status === 'ok' && (
          <>
            <div className="flex items-center gap-2 min-h-11">
              <h2 className="text-lg">{plural(count, 'company', 'companies')}{res.text && <span className="font-medium text-ink2 wrap-anywhere"> for “{res.text}”</span>}</h2>
              <button className="btn btn-plain btn-sm ml-auto" onClick={() => shareLink('FileSure Discover search', currentLink())}><Share2 size={16} aria-hidden /> <span>Share<span className="max-lg:sr-only"> this search</span></span></button>
              <span className="max-md:hidden"><SortSelect res={res} /></span>
            </div>
            <Notes res={res} />
            <div>
              <RowHeads />
              <ol className="grid gap-2.5 grid-cols-[minmax(0,1fr)]" aria-label="Results">
                {res.results.slice(0, shown).map((r, i) => <CompanyRow key={r.company.number} result={r} index={i} fresh={(first.current && i < 12) || i >= PAGE} />)}
              </ol>
            </div>
            {count > shown && <button className="btn btn-quiet mx-auto mt-2" onClick={() => setShown(shown + PAGE)}>Show {Math.min(PAGE, count - shown)} more of {count}</button>}
          </>
        )}
        {res.status === 'empty' && <EmptyInput />}
        {res.status === 'generic' && <Generic />}
        {res.status === 'too-long' && <TooLong text={route.q} />}
        {res.status === 'none' && <NoMatch res={res} q={route.q} />}
        {res.status === 'filtered-out' && <FilteredOut res={res} />}
      </div>
    </div>
  )
}

/** Counts for the whole list, shown while the search box is empty. */
const browseFacets = (() => {
  const f = { states: {} as Record<string, number>, statuses: {} as Record<string, number> }
  for (const c of companies) {
    if (c.state) f.states[c.state] = (f.states[c.state] ?? 0) + 1
    if (c.status) f.statuses[c.status] = (f.statuses[c.status] ?? 0) + 1
  }
  return f
})()
