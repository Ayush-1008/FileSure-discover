import { useEffect, useSyncExternalStore } from 'react'
import { createStore } from './store'

export interface Settings {
  theme: 'light' | 'dark' | 'system'
  motion: 'full' | 'reduced' | 'off'
  /** 3D scene: decide by device, always, or never */
  scene: 'auto' | 'on' | 'off'
}
const DEFAULTS: Settings = { theme: 'light', motion: 'full', scene: 'auto' }
const oneOf = <T extends string>(v: unknown, list: readonly T[], d: T) => (list.includes(v as T) ? (v as T) : d)

export const settings = createStore<Settings>('discover.settings', DEFAULTS, (raw) => {
  const r = (raw ?? {}) as Partial<Settings>
  return {
    theme: oneOf(r.theme, ['light', 'dark', 'system'], 'light'),
    motion: oneOf(r.motion, ['full', 'reduced', 'off'], 'full'),
    scene: oneOf(r.scene, ['auto', 'on', 'off'], 'auto'),
  }
})
export const updateSettings = (patch: Partial<Settings>) => settings.set((s) => ({ ...s, ...patch }))

export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query)
      m.addEventListener('change', cb)
      return () => m.removeEventListener('change', cb)
    },
    () => window.matchMedia(query).matches,
  )
}

export function useDark(): boolean {
  const { theme } = settings.use()
  const system = useMedia('(prefers-color-scheme: dark)')
  return theme === 'dark' || (theme === 'system' && system)
}

/** The setting in the app, limited by the device's own reduced-motion preference. */
export function useMotionLevel(): Settings['motion'] {
  const { motion } = settings.use()
  const reduce = useMedia('(prefers-reduced-motion: reduce)')
  return reduce && motion === 'full' ? 'reduced' : motion
}

export function useApplySettings() {
  const dark = useDark()
  const motion = useMotionLevel()
  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = dark ? 'dark' : 'light'
    root.dataset.motion = motion
    root.style.background = dark ? '#0D1730' : '#EDF2FB'
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0D1730' : '#EDF2FB')
  }, [dark, motion])
}
