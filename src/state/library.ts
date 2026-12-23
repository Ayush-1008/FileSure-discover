import { getCompany } from '../data'
import { createStore } from './store'

const MAX_RECENT = 20
export const MAX_COMPARE = 3

const validNumbers = (raw: unknown, max: number) =>
  Array.isArray(raw) ? [...new Set(raw.filter((n): n is string => typeof n === 'string' && !!getCompany(n)))].slice(0, max) : []

/** Company numbers only. Details are always read from the list itself. */
export const saved = createStore<string[]>('discover.saved', [], (r) => validNumbers(r, 600))
export const toggleSaved = (n: string) => {
  const has = saved.get().includes(n)
  saved.set((list) => (has ? list.filter((x) => x !== n) : [n, ...list]))
  return !has
}

export interface Recent { q: string; at: number }
export const recent = createStore<Recent[]>('discover.recent', [], (r) =>
  Array.isArray(r) ? r.filter((x) => typeof x?.q === 'string' && typeof x?.at === 'number').slice(0, MAX_RECENT) : [],
)
export const addRecent = (q: string) => {
  const text = q.trim().replace(/\s+/g, ' ')
  if (text.length < 2 || text.length > 100) return
  recent.set((list) => {
    // Typing "blue", "bluepeak", "bluepeak tr" is one search, not three
    const rest = list.filter((x) => x.q.toLowerCase() !== text.toLowerCase() && !(Date.now() - x.at < 20000 && text.toLowerCase().startsWith(x.q.toLowerCase())))
    return [{ q: text, at: Date.now() }, ...rest].slice(0, MAX_RECENT)
  })
}
export const removeRecent = (q: string) => recent.set((l) => l.filter((x) => x.q !== q))

export const compare = createStore<string[]>('discover.compare', [], (r) => validNumbers(r, MAX_COMPARE))
export const toggleCompare = (n: string): 'added' | 'removed' | 'full' => {
  const list = compare.get()
  if (list.includes(n)) {
    compare.set(list.filter((x) => x !== n))
    return 'removed'
  }
  if (list.length >= MAX_COMPARE) return 'full'
  compare.set([...list, n])
  return 'added'
}

export interface GuideState { hintDismissed: boolean; done: boolean }
export const guideState = createStore<GuideState>('discover.guide', { hintDismissed: false, done: false }, (r) => ({
  hintDismissed: !!(r as GuideState)?.hintDismissed,
  done: !!(r as GuideState)?.done,
}))
