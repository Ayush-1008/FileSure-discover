/**
 * The only thing a language model may return: search criteria in this fixed shape.
 * It never returns company facts, and anything outside the allowed values is dropped.
 */
import type { Bounds, Filters } from '../search'

export const ALLOWED_STATES = ['Delhi', 'Gujarat', 'Karnataka', 'Kerala', 'Maharashtra', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal']
export const ALLOWED_STATUSES = ['Active', 'Strike Off', 'Under Liquidation', 'Amalgamated']
export const INTENTS = ['search', 'compare', 'summary', 'help', 'unrelated'] as const

export interface Criteria {
  intent: (typeof INTENTS)[number]
  /** Words from a company name or a company number */
  text: string
  oldNameOnly: boolean
  filters: Filters
}

export const MAX_MESSAGE = 300

const pickList = (v: unknown, allowed: string[]) => (Array.isArray(v) ? allowed.filter((a) => v.includes(a)) : [])
const pickInt = (v: unknown, min: number, max: number) => (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? Math.round(v) : undefined)
const pair = (min?: number, max?: number): Bounds | undefined => (min === undefined && max === undefined ? undefined : min !== undefined && max !== undefined && min > max ? { min: max, max: min } : { min, max })

/** Returns null when the reply does not have the expected shape. Used on the server and again in the browser. */
export function validateCriteria(raw: unknown): Criteria | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  if (!INTENTS.includes(r.intent as never) || typeof r.text !== 'string') return null
  return {
    intent: r.intent as Criteria['intent'],
    text: r.text.replace(/[^\p{L}\p{N}\s().,&'-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 80),
    oldNameOnly: r.oldNameOnly === true,
    filters: {
      states: pickList(r.states, ALLOWED_STATES),
      statuses: pickList(r.statuses, ALLOWED_STATUSES),
      year: pair(pickInt(r.yearFrom, 1900, 2100), pickInt(r.yearTo, 1900, 2100)),
      capital: pair(pickInt(r.capitalMin, 0, 1e12), pickInt(r.capitalMax, 0, 1e12)),
    },
  }
}
