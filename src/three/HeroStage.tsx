import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { settings, useMedia, useMotionLevel } from '../state/settings'
import { useUi } from '../state/ui'
import { canRun3D } from './capability'
import { HeroArt } from './HeroArt'

const Scene = lazy(() => import('./DiscoveryScene'))

class Guard extends Component<{ fallback: ReactNode; children: ReactNode }> {
  override state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/**
 * The drawing is on screen at once. The 3D scene replaces it later, only when the page is
 * idle and the device can handle it. If it fails, the drawing stays.
 */
export function HeroStage() {
  const { scene } = settings.use()
  const motion = useMotionLevel()
  const wide = useMedia('(min-width: 768px)')
  const { sceneState } = useUi()
  const [go, setGo] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setGo(false)
    setReady(false)
    if (scene === 'off' || motion !== 'full' || (scene === 'auto' && !wide)) return
    let idle = 0
    const plan = () => {
      idle = setTimeout(() => (scene === 'on' || canRun3D()) && setGo(true), 500) as unknown as number
    }
    if (document.readyState === 'complete') plan()
    else addEventListener('load', plan, { once: true })
    return () => {
      clearTimeout(idle)
      removeEventListener('load', plan)
    }
  }, [scene, motion, wide])

  return (
    <>
      <div style={{ opacity: ready ? 0 : 1, transition: 'opacity 500ms' }}>{!ready && <HeroArt state={sceneState} />}</div>
      {go && (
        <Guard fallback={null}>
          <Suspense fallback={null}>
            <Scene onReady={() => setReady(true)} />
          </Suspense>
        </Guard>
      )}
    </>
  )
}
