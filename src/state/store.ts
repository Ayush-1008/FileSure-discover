import { useSyncExternalStore } from 'react'

/** A small persisted store. Falls back to memory when browser storage is blocked. */
export function createStore<T>(key: string, initial: T, revive: (raw: unknown) => T) {
  const read = (): T => {
    try {
      const raw = localStorage.getItem(key)
      return raw === null ? initial : revive(JSON.parse(raw))
    } catch {
      return initial
    }
  }
  let value = read()
  const listeners = new Set<() => void>()
  const emit = () => listeners.forEach((l) => l())
  const set = (next: T | ((v: T) => T)) => {
    value = typeof next === 'function' ? (next as (v: T) => T)(value) : next
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage full or blocked: keep working in memory */
    }
    emit()
  }
  if (typeof window !== 'undefined')
    window.addEventListener('storage', (e) => {
      if (e.key === key || e.key === null) {
        value = read()
        emit()
      }
    })
  const subscribe = (l: () => void) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }
  const get = () => value
  return { get, set, subscribe, use: () => useSyncExternalStore(subscribe, get) }
}
