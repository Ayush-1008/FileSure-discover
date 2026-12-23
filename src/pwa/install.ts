import { useSyncExternalStore } from 'react'

interface PromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
let deferred: PromptEvent | null = null
let installed = false
let snap = { canPrompt: false, installed: false }
const listeners = new Set<() => void>()
const update = () => {
  snap = { canPrompt: !!deferred, installed: installed || standalone() }
  listeners.forEach((l) => l())
}
export const standalone = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true

export function watchInstall() {
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as PromptEvent
    update()
  })
  // Only the browser's own event counts as installed
  addEventListener('appinstalled', () => {
    installed = true
    deferred = null
    update()
  })
  update()
}
export const useInstall = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => snap)

export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferred) return 'unavailable'
  const e = deferred
  deferred = null
  await e.prompt()
  const { outcome } = await e.userChoice
  update()
  return outcome
}

export function installSteps(): { where: string; steps: string[] } {
  const ua = navigator.userAgent
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1)
  if (ios) return { where: 'iPhone or iPad', steps: ['Open this page in Safari.', 'Tap the Share button.', 'Choose Add to Home Screen, then Add.'] }
  if (/Android/.test(ua)) return { where: 'Android', steps: ['Open the browser menu (three dots).', 'Tap Install app or Add to Home screen.', 'Confirm.'] }
  if (/Firefox/.test(ua)) return { where: 'Firefox', steps: ['Desktop Firefox may not offer to install web apps.', 'Open this page in Chrome or Edge to install it.', 'Or keep using it here. It still works offline after the first visit.'] }
  if (/Mac/.test(ua) && /Safari/.test(ua) && !/Chrome/.test(ua)) return { where: 'Safari on Mac', steps: ['Open the File menu.', 'Choose Add to Dock.', 'Choose Add.'] }
  return { where: 'Chrome or Edge', steps: ['Look for the install icon at the right of the address bar.', 'Or open the browser menu and choose Install.', 'Confirm.'] }
}
