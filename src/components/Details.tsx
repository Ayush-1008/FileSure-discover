import { ArrowRight, Copy, Network, Share2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { getCompany, sameName, type Company } from '../data'
import { useSearch } from '../hooks/useSearch'
import { companyText, formatDate, formatRupees, numberParts, plural, shortRupees } from '../lib/format'
import { copyText, shareLink } from '../lib/share'
import { closeCompany, companyLink, navigate, openCompany, useRoute } from '../state/route'
import { CompanyNumber, CompareButton, SaveButton, StatusBadge } from './bits'
import { Dialog } from './Dialog'

export function Details() {
  const { company: number } = useRoute()
  // Keep showing the last company while the panel animates out
  const last = useRef<string | undefined>(undefined)
  if (number) last.current = number
  const c = getCompany(last.current)
  return (
    <Dialog open={!!number} onClose={closeCompany} kind="drawer" title={c ? 'Company details' : 'Company not found'} footer={c && <Actions c={c} />}>
      {c ? <Body c={c} key={c.number} /> : (
        <div>
          <p className="wrap-anywhere">No company in this list has the number <span className="num">{last.current}</span>. The link may be incomplete or mistyped.</p>
          <button className="btn btn-primary mt-5" onClick={() => navigate({ view: 'search', q: last.current ?? '', company: undefined }, { replace: true })}>Look for similar numbers</button>
        </div>
      )}
    </Dialog>
  )
}

function Actions({ c }: { c: Company }) {
  return (
    <div className="acts">
      <SaveButton company={c} label />
      <CompareButton company={c} />
      <button className="btn btn-quiet" onClick={() => shareLink(c.name, companyLink(c.number))}><Share2 size={16} aria-hidden /> Share</button>
      <button className="btn btn-quiet" onClick={() => copyText(companyText(c), 'Company details copied')}><Copy size={16} aria-hidden /> Copy all</button>
    </div>
  )
}

function Body({ c }: { c: Company }) {
  const { route, response } = useSearch()
  const [map, setMap] = useState(false)
  const why = route.q ? response.results.find((r) => r.company === c)?.reason : undefined
  const parts = numberParts(c.number)
  const twins = sameName(c.name).filter((x) => x !== c)
  return (
    <div className="grid gap-6 grid-cols-[minmax(0,1fr)]">
      <div>
        <h3 className="text-[1.625rem] leading-tight wrap-anywhere">{c.name}</h3>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-3"><StatusBadge status={c.status} />{why && <span className="text-sm text-ink2">{why}</span>}</div>
      </div>

      <section>
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-semibold">Company number</h4>
          <button className="btn btn-plain btn-sm -mr-2" onClick={() => copyText(c.number, 'Company number copied')}><Copy size={15} aria-hidden /> Copy number</button>
        </div>
        {parts ? (
          <div className="anatomy mt-1" aria-label={c.number} role="group">
            <div><span className="num">{parts.head}</span><small>Activity</small></div>
            <div><span className="num">{parts.state}</span><small>State</small></div>
            <div><span className="num">{parts.year}</span><small>Year</small></div>
            <div><span className="num">{parts.type}</span><small>{parts.type === 'PTC' ? 'Private' : parts.type === 'PLC' ? 'Public' : 'Class'}</small></div>
            <div style={{ background: 'var(--selected)' }}><span className="num">{parts.serial}</span><small>Unique digits</small></div>
          </div>
        ) : <CompanyNumber number={c.number} />}
      </section>

      <dl className="facts">
        <div><dt>State</dt><dd>{c.state ?? 'Not available'}</dd></div>
        <div><dt>Status</dt><dd>{c.status ?? 'Not available'}</dd></div>
        <div><dt>Incorporated</dt><dd>{formatDate(c.incorporated)}</dd></div>
        <div><dt>Paid-up capital</dt><dd>{formatRupees(c.capital)}{c.capital !== null && <span className="block text-sm font-normal text-ink2">{shortRupees(c.capital)}</span>}</dd></div>
      </dl>

      <section>
        <h4 className="font-semibold mb-2">Name history</h4>
        {c.oldName ? (
          <>
            <div className="history">
              <div><small>Old name</small>{c.oldName}</div>
              <ArrowRight size={20} aria-label="became" />
              <div><small>Current name</small><b>{c.name}</b></div>
            </div>
            <p className="text-sm text-ink2 mt-2">The date of the change isn't in the dataset.</p>
          </>
        ) : <p className="text-ink2">No former name available in the provided dataset.</p>}
      </section>

      {twins.length > 0 && (
        <section>
          <h4 className="font-semibold">{plural(twins.length, 'other company', 'other companies')} with this exact name</h4>
          <p className="text-sm text-ink2 mb-1">Make sure you have the right one.</p>
          <div style={{ marginInline: -12 }}>
            {twins.map((t) => (
              <button className="namesake" key={t.number} onClick={() => openCompany(t.number)}>
                <span className="font-semibold">{t.state}, {formatDate(t.incorporated)}</span><StatusBadge status={t.status} />
                <CompanyNumber number={t.number} /><span className="text-sm text-right text-ink2">{shortRupees(t.capital)}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section>
        <button className="toggle" aria-expanded={map} onClick={() => setMap(!map)}><Network size={16} aria-hidden /> {map ? 'Hide map' : 'Show as a map'}</button>
        {map && <IdentityMap c={c} />}
      </section>
      <p className="text-sm text-ink2">From FileSure's sample list of made-up companies. Not a real registry record.</p>
    </div>
  )
}

/** One company and its own attributes. The lines are not links between companies. */
function IdentityMap({ c }: { c: Company }) {
  const nodes: [string, string][] = [
    ['Company number', c.number], ['Old name', c.oldName ?? 'None in this list'], ['State', c.state ?? 'Not available'],
    ['Status', c.status ?? 'Not available'], ['Incorporated', formatDate(c.incorporated)], ['Paid-up capital', shortRupees(c.capital)],
  ]
  const at = [[120, 44], [360, 44], [82, 160], [398, 160], [120, 276], [360, 276]] as const
  const wrap = (t: string, n = 21) => {
    const lines = ['']
    for (const w of t.split(' ')) lines.at(-1)!.length + w.length > n ? lines.push(w) : (lines[lines.length - 1] = `${lines.at(-1)} ${w}`.trim())
    return lines
  }
  return (
    <figure className="mt-3 rounded-2xl" style={{ background: 'var(--bg-2)' }}>
      <svg viewBox="0 0 480 320" role="img" aria-label={`${c.name} and its details: ${nodes.map((n) => n.join(' ')).join(', ')}`} className="w-full" fontFamily="var(--font-body)">
        {at.map(([x, y], i) => <line key={i} x1="240" y1="160" x2={x} y2={y} stroke="var(--link)" strokeOpacity=".35" strokeWidth="1.5" />)}
        <circle cx="240" cy="160" r="66" fill="var(--primary)" />
        {wrap(c.name, 14).map((l, i, a) => <text key={i} x="240" y={165 + (i - (a.length - 1) / 2) * 17} textAnchor="middle" fontSize="13.5" fontWeight="700" fill="var(--on-primary)">{l}</text>)}
        {nodes.map(([k, v], i) => {
          const [x, y] = at[i]!
          const lines = i === 0 ? [v] : wrap(v, i > 1 && i < 4 ? 16 : 24)
          const w = i > 1 && i < 4 ? 136 : 196
          return (
            <g key={k}>
              <rect x={x - w / 2} y={y - 26} width={w} height={34 + lines.length * 16} rx="11" fill="var(--surface-solid)" stroke="var(--line)" />
              <text x={x} y={y - 8} textAnchor="middle" fontSize="11.5" fill="var(--ink2)">{k}</text>
              {lines.map((l, j) => <text key={j} x={x} y={y + 10 + j * 16} textAnchor="middle" fontSize={i === 0 ? 12.5 : 13} fontWeight="600" fill="var(--ink)" fontFamily={i === 0 ? 'var(--font-num)' : undefined}>{l}</text>)}
            </g>
          )
        })}
      </svg>
      <figcaption className="text-sm text-ink2 px-4 pb-3">Each line joins this company to one of its own details.</figcaption>
    </figure>
  )
}
