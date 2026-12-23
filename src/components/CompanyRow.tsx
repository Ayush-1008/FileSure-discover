import { Check, SpellCheck, TriangleAlert } from 'lucide-react'
import { useRef, type PointerEvent } from 'react'
import { sameName } from '../data'
import { formatDate, plural, shortRupees } from '../lib/format'
import type { SearchResult } from '../search'
import { openCompany } from '../state/route'
import { CompanyNumber, CompareButton, Highlight, SaveButton, StatusBadge } from './bits'

const approx = (r: SearchResult) => r.kind.endsWith('spelling') || r.kind === 'number-possible' || r.kind === 'partial'

export function RowHeads() {
  return (
    <div className="heads row-grid" aria-hidden>
      <span>Company</span><span>State</span><span>Incorporated</span><span>Status</span><span>Paid-up capital</span>
    </div>
  )
}

export function CompanyRow({ result: r, index, fresh }: { result: SearchResult; index: number; fresh?: boolean }) {
  const c = r.company
  const twins = sameName(c.name).length - 1
  const ref = useRef<HTMLElement>(null)
  const tilt = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const b = ref.current!.getBoundingClientRect()
    ref.current!.style.setProperty('--ry', `${(((e.clientX - b.left) / b.width - 0.5) * 0.8).toFixed(2)}deg`)
    ref.current!.style.setProperty('--rx', `${(((e.clientY - b.top) / b.height - 0.5) * -1.6).toFixed(2)}deg`)
  }
  const Why = r.kind === 'number-possible' || r.kind === 'partial' ? TriangleAlert : approx(r) ? SpellCheck : Check
  return (
    <li>
      <article ref={ref} className={`row ${fresh ? 'fresh' : ''}`} style={{ ['--i' as string]: index % 24 }} onPointerMove={tilt} data-number={c.number} data-tour={index === 0 ? 'result' : undefined}>
        <div className="row-grid">
          <div className="min-w-0">
            <h3 style={{ fontSize: 'inherit', letterSpacing: 0 }}>
              <button className="row-name" onClick={() => openCompany(c.number)}>
                <Highlight text={c.name} ranges={r.nameRanges} />
              </button>
            </h3>
            <CompanyNumber number={c.number} ranges={r.numberRanges} diff={r.numberDiff} />
            {c.oldName && <p className="old">Old name: <Highlight text={c.oldName} ranges={r.oldRanges} /></p>}
          </div>
          <dl style={{ display: 'contents' }}>
            <div><dt>State</dt><dd>{c.state ?? 'Not available'}</dd></div>
            <div><dt>Incorporated</dt><dd>{formatDate(c.incorporated)}</dd></div>
            <div><dt>Status</dt><dd><StatusBadge status={c.status} /></dd></div>
            <div><dt>Paid-up capital</dt><dd>{shortRupees(c.capital)}</dd></div>
          </dl>
        </div>
        <div className="row-foot">
          {r.reason && <span className={`why ${approx(r) ? 'why-approx' : ''}`}><Why size={15} aria-hidden /> {r.reason}</span>}
          {twins > 0 && <span className="why">{plural(twins, 'other company', 'other companies')} with this exact name</span>}
          <div className="row-acts">
            <SaveButton company={c} />
            <span data-tour={index === 0 ? 'compare' : undefined} className="contents-sm"><CompareButton company={c} small /></span>
            <button className="btn btn-quiet btn-sm" onClick={() => openCompany(c.number)} aria-label={`View details of ${c.name}, ${c.number}`}>View details</button>
          </div>
        </div>
      </article>
    </li>
  )
}
