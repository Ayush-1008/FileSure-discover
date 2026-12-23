import { Bookmark, Columns3, Compass, Download, History, Moon, Search, Settings2, Sun, WifiOff, X } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useRef, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Orb } from '../ai/AssistantUI'
import { getCompany } from '../data'
import { useInstall } from '../pwa/install'
import { compare, saved } from '../state/library'
import { navigate, useRoute, type View } from '../state/route'
import { updateSettings, useDark, useMedia } from '../state/settings'
import { dismissToast, setUi, useUi } from '../state/ui'

const LINKS: [View, string, typeof Search][] = [['home', 'Search', Search], ['compare', 'Compare', Columns3], ['saved', 'Saved', Bookmark], ['recent', 'Recent', History]]
const go = (v: View) => (v === 'home' ? navigate({ view: 'home', q: '', filters: { states: [], statuses: [] }, sort: undefined, company: undefined }) : navigate({ view: v, company: undefined, ids: v === 'compare' ? compare.get() : [] }))

export function Nav() {
  const { view } = useRoute()
  const dark = useDark()
  const phone = useMedia('(max-width: 767px)')
  const wide = useMedia('(min-width: 1024px)')
  const roomy = useMedia('(min-width: 1280px)')
  const { installed } = useInstall()
  const counts: Partial<Record<View, number>> = { saved: saved.use().length, compare: compare.use().length }
  const current = view === 'search' ? 'home' : view
  const badge = (v: View) => !!counts[v] && <span className="count">{counts[v]}<span className="sr-only"> companies</span></span>
  return (
    <>
      <header className="nav wrap">
        <div className="nav-in glass">
          <button className="brand" onClick={() => go('home')} aria-label="FileSure Discover, home"><img src="./favicon.svg" alt="" width="30" height="30" />FileSure Discover</button>
          <nav className="nav-links" aria-label="Main">
            {LINKS.map(([v, label]) => (
              <button key={v} className="nav-link" aria-current={current === v ? 'page' : undefined} onClick={() => go(v)} data-tour={v === 'saved' ? 'saved' : undefined}>
                {!phone && current === v && <m.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 480, damping: 38 }} />}
                <span>{label}</span>{badge(v)}
              </button>
            ))}
            {wide && !installed && <button className="nav-link" onClick={() => setUi({ panel: 'install' })}><Download size={17} aria-hidden /><span>Install App</span></button>}
          </nav>
          <div className="nav-tools flex">
            {!roomy && <button className="icon-btn" onClick={() => setUi({ panel: 'guide' })} aria-label="Quick guide"><Compass size={20} aria-hidden /></button>}
            {!wide && !installed && <button className="icon-btn" onClick={() => setUi({ panel: 'install' })} aria-label="Install App"><Download size={20} aria-hidden /></button>}
            {!phone && <button className="icon-btn" onClick={() => updateSettings({ theme: dark ? 'light' : 'dark' })} aria-label={dark ? 'Use light theme' : 'Use dark theme'}>{dark ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}</button>}
            <button className="icon-btn" onClick={() => setUi({ panel: 'settings' })} aria-label="Settings"><Settings2 size={20} aria-hidden /></button>
          </div>
        </div>
      </header>
      {phone && (
        <nav className="dock glass" aria-label="Main">
          {LINKS.map(([v, label, Icon]) => (
            <button key={v} className="dock-item" aria-current={current === v ? 'page' : undefined} onClick={() => go(v)} data-tour={v === 'saved' ? 'saved' : undefined}>
              {current === v && <m.span layoutId="dock-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 480, damping: 38 }} />}
              <Icon size={21} aria-hidden /><span>{label}</span>{badge(v)}
            </button>
          ))}
          <button className="dock-item" onClick={() => setUi({ panel: 'assistant' })} aria-label="Ask Discover AI" data-tour="assistant"><Orb size={27} /><span>Ask AI</span></button>
        </nav>
      )}
    </>
  )
}

export function CompareTray() {
  const ids = compare.use()
  const { view } = useRoute()
  const open = ids.length > 0 && view !== 'compare'
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    document.documentElement.style.setProperty('--tray-h', open ? `${(ref.current?.offsetHeight ?? 70) + 10}px` : '0px')
  }, [open, ids.length])
  return (
    <AnimatePresence>
      {open && (
        <m.section ref={ref} className="tray glass" aria-label="Companies to compare" initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 90, opacity: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 36 }}>
          <span className="text-sm font-semibold whitespace-nowrap max-md:mr-auto">{ids.length} of 3</span>
          <ul>
            {ids.map((n) => {
              const c = getCompany(n)!
              return (
                <li key={n}><span title={`${c.name}, ${n}`}>{c.name.replace(/ (Private )?Limited$/, '')}<small>{c.state}, {c.incorporated?.slice(0, 4)}</small></span>
                  <button className="icon-btn" style={{ width: 36, height: 40 }} aria-label={`Remove ${c.name}, ${n}`} onClick={() => compare.set(ids.filter((x) => x !== n))}><X size={15} aria-hidden /></button></li>
              )
            })}
          </ul>
          <button className="btn btn-plain btn-sm" onClick={() => compare.set([])}>Clear</button>
          <button className="btn btn-primary btn-sm" disabled={ids.length < 2} title={ids.length < 2 ? 'Choose one more company' : undefined} onClick={() => navigate({ view: 'compare', ids })}>{ids.length < 2 ? 'Pick 1 more' : 'Compare'}</button>
        </m.section>
      )}
    </AnimatePresence>
  )
}

/** Uses the popover top layer so messages stay visible above open panels. */
export function Toaster() {
  const { toast } = useUi()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el?.showPopover) return
    if (el.matches(':popover-open')) el.hidePopover()
    if (toast) el.showPopover()
  }, [toast])
  return (
    <>
      <div ref={ref} popover="manual" className="toast">
        <span>{toast?.text}</span>
        {toast?.action && <button onClick={() => { toast.action!.run(); dismissToast() }}>{toast.action.label}</button>}
      </div>
      <p className="sr-only" role="status">{toast?.text}</p>
    </>
  )
}

export function Banners() {
  const [offline, setOffline] = useState(!navigator.onLine)
  useEffect(() => {
    const f = () => setOffline(!navigator.onLine)
    addEventListener('online', f)
    addEventListener('offline', f)
    return () => { removeEventListener('online', f); removeEventListener('offline', f) }
  }, [])
  const { needRefresh: [fresh, setFresh], updateServiceWorker } = useRegisterSW({
    onRegisteredSW: (_url, reg) => { if (reg) setInterval(() => navigator.onLine && void reg.update().catch(() => {}), 60 * 60 * 1000) },
  })
  return (
    <>
      {offline && <div className="banner" role="status"><WifiOff size={16} aria-hidden /> You're offline. Search, filters, saved companies and comparison still work.</div>}
      {fresh && (
        <div className="banner" role="status" style={{ background: 'var(--selected)', color: 'var(--ink)' }}>
          A new version is ready. <button className="text-link min-h-8" onClick={() => void updateServiceWorker(true)}>Refresh now</button>
          <button className="icon-btn" style={{ width: 32, height: 32 }} aria-label="Later" onClick={() => setFresh(false)}><X size={15} aria-hidden /></button>
        </div>
      )}
    </>
  )
}

export function Footer() {
  return (
    <footer className="foot wrap">
      <p className="max-w-[80ch]">An internship assessment submission for FileSure, not an official FileSure product. All 600 companies are made up, so nothing here describes a real business.</p>
    </footer>
  )
}
