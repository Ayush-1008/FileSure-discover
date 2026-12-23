import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { guideState } from '../state/library'
import { closeCompany, getRoute, goSearch, navigate } from '../state/route'
import { setUi, useUi } from '../state/ui'

const DEMO = 'manthan logistics'
interface Step { target: string; title: string; text: string; go?: () => void }
const toResults = () => {
  const r = getRoute()
  if (r.view !== 'search' || r.q !== DEMO || r.company) goSearch(DEMO)
}
const STEPS: Step[] = [
  { target: 'search', title: 'Search here', text: 'Type a name, an old name or a company number. Spelling mistakes are fine.', go: () => navigate({ view: 'home', q: '', filters: { states: [], statuses: [] }, company: undefined }) },
  { target: 'filters', title: 'Narrow the list', text: 'We searched “manthan logistics” for you. Pick a state or status, and the numbers show how many are left.', go: toResults },
  { target: 'result', title: 'Read the result', text: 'Several companies can share one name. The state, date, status, capital and number tell them apart. Choose a name for full details.', go: toResults },
  { target: 'compare', title: 'Compare lookalikes', text: 'Choose Compare on two or three companies to see them side by side.', go: toResults },
  { target: 'assistant', title: 'Ask in your own words', text: 'Discover AI turns a description into a search, and explains how companies differ.', go: toResults },
  { target: 'saved', title: 'Come back later', text: 'Saved companies and recent searches stay in this browser. Install the app to use it offline.', go: toResults },
]

/** The first visible element marked for this step. Hidden ones are never highlighted. */
const find = (name: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)].find((el) => {
    const r = (el.firstElementChild && getComputedStyle(el).display === 'contents' ? el.firstElementChild : el).getBoundingClientRect()
    return r.width > 0 && r.height > 0
  })

export function Tour() {
  const { tour } = useUi()
  return tour ? <TourInner /> : null
}

function TourInner() {
  const [i, setI] = useState(0)
  const [box, setBox] = useState<DOMRect | null>(null)
  const dlg = useRef<HTMLDialogElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const step = STEPS[i]!

  const finish = () => {
    guideState.set({ hintDismissed: true, done: true })
    setUi({ tour: false })
  }
  useEffect(() => {
    const from = document.activeElement as HTMLElement | null
    if (getRoute().company) closeCompany()
    dlg.current!.showModal()
    return () => {
      if (from?.isConnected) from.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    step.go?.()
    let alive = true
    let tries = 0
    const place = () => {
      if (!alive) return
      const el = find(step.target)
      if (!el) {
        // The view may still be rendering. Skip the step if its element never appears.
        if (tries++ < 25) setTimeout(place, 60)
        else if (i < STEPS.length - 1) setI(i + 1)
        else finish()
        return
      }
      const pinned = !!el.closest('.toolbar, .nav, .dock, .orb-btn') || getComputedStyle(el).position === 'fixed'
      if (!pinned) el.scrollIntoView({ block: 'center', behavior: 'instant' })
      measure()
      next.current?.focus({ preventScroll: true })
    }
    const measure = () => {
      const el = find(step.target)
      if (el && alive) setBox(el.getBoundingClientRect())
    }
    const start = setTimeout(place, 60)
    const settle = setTimeout(measure, 700)
    addEventListener('resize', measure)
    addEventListener('scroll', measure, { passive: true })
    return () => {
      alive = false
      clearTimeout(start)
      clearTimeout(settle)
      removeEventListener('resize', measure)
      removeEventListener('scroll', measure)
    }
  }, [i])

  const [pos, setPos] = useState({ top: 100, left: 20 })
  useLayoutEffect(() => {
    if (!box || !card.current) return
    const h = card.current.offsetHeight
    const w = card.current.offsetWidth
    const below = box.bottom + 18
    const above = box.top - h - 18
    const top = below + h < innerHeight - 8 ? below : above > 8 ? above : Math.max(8, innerHeight - h - 12)
    setPos({ top, left: Math.min(Math.max(12, box.left + box.width / 2 - w / 2), innerWidth - w - 12) })
  }, [box])

  return (
    <dialog ref={dlg} className="dlg tour-dlg" aria-labelledby="tour-t" onCancel={(e) => { e.preventDefault(); finish() }}>
      {box && <div className="spot" style={{ top: box.top - 8, left: box.left - 8, width: box.width + 16, height: box.height + 16 }} />}
      <div className="tour-card" ref={card} style={{ ...pos, visibility: box ? 'visible' : 'hidden' }}>
        <div aria-live="polite">
          <h2 id="tour-t" className="text-lg">{step.title}</h2>
          <p className="mt-1.5 text-ink2">{step.text}</p>
        </div>
        <div className="flex items-center gap-1.5 mt-4">
          <span className="text-sm text-ink2 mr-auto">{i + 1} of {STEPS.length}</span>
          {i < STEPS.length - 1 && <button className="btn btn-plain btn-sm" onClick={finish}>Skip</button>}
          {i > 0 && <button className="btn btn-quiet btn-sm" onClick={() => setI(i - 1)}>Back</button>}
          <button ref={next} className="btn btn-primary btn-sm" onClick={() => (i < STEPS.length - 1 ? setI(i + 1) : finish())}>{i < STEPS.length - 1 ? 'Next' : 'Finish'}</button>
        </div>
      </div>
    </dialog>
  )
}
