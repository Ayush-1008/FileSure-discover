import { Mic, Search, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { plural } from '../lib/format'
import { MAX_PASTE, type SearchResult } from '../search'
import { useMedia } from '../state/settings'
import { toast } from '../state/ui'
import { CompanyNumber, Highlight } from './bits'

interface Speech {
  lang: string
  onresult: (e: { results: { 0: { transcript: string } }[] }) => void
  onerror: (e: { error: string }) => void
  onend: () => void
  start(): void
  stop(): void
}
type SpeechCtor = new () => Speech
const speechCtor = () => {
  const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

/** Shown only where the browser supports it. Some browsers send the audio to their own speech service. */
export function VoiceButton({ onText }: { onText: (t: string) => void }) {
  const [on, setOn] = useState(false)
  const rec = useRef<Speech | null>(null)
  useEffect(() => () => rec.current?.stop(), [])
  const Ctor = speechCtor()
  if (!Ctor) return null
  const start = () => {
    if (on) return rec.current?.stop()
    const r = new Ctor()
    r.lang = 'en-IN'
    r.onresult = (e) => onText(e.results[0]![0].transcript.replace(/[.?!]$/, ''))
    r.onerror = (e) => e.error !== 'aborted' && toast(e.error === 'not-allowed' ? 'Microphone access is off. You can type instead.' : 'Could not hear that. Try again or type instead.')
    r.onend = () => setOn(false)
    rec.current = r
    try {
      r.start()
      setOn(true)
    } catch {
      setOn(false)
    }
  }
  return (
    <button type="button" className="icon-btn" onClick={start} aria-pressed={on} aria-label={on ? 'Stop listening' : 'Search by voice'} title="Search by voice (uses your browser's speech service)" style={on ? { background: 'var(--primary)', color: 'var(--on-primary)' } : undefined}>
      <Mic size={19} aria-hidden />
    </button>
  )
}

interface Props {
  value: string
  onChange: (v: string) => void
  onSubmit: (v: string) => void
  big?: boolean
  label?: string
  placeholder?: string
  suggestions?: { results: SearchResult[]; total: number }
  onPick?: (r: SearchResult) => void
  autoFocus?: boolean
  invalid?: boolean
  describedBy?: string
}

export function SearchBox({ value, onChange, onSubmit, big, label = 'Search companies', placeholder = 'Search a company, old name or company number...', suggestions, onPick, autoFocus, invalid, describedBy }: Props) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const narrow = useMedia('(max-width: 639px)')
  const items = suggestions?.results ?? []
  const show = open && items.length > 0

  useEffect(() => setActive(-1), [value])
  useEffect(() => {
    if (autoFocus && matchMedia('(pointer: fine)').matches) input.current?.focus({ preventScroll: true })
  }, [autoFocus])

  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    setOpen(false)
    if (!value.trim()) {
      input.current?.focus()
      return
    }
    if (matchMedia('(pointer: coarse)').matches) input.current?.blur()
    onSubmit(value)
  }
  const keys = (e: KeyboardEvent) => {
    if (!suggestions) return
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && items.length) {
      e.preventDefault()
      setOpen(true)
      const step = e.key === 'ArrowDown' ? 1 : -1
      // -1 means the text itself, so arrows cycle: text, first, ..., last, text
      const n = items.length + 1
      setActive((a) => ((a + 1 + step + n) % n) - 1)
    } else if (e.key === 'Escape' && show) {
      e.preventDefault()
      setOpen(false)
    } else if (e.key === 'Enter' && show && active >= 0) {
      e.preventDefault()
      setOpen(false)
      onPick?.(items[active]!)
    }
  }

  return (
    <form
      role="search"
      className={`search ${big ? 'search-big' : ''}`}
      onSubmit={submit}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <div className="search-field" data-tour="search">
        <Search className="search-lead" size={big ? 23 : 20} aria-hidden />
        <input
          ref={input}
          type="search"
          name="q"
          value={value}
          onChange={(e) => {
            onChange(e.target.value.slice(0, MAX_PASTE))
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={keys}
          placeholder={narrow && placeholder.length > 30 ? 'Name, old name or number' : placeholder}
          aria-label={label}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="search"
          {...(suggestions && { role: 'combobox', 'aria-expanded': show, 'aria-controls': `${id}-list`, 'aria-autocomplete': 'list' as const, 'aria-activedescendant': active >= 0 ? `${id}-${active}` : undefined })}
        />
        {value ? (
          <button type="button" className="icon-btn" aria-label="Clear search" onClick={() => { onChange(''); input.current?.focus() }}>
            <X size={19} aria-hidden />
          </button>
        ) : null}
        <VoiceButton onText={(t) => { onChange(t); onSubmit(t) }} />
        {big && (
          <button className="btn btn-primary" type="submit" aria-label="Search">
            <Search size={19} aria-hidden className="sm:hidden" /><span className="submit-text">Search</span>
          </button>
        )}
      </div>
      {show && (
        <div className="suggest">
          <ul role="listbox" id={`${id}-list`} aria-label="Suggestions">
            {items.map((r, i) => (
              <li
                key={r.company.number}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === active}
                className="suggest-item"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => { setOpen(false); onPick?.(r) }}
              >
                <b className="font-semibold min-w-0"><Highlight text={r.company.name} ranges={r.nameRanges} /></b>
                <span className="sub">{r.company.status}</span>
                <span className="sub min-w-0" style={{ gridColumn: '1 / -1' }}>
                  {r.oldRanges.length > 0 && r.company.oldName ? <>Old name <Highlight text={r.company.oldName} ranges={r.oldRanges} />, {r.company.state}</> : <><CompanyNumber number={r.company.number} ranges={r.numberRanges} diff={r.numberDiff} />, {r.company.state}</>}
                </span>
              </li>
            ))}
          </ul>
          <button type="submit" className="suggest-all" onMouseDown={(e) => e.preventDefault()}>
            {suggestions!.total > items.length ? `See all ${plural(suggestions!.total, 'match', 'matches')}` : 'Open as a results list'}
          </button>
        </div>
      )}
    </form>
  )
}
