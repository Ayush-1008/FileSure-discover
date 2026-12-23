import { BookmarkCheck, Bookmark, CircleCheck, CircleHelp, CircleSlash, Columns3, Hourglass, Merge } from 'lucide-react'
import { useState } from 'react'
import type { Company } from '../data'
import { NOT_AVAILABLE, numberParts } from '../lib/format'
import type { Range } from '../search'
import { compare, saved, toggleCompare, toggleSaved } from '../state/library'
import { navigate } from '../state/route'
import { toast } from '../state/ui'

const LOOK: Record<string, [string, typeof CircleCheck]> = {
  Active: ['ok', CircleCheck],
  'Strike Off': ['bad', CircleSlash],
  'Under Liquidation': ['warn', Hourglass],
  Amalgamated: ['calm', Merge],
}
export function StatusIcon({ status, size = 15 }: { status: string; size?: number }) {
  const Icon = LOOK[status]?.[1] ?? CircleHelp
  return <Icon size={size} aria-hidden />
}
export function StatusBadge({ status }: { status: string | null }) {
  return (
    <span className={`status status-${(status && LOOK[status]?.[0]) || 'calm'}`}>
      <StatusIcon status={status ?? ''} />
      {status ?? NOT_AVAILABLE}
    </span>
  )
}

/** Marks parts of a text without ever building HTML from strings. */
export function Highlight({ text, ranges }: { text: string; ranges: Range[] }) {
  if (!ranges.length) return <>{text}</>
  const out = []
  let at = 0
  for (const [i, r] of ranges.entries()) {
    if (r.start < at) continue
    out.push(text.slice(at, r.start), <mark key={i}>{text.slice(r.start, r.end)}</mark>)
    at = r.end
  }
  out.push(text.slice(at))
  return <>{out}</>
}

/** The full 21 characters, spaced into its parts for the eye only. Copying gives the plain number. */
export function CompanyNumber({ number, ranges = [], diff = [] }: { number: string; ranges?: Range[]; diff?: Range[] }) {
  const p = numberParts(number)
  const pieces = p ? [p.head, p.state, p.year, p.type, p.serial] : [number]
  const inside = (list: Range[], i: number) => list.some((r) => i >= r.start && i < r.end)
  let at = 0
  return (
    <span className="cin">
      {pieces.map((piece) => {
        const start = at
        at += piece.length
        const plain = ![...piece].some((_, i) => inside(ranges, start + i) || inside(diff, start + i))
        return (
          <span key={start}>
            {plain
              ? piece
              : [...piece].map((ch, i) =>
                  inside(diff, start + i) ? (
                    <del className="diff" key={i}>{ch}</del>
                  ) : inside(ranges, start + i) ? (
                    <mark key={i} style={{ margin: 0, padding: 0, borderRadius: 0 }}>{ch}</mark>
                  ) : (
                    ch
                  ),
                )}
          </span>
        )
      })}
    </span>
  )
}

export function SaveButton({ company, label = false }: { company: Company; label?: boolean }) {
  const on = saved.use().includes(company.number)
  const [popped, setPopped] = useState(false)
  const click = () => {
    const now = toggleSaved(company.number)
    setPopped(now)
    toast(now ? 'Saved on this device' : 'Removed from saved', now ? undefined : { label: 'Undo', run: () => toggleSaved(company.number) })
  }
  const Icon = on ? BookmarkCheck : Bookmark
  return label ? (
    <button className={`btn btn-quiet ${popped ? 'pop-mark' : ''}`} aria-pressed={on} onClick={click}>
      <Icon size={17} aria-hidden /> {on ? 'Saved' : 'Save'}
    </button>
  ) : (
    <button className={`icon-btn ${popped ? 'pop-mark' : ''}`} style={{ width: 40, height: 40 }} aria-pressed={on} aria-label={`Save ${company.name}, ${company.number}`} title={on ? 'Saved' : 'Save'} onClick={click}>
      <Icon size={19} aria-hidden fill={on ? 'var(--primary)' : 'none'} />
    </button>
  )
}

export function CompareButton({ company, small }: { company: Company; small?: boolean }) {
  const list = compare.use()
  const on = list.includes(company.number)
  return (
    <button
      className={`btn btn-quiet ${small ? 'btn-sm' : ''}`}
      aria-pressed={on}
      aria-label={`Compare ${company.name}, ${company.number}`}
      onClick={() => {
        if (toggleCompare(company.number) === 'full')
          toast('You can compare up to 3 companies. Remove one first.', { label: 'Open compare', run: () => navigate({ view: 'compare', ids: compare.get(), company: undefined }) })
      }}
    >
      <Columns3 size={16} aria-hidden /> {on ? 'Added' : 'Compare'}
    </button>
  )
}
