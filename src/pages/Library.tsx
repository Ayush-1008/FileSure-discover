import { Bookmark, History, Search, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { CompanyRow, RowHeads } from '../components/CompanyRow'
import { Dialog } from '../components/Dialog'
import { SearchBox } from '../components/SearchBox'
import { getCompany, type Company } from '../data'
import { plural } from '../lib/format'
import { runSearch, type SearchResult } from '../search'
import { recent, removeRecent, saved } from '../state/library'
import { goSearch, navigate } from '../state/route'
import { toast } from '../state/ui'

const asRow = (company: Company): SearchResult => ({ company, kind: 'browse', reason: '', score: 0, nameRanges: [], oldRanges: [], numberRanges: [], numberDiff: [] })

function Nothing({ icon: Icon, title, text }: { icon: typeof Bookmark; title: string; text: string }) {
  return (
    <div className="blank panel mt-6">
      <Icon size={32} aria-hidden style={{ color: 'var(--link)' }} />
      <h2 className="mt-3">{title}</h2>
      <p className="mt-2 mb-5 text-ink2">{text}</p>
      <button className="btn btn-primary" onClick={() => navigate({ view: 'home', q: '', filters: { states: [], statuses: [] } })}><Search size={17} aria-hidden /> Search companies</button>
    </div>
  )
}

export function Saved() {
  const ids = saved.use()
  const [q, setQ] = useState('')
  const [ask, setAsk] = useState(false)
  const all = ids.map(getCompany).filter((c): c is Company => !!c)
  const res = runSearch({ q, filters: { states: [], statuses: [] } })
  const rows = q.trim() ? res.results.filter((r) => ids.includes(r.company.number)) : all.map(asRow)
  return (
    <div className="wrap pt-6">
      <div className="flex items-center gap-2">
        <h1 className="text-3xl mr-auto">Saved companies</h1>
        {all.length > 0 && <button className="btn btn-quiet" onClick={() => setAsk(true)}><Trash2 size={16} aria-hidden /> Clear all</button>}
      </div>
      {!all.length ? (
        <Nothing icon={Bookmark} title="Nothing saved yet" text="Choose the bookmark on any company to keep it here. Saved companies stay in this browser and work offline." />
      ) : (
        <>
          <p className="mt-2 mb-4 text-ink2">{plural(all.length, 'company', 'companies')}, kept only in this browser.</p>
          {(all.length > 3 || q) && <div className="max-w-xl mb-4"><SearchBox label="Search saved companies" placeholder="Search within saved" value={q} onChange={setQ} onSubmit={() => {}} /></div>}
          {rows.length ? <><RowHeads /><ol className="grid gap-2.5 grid-cols-[minmax(0,1fr)]" aria-label="Saved companies">{rows.map((r, i) => <CompanyRow key={r.company.number} result={r} index={i} />)}</ol></> : (
            <div className="blank panel"><h2>No saved company matches</h2><p className="mt-2 mb-5 text-ink2 wrap-anywhere">“{q.slice(0, 60)}” isn't among your saved companies.</p><div className="flex flex-wrap gap-2"><button className="btn btn-primary" onClick={() => goSearch(q)}>Search the full list</button><button className="btn btn-quiet" onClick={() => setQ('')}>Show all saved</button></div></div>
          )}
        </>
      )}
      <Dialog
        open={ask} onClose={() => setAsk(false)} title="Clear saved companies?"
        footer={<div className="flex gap-2 justify-end"><button className="btn btn-quiet" onClick={() => setAsk(false)}>Keep them</button><button className="btn btn-primary" onClick={() => { const old = ids; saved.set([]); setAsk(false); toast('Saved companies cleared', { label: 'Undo', run: () => saved.set(old) }) }}>Clear {all.length}</button></div>}
      >
        This removes {plural(all.length, 'company', 'companies')} from your saved list in this browser.
      </Dialog>
    </div>
  )
}

const ago = (t: number) => {
  const mins = Math.round((Date.now() - t) / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${plural(mins, 'minute')} ago`
  if (mins < 1440) return `${plural(Math.round(mins / 60), 'hour')} ago`
  return new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function RecentPage() {
  const list = recent.use()
  return (
    <div className="wrap pt-6">
      <div className="flex items-center gap-2">
        <h1 className="text-3xl mr-auto">Recent searches</h1>
        {list.length > 0 && <button className="btn btn-quiet" onClick={() => { const old = list; recent.set([]); toast('Search history cleared', { label: 'Undo', run: () => recent.set(old) }) }}><Trash2 size={16} aria-hidden /> Clear all</button>}
      </div>
      {!list.length ? (
        <Nothing icon={History} title="No recent searches" text="Your last 20 searches appear here, so you can repeat them. They stay in this browser." />
      ) : (
        <ul className="panel rounded-2xl p-2 mt-5">
          {list.map((r) => (
            <li key={r.q} className="flex items-center border-t border-(--line) first:border-0">
              <button className="twin flex-1" style={{ display: 'flex', gap: 14 }} onClick={() => goSearch(r.q)}><History size={18} aria-hidden className="flex-none text-ink2" /><span className="font-semibold wrap-anywhere min-w-0">{r.q}</span><span className="ml-auto text-sm text-ink2 whitespace-nowrap">{ago(r.at)}</span></button>
              <button className="icon-btn" aria-label={`Remove ${r.q}`} onClick={() => removeRecent(r.q)}><X size={18} aria-hidden /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
