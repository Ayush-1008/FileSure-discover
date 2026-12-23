import { Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { StatusBadge } from '../components/bits'
import { Dialog } from '../components/Dialog'
import { VoiceButton } from '../components/SearchBox'
import { formatDate } from '../lib/format'
import { NO_FILTERS } from '../search'
import { addRecent, compare } from '../state/library'
import { getRoute, goSearch, navigate, openCompany } from '../state/route'
import { setUi, useUi } from '../state/ui'
import { aiAvailable, ask, resetAiCheck, type Reply } from './assistant'

export function Orb({ size = 54, busy }: { size?: number; busy?: boolean }) {
  return <span className={`orb ${busy ? 'busy' : ''}`} style={{ ['--s' as string]: `${size}px` }} aria-hidden><i /><i /><i /></span>
}

export function OrbButton() {
  return (
    <button className="orb-btn" onClick={() => setUi({ panel: 'assistant' })} aria-label="Ask Discover AI" data-tour="assistant">
      <span className="orb-tip">Ask Discover AI</span>
      <Orb size={56} />
    </button>
  )
}

type Msg = { id: number; you: string } | { id: number; reply: Reply }
let lastCompany: string | undefined
/** Remembers which company the person looked at last, so "tell me about this" works. */
export const noteCompany = (n?: string) => n && (lastCompany = n)
let history: Msg[] = []
let seq = 0

export function Assistant() {
  const { panel } = useUi()
  const picked = compare.use()
  const [msgs, setMsgs] = useState<Msg[]>(history)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [live, setLive] = useState<boolean | null>(null)
  const end = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const open = panel === 'assistant'
  const close = () => setUi({ panel: null })

  useEffect(() => {
    if (!open) return
    const check = () => {
      resetAiCheck()
      void aiAvailable().then(setLive)
    }
    void aiAvailable().then(setLive)
    addEventListener('online', check)
    addEventListener('offline', check)
    const t = setTimeout(() => matchMedia('(pointer: fine)').matches && input.current?.focus(), 60)
    return () => {
      clearTimeout(t)
      removeEventListener('online', check)
      removeEventListener('offline', check)
    }
  }, [open])
  useEffect(() => {
    history = msgs
    if (msgs.length) end.current?.scrollIntoView({ block: 'end' })
  }, [msgs, busy])

  const send = async (raw: string) => {
    const q = raw.trim().slice(0, 300)
    if (!q || busy) return
    setText('')
    setMsgs((m) => [...m, { id: ++seq, you: q }])
    setBusy(true)
    const reply = await ask(q, { compare: compare.get(), company: getRoute().company ?? lastCompany })
    setMsgs((m) => [...m, { id: ++seq, reply }])
    setBusy(false)
  }

  const act = (a: NonNullable<Reply['action']>) => {
    setUi({ panel: null })
    if (a.kind === 'apply') {
      addRecent(a.q)
      goSearch(a.q, a.filters)
    } else if (a.kind === 'open') openCompany(a.number)
    else if (a.kind === 'compare') {
      compare.set(a.ids)
      navigate({ view: 'compare', ids: a.ids, company: undefined })
    } else if (a.kind === 'clear') goSearch('', NO_FILTERS)
    else setTimeout(() => setUi({ panel: 'guide' }), 200)
  }

  const starters = [
    ...(picked.length >= 2 ? ['Compare the companies I picked'] : []),
    ...(lastCompany ? ['Tell me about this company'] : []),
    'Find active logistics companies in Rajasthan', 'Which company was previously known as Udayan Software?', 'Healthcare companies in Telangana after 2010',
  ].slice(0, 4)

  return (
    <Dialog
      open={open} onClose={close} kind="assistant" title="Discover AI" lead={<Orb size={34} busy={busy} />}
      footer={
        <form className="search-field" onSubmit={(e) => { e.preventDefault(); void send(text) }}>
          <input ref={input} style={{ paddingLeft: 10 }} value={text} maxLength={300} onChange={(e) => setText(e.target.value)} aria-label="Ask Discover AI" placeholder="Describe the company you need" autoComplete="off" />
          <VoiceButton onText={(t) => void send(t)} />
          <button className="icon-btn" style={{ background: 'var(--primary)', color: 'var(--on-primary)' }} aria-label="Send" disabled={!text.trim() || busy}><Send size={18} aria-hidden /></button>
        </form>
      }
    >
      <p className="text-sm text-ink2 mb-4" role="status">
        {live === null ? 'Checking how questions will be read…' : live
          ? 'Gemini reads your question. Every fact comes from the list on this device. Only the text you type is sent.'
          : 'Generative AI is unavailable right now, so built-in rules on this device read your question. They work offline.'}
      </p>
      {!msgs.length && (
        <>
          <p className="text-lg font-semibold mb-3" style={{ fontFamily: 'var(--font-head)' }}>Describe a company in your own words.</p>
          <div className="grid gap-2">{starters.map((s) => <button key={s} className="mini" style={{ display: 'block', minHeight: 46, fontSize: 15 }} onClick={() => void send(s)}>{s}</button>)}</div>
        </>
      )}
      <div className="msgs" role="log" aria-label="Conversation">
        {msgs.map((m, i) =>
          'you' in m ? <p className="msg-you" key={m.id}>{m.you}</p> : (
            <div className="msg-ai" key={m.id}>
              <p>{m.reply.text}</p>
              {!!m.reply.read?.length && <p className="text-sm text-ink2 flex flex-wrap gap-1.5 items-center">I looked for: {m.reply.read.map((r) => <span key={r} className="rounded-lg px-2 py-0.5 text-ink" style={{ background: 'var(--bg-2)' }}>{r}</span>)}</p>}
              {m.reply.companies?.map((c) => (
                <button className="mini" key={c.number} onClick={() => { close(); openCompany(c.number) }}>
                  <b className="font-semibold">{c.name}</b><StatusBadge status={c.status} />
                  <span className="cin">{c.number}</span><span className="text-ink2">{c.state}</span>
                  <span className="text-ink2 text-[0.8125rem]" style={{ gridColumn: '1/-1' }}>Incorporated {formatDate(c.incorporated)}{c.oldName && `. Old name: ${c.oldName}`}</span>
                </button>
              ))}
              {m.reply.action && <div><button className="btn btn-primary btn-sm" onClick={() => act(m.reply.action!)}>{m.reply.action.label}</button></div>}
              {i === msgs.length - 1 && m.reply.next.length > 0 && <div className="quick">{m.reply.next.map((n) => <button key={n} className="toggle" onClick={() => void send(n)}>{n}</button>)}</div>}
              {live && m.reply.source === 'device' && <p className="text-[0.8125rem] text-ink2">Answered by built-in rules on this device, not by Gemini.</p>}
            </div>
          ),
        )}
        {busy && <p className="text-sm text-ink2">Reading your question…</p>}
      </div>
      <div ref={end} />
    </Dialog>
  )
}
