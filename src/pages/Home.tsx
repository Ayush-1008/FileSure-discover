import { Columns3, FileClock, ListFilter, SpellCheck } from 'lucide-react'
import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { CompanyNumber, StatusBadge } from '../components/bits'
import { SearchBox } from '../components/SearchBox'
import { companies, sameName, sharedNameCount, STATES, STATUSES } from '../data'
import { EXAMPLES, PLAIN_EXAMPLES, TWIN_NAME } from '../data/examples'
import { formatDate, plural, shortRupees } from '../lib/format'
import { MAX_QUERY, runSearch, type SearchResult } from '../search'
import { addRecent } from '../state/library'
import { goSearch, openCompany } from '../state/route'
import { setUi } from '../state/ui'
import { HeroStage } from '../three/HeroStage'

const FEATURES = [
  [SpellCheck, 'Forgives spelling', 'Typos, sound-alikes, split words'],
  [FileClock, 'Knows old names', 'Finds companies that were renamed'],
  [ListFilter, 'Narrows by state and status', 'Counts update as you choose'],
  [Columns3, 'Compares lookalikes', 'Up to 3 companies side by side'],
] as const

export function Home() {
  const [draft, setDraft] = useState('')
  const q = useDeferredValue(draft)
  const res = useMemo(() => runSearch({ q, filters: { states: [], statuses: [] } }), [q])
  const tooLong = draft.trim().length > MAX_QUERY
  const twins = sameName(TWIN_NAME)

  // The 3D scene mirrors the search box: typing, then what the search actually returned.
  useEffect(() => {
    if (!draft.trim()) return setUi({ sceneState: 'idle', sceneTitle: null })
    setUi({ sceneState: 'typing' })
    const t = setTimeout(() => {
      const top = res.results[0]?.company
      setUi(top ? { sceneState: 'found', sceneTitle: { name: top.name, number: top.number } } : { sceneState: 'none' })
    }, 420)
    return () => clearTimeout(t)
  }, [draft, res])
  useEffect(() => () => setUi({ sceneState: 'idle', sceneTitle: null }), [])

  const submit = (text: string) => {
    addRecent(text)
    goSearch(text)
  }
  const pick = (r: SearchResult) => {
    addRecent(draft)
    goSearch(draft)
    openCompany(r.company.number)
  }

  return (
    <div className="wrap">
      <section className="hero">
        <div className="enter relative z-10 min-w-0">
          <h1>Find the right company.</h1>
          <p className="hero-lede">Search by company name, former name or company number, even with spelling variations.</p>
          <SearchBox big autoFocus value={draft} onChange={setDraft} onSubmit={submit} onPick={pick} suggestions={{ results: res.results.slice(0, 5), total: res.results.length }} invalid={tooLong} describedBy="home-help" />
          <p id="home-help" className="text-sm text-ink2 min-h-5 mt-2" role="status">
            {tooLong
              ? `That is ${draft.trim().length} characters. Searches work up to ${MAX_QUERY}. Press Search to see any company numbers or names found inside it.`
              : draft.trim() && !res.results.length && q === draft
                ? res.status === 'generic' ? 'Almost every name has these words. Add the first word of the name.' : 'No match yet. Press Search for things to try.'
                : !draft && <span className="kbd-hint">Press {/Mac/.test(navigator.userAgent) ? '⌘' : 'Ctrl'} K to jump to search from anywhere.</span>}
          </p>
          <div className="examples">
            {EXAMPLES.map((e) => (
              <button className="example" key={e.q} onClick={() => submit(e.q)}>
                <b>{e.q}</b><small>{e.why}</small>
              </button>
            ))}
          </div>
          <p className="mt-3.5 text-[0.9375rem] text-ink2">
            Or describe it: <button className="text-link text-left" onClick={() => submit(PLAIN_EXAMPLES[0]!)}>{PLAIN_EXAMPLES[0]}</button>
          </p>
        </div>
        <div className="stage" aria-hidden><HeroStage /></div>
      </section>

      <ul className="strip glass">
        {FEATURES.map(([Icon, t, d]) => (
          <li key={t}><b><Icon size={18} aria-hidden style={{ color: 'var(--link)' }} />{t}</b><span>{d}</span></li>
        ))}
      </ul>

      <section className="twins panel mt-8" aria-labelledby="twins-h">
        <h2 id="twins-h" className="text-2xl">{twins.length} companies, one name</h2>
        <p className="mt-2 mb-4 text-ink2 max-w-[62ch]">
          {sharedNameCount} of the {companies.length} companies here share their exact name with another. State, date, status and capital tell them apart, so every result shows them.
        </p>
        <p className="font-semibold px-3.5 pb-1">{TWIN_NAME}</p>
        {twins.map((c) => (
          <button className="twin" key={c.number} onClick={() => openCompany(c.number)} aria-label={`${c.name}, ${c.number}, ${c.state}, ${c.status}`}>
            <CompanyNumber number={c.number} />
            <span>{c.state}</span>
            <span>{formatDate(c.incorporated)}</span>
            <span><StatusBadge status={c.status} /></span>
            <span className="max-md:text-right">{shortRupees(c.capital)}</span>
          </button>
        ))}
        <p className="mt-4 px-3.5 text-sm text-ink2">The full list covers {plural(STATES.length, 'state')} and {plural(STATUSES.length, 'status', 'statuses')}.</p>
      </section>
    </div>
  )
}
