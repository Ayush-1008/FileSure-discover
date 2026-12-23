import raw from './companies.json'
import type { Company } from './types'

export type { Company } from './types'

export const companies = raw as Company[]

const byNumber = new Map(companies.map((c) => [c.number, c]))
export const getCompany = (number: string | null | undefined): Company | undefined =>
  number ? byNumber.get(number.trim().toUpperCase()) : undefined

const uniqueSorted = (values: (string | null)[]) =>
  [...new Set(values.filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b))

export const STATES = uniqueSorted(companies.map((c) => c.state))
/** Active first, then the ways a company can stop being active. */
export const STATUSES = ['Active', 'Strike Off', 'Under Liquidation', 'Amalgamated'].filter((s) =>
  companies.some((c) => c.status === s),
)

const byName = new Map<string, Company[]>()
for (const c of companies) byName.set(c.name, [...(byName.get(c.name) ?? []), c])
/** Every company registered under exactly this name, oldest first. */
export const sameName = (name: string): Company[] =>
  [...(byName.get(name) ?? [])].sort((a, b) => (a.incorporated ?? '').localeCompare(b.incorporated ?? ''))
export const sharedNameCount = companies.filter((c) => (byName.get(c.name)?.length ?? 0) > 1).length
export const YEAR_RANGE = (() => {
  const years = companies.flatMap((c) => (c.incorporated ? [Number(c.incorporated.slice(0, 4))] : []))
  return { min: Math.min(...years), max: Math.max(...years) }
})()
