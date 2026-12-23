import { useSyncExternalStore } from 'react'

export interface Toast { id: number; text: string; action?: { label: string; run: () => void } }
interface Ui { panel: null | 'assistant' | 'guide' | 'settings' | 'install'; tour: boolean; toast: Toast | null; sceneState: SceneState; sceneTitle: { name: string; number: string } | null }
/** What the 3D scene shows. Always set from the real state of the search box. */
export type SceneState = 'idle' | 'typing' | 'found' | 'none'

let ui: Ui = { panel: null, tour: false, toast: null, sceneState: 'idle', sceneTitle: null }
const listeners = new Set<() => void>()
export const setUi = (patch: Partial<Ui>) => {
  ui = { ...ui, ...patch }
  listeners.forEach((l) => l())
}
export const getUi = () => ui
export const useUi = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), getUi)

let timer: ReturnType<typeof setTimeout>
export function toast(text: string, action?: Toast['action']) {
  clearTimeout(timer)
  setUi({ toast: { id: Date.now(), text, action } })
  timer = setTimeout(() => setUi({ toast: null }), action ? 7000 : 3200)
}
export const dismissToast = () => {
  clearTimeout(timer)
  setUi({ toast: null })
}
