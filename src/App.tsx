import { LazyMotion, MotionConfig } from 'motion/react'
import { Component, useEffect, type ReactNode } from 'react'
import { Assistant, noteCompany, OrbButton } from './ai/AssistantUI'
import { Aurora } from './components/Aurora'
import { Details } from './components/Details'
import { InstallPanel, Preferences } from './components/Preferences'
import { Banners, CompareTray, Footer, Nav, Toaster } from './components/Shell'
import { Guide } from './guide/Guide'
import { Tour } from './guide/Tour'
import { Compare } from './pages/Compare'
import { Home } from './pages/Home'
import { RecentPage, Saved } from './pages/Library'
import { Results } from './pages/Results'
import { getRoute, goSearch, useRoute } from './state/route'
import { useApplySettings, useMotionLevel } from './state/settings'

const features = () => import('./lib/motion').then((x) => x.default)

class Boundary extends Component<{ children: ReactNode }> {
  override state = { broken: false }
  static getDerivedStateFromError() {
    return { broken: true }
  }
  override render() {
    if (!this.state.broken) return this.props.children
    return (
      <main className="wrap pt-16">
        <div className="blank panel">
          <h1 className="text-2xl">This page ran into a problem</h1>
          <p className="mt-2 mb-5 text-ink2">Your saved companies are safe. Go back to the start and try again.</p>
          <a className="btn btn-primary" href={location.pathname}>Go to search</a>
        </div>
      </main>
    )
  }
}

export default function App() {
  const { view, company } = useRoute()
  const motion = useMotionLevel()
  useApplySettings()
  useEffect(() => void noteCompany(company), [company])

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        if ('overlay' in document.documentElement.dataset) return
        e.preventDefault()
        if (getRoute().view !== 'home' && getRoute().view !== 'search') goSearch('')
        setTimeout(() => {
          const el = document.querySelector<HTMLInputElement>('main input[type=search]')
          el?.focus()
          el?.select()
        }, 30)
      }
    }
    addEventListener('keydown', keys)
    return () => removeEventListener('keydown', keys)
  }, [])

  useEffect(() => {
    const t = { home: 'FileSure Discover: find the right company', search: 'Search results', compare: 'Compare companies', saved: 'Saved companies', recent: 'Recent searches' }[view]
    document.title = view === 'home' ? t : `${t} | FileSure Discover`
  }, [view])

  return (
    <Boundary>
      <LazyMotion features={features} strict>
        <MotionConfig reducedMotion={motion === 'full' ? 'never' : 'always'} transition={motion === 'off' ? { duration: 0 } : undefined}>
          <a className="skip" href="#main">Skip to content</a>
          <Aurora calm={view !== 'home'} />
          <Banners />
          <Nav />
          <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
            {view === 'home' && <Home />}
            {view === 'search' && <Results />}
            {view === 'compare' && <Compare />}
            {view === 'saved' && <Saved />}
            {view === 'recent' && <RecentPage />}
            <Footer />
          </main>
          <CompareTray />
          <Guide />
          <OrbButton />
          <Details />
          <Assistant />
          <Preferences />
          <InstallPanel />
          <Tour />
          <Toaster />
        </MotionConfig>
      </LazyMotion>
    </Boundary>
  )
}
