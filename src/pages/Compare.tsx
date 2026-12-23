import { Plus, Share2, Trash2, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { CompanyNumber, StatusBadge } from '../components/bits'
import { SearchBox } from '../components/SearchBox'
import { getCompany, sameName, type Company } from '../data'
import { TWIN_NAME } from '../data/examples'
import { compareText, FIELDS } from '../lib/explain'
import { shareLink } from '../lib/share'
import { runSearch } from '../search'
import { compare, MAX_COMPARE, toggleCompare } from '../state/library'
import { currentLink, navigate, openCompany, useRoute } from '../state/route'
import { toast } from '../state/ui'

export function Compare() {
  const { ids } = useRoute()
  const chosen = compare.use()
  const [adding, setAdding] = useState('')
  // A shared link sets the selection once. After that the selection drives the address.
  useEffect(() => {
    if (ids.length) compare.set(ids)
  }, [])
  useEffect(() => {
    if (ids.join() !== chosen.join()) navigate({ ids: chosen }, { replace: true, keepScroll: true })
  }, [chosen])
  const list = chosen.map(getCompany).filter((c): c is Company => !!c)
  const res = useMemo(() => runSearch({ q: adding, filters: { states: [], statuses: [] } }), [adding])
  const options = res.results.filter((r) => !chosen.includes(r.company.number))

  const adder = list.length < MAX_COMPARE && (
    <div className="panel rounded-2xl p-4 mt-4 relative z-10">
      <p className="font-semibold mb-2 flex items-center gap-2"><Plus size={18} aria-hidden />{list.length ? 'Add another company' : 'Add the first company'}</p>
      <SearchBox
        label="Add a company to compare" placeholder="Name, old name or number" value={adding} onChange={setAdding}
        suggestions={{ results: options.slice(0, 6), total: Math.min(options.length, 6) }}
        onPick={(r) => { toggleCompare(r.company.number); setAdding('') }}
        onSubmit={(q) => (options.length ? (toggleCompare(options[0]!.company.number), setAdding('')) : toast(`No company matches “${q.slice(0, 30)}”`))}
      />
    </div>
  )

  if (!list.length)
    return (
      <div className="wrap pt-6">
        <h1 className="text-3xl">Compare companies</h1>
        <p className="mt-2 text-ink2 max-w-[60ch]">Put two or three companies side by side to see exactly what differs. Choose Compare on any search result, or add one here.</p>
        {adder}
        <button className="btn btn-quiet mt-4 max-w-full" style={{ whiteSpace: 'normal' }} onClick={() => compare.set(sameName(TWIN_NAME).slice(0, 3).map((c) => c.number))}>See an example: three companies named {TWIN_NAME.replace(' Private Limited', '')}</button>
      </div>
    )

  return (
    <div className="wrap pt-6">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-3xl mr-auto">Compare companies</h1>
        {list.length > 1 && <button className="btn btn-quiet" onClick={() => shareLink('Company comparison', currentLink())}><Share2 size={16} aria-hidden /> Share</button>}
        <button className="btn btn-quiet" onClick={() => { const old = compare.get(); compare.set([]); toast('Comparison cleared', { label: 'Undo', run: () => compare.set(old) }) }}><Trash2 size={16} aria-hidden /> Clear</button>
      </div>
      {list.length > 1 ? <p className="mt-3 text-ink2 max-w-[75ch]">{compareText(list)}</p> : <p className="mt-3 text-ink2">Add one more company to compare.</p>}
      <div className="panel rounded-[20px] mt-5 overflow-hidden">
        <table className="cmp" role="table">
          <thead role="rowgroup">
            <tr role="row">
              <td role="cell" />
              {list.map((c, i) => (
                <th key={c.number} scope="col" role="columnheader">
                  <div className="flex items-start gap-2.5">
                    <span className="key" aria-hidden>{i + 1}</span>
                    <button className="row-name flex-1" onClick={() => openCompany(c.number)}>{c.name}</button>
                    <button className="icon-btn -mt-2 -mr-2" onClick={() => toggleCompare(c.number)} aria-label={`Remove ${c.name}, ${c.number}`}><X size={18} aria-hidden /></button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {FIELDS.slice(1).map((f) => {
              const diff = list.length > 1 && new Set(list.map(f.get)).size > 1
              return (
                <tr key={f.key} data-diff={diff} role="row">
                  <th scope="row" role="rowheader">{f.label}{list.length > 1 && <span className="tag max-md:inline max-md:ml-2">{diff ? 'Different' : 'Same'}</span>}</th>
                  {list.map((c, i) => (
                    <td key={c.number} role="cell"><span className="key" aria-hidden>{i + 1}</span><span className="min-w-0">{f.key === 'number' ? <CompanyNumber number={c.number} /> : f.key === 'status' ? <StatusBadge status={c.status} /> : f.get(c)}</span></td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {adder}
    </div>
  )
}
