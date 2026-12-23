import { BookmarkCheck, ChevronLeft, Columns3, Compass, FileText, ListFilter, Search, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Dialog } from '../components/Dialog'
import { guideState } from '../state/library'
import { setUi, useUi } from '../state/ui'

const STEPS = [
  [Search, 'Search a company', 'Enter a company name, former name or company number. Spelling mistakes are supported.'],
  [ListFilter, 'Refine your results', 'Use state and status filters to narrow down relevant companies.'],
  [FileText, 'Explore company details', 'Select a company to view its complete available information and former name.'],
  [Columns3, 'Compare similar companies', 'Select two or three companies and compare their information.'],
  [Sparkles, 'Ask Discover AI', 'Use the assistant for conversational search, comparisons and company information.'],
  [BookmarkCheck, 'Save or install', 'Save companies for later, or install the app for offline access.'],
] as const

export function Guide() {
  const { panel, tour } = useUi()
  const { hintDismissed } = guideState.use()
  const [i, setI] = useState(0)
  const [hint, setHint] = useState(false)
  const open = panel === 'guide'
  const [Icon, title, text] = STEPS[i]!
  const last = i === STEPS.length - 1

  useEffect(() => {
    if (hintDismissed) return setHint(false)
    const t = setTimeout(() => setHint(true), 4000)
    return () => clearTimeout(t)
  }, [hintDismissed])
  const dismiss = () => guideState.set((s) => ({ ...s, hintDismissed: true }))
  const show = () => {
    dismiss()
    setI(0)
    setUi({ panel: 'guide' })
  }
  const close = () => setUi({ panel: null })

  return (
    <>
      <button className="guide-btn glass" onClick={show}><Compass size={20} aria-hidden /><span>Quick guide</span></button>
      {hint && !panel && !tour && (
        <div className="hint panel" role="note">
          <span>New here? The quick guide takes under a minute.</span>
          <button className="icon-btn" style={{ width: 32, height: 32 }} aria-label="Dismiss hint" onClick={dismiss}><X size={15} aria-hidden /></button>
        </div>
      )}
      <Dialog open={open} onClose={close} kind="guide" title="Quick guide">
        <div className="steps" role="img" aria-label={`Step ${i + 1} of ${STEPS.length}`}>{STEPS.map((_, n) => <i key={n} data-on={n <= i} />)}</div>
        <div className="flex gap-4 mt-5 min-h-[124px]" aria-live="polite">
          <span className="grid place-items-center w-14 h-14 rounded-2xl flex-none" style={{ background: 'var(--selected)' }}><Icon size={26} aria-hidden /></span>
          <div><h3 className="text-lg">{title}</h3><p className="mt-1.5 text-ink2">{text}</p></div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-ink2 mr-auto">{i + 1} of {STEPS.length}</span>
          {i > 0 && <button className="btn btn-quiet btn-sm" onClick={() => setI(i - 1)}><ChevronLeft size={16} aria-hidden /> Back</button>}
          <button className="btn btn-primary btn-sm" onClick={() => { if (last) { guideState.set({ hintDismissed: true, done: true }); close() } else setI(i + 1) }}>{last ? 'Done' : 'Next'}</button>
        </div>
        <button className="btn btn-plain btn-sm w-full mt-4" onClick={() => setUi({ panel: null, tour: true })}>Show me on the page</button>
      </Dialog>
    </>
  )
}
