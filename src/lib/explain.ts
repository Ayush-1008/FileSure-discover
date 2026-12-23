/** Factual, template-based sentences about records. No opinions, no invented facts. */
import { sameName, type Company } from '../data'
import { formatDate, listWords, shortRupees } from './format'

export const FIELDS: { key: string; label: string; get: (c: Company) => string }[] = [
  { key: 'name', label: 'Registered name', get: (c) => c.name },
  { key: 'number', label: 'Company number', get: (c) => c.number },
  { key: 'oldName', label: 'Old name', get: (c) => c.oldName ?? 'None in this list' },
  { key: 'state', label: 'State', get: (c) => c.state ?? 'Not available' },
  { key: 'status', label: 'Status', get: (c) => c.status ?? 'Not available' },
  { key: 'incorporated', label: 'Incorporated', get: (c) => formatDate(c.incorporated) },
  { key: 'capital', label: 'Paid-up capital', get: (c) => shortRupees(c.capital) },
]

export function describe(c: Company): string {
  const parts = [`${c.name} is recorded in ${c.state ?? 'an unknown state'} with the status ${c.status ?? 'not available'}.`]
  parts.push(`It was incorporated on ${formatDate(c.incorporated)} and has a paid-up capital of ${shortRupees(c.capital)}.`)
  parts.push(c.oldName ? `Its old name is ${c.oldName}.` : 'No old name is given for it in this list.')
  const others = sameName(c.name).length - 1
  if (others) parts.push(`${others === 1 ? 'One other company has' : `${others} other companies have`} the same registered name, so check the company number.`)
  return parts.join(' ')
}

export function compareText(list: Company[]): string {
  const differs = FIELDS.filter((f) => f.key !== 'number' && new Set(list.map(f.get)).size > 1)
  const same = FIELDS.filter((f) => f.key !== 'number' && !differs.includes(f))
  const lower = (l: string) => l.charAt(0).toLowerCase() + l.slice(1)
  const parts: string[] = []
  if (same.length) parts.push(`${list.length === 2 ? 'Both' : `All ${list.length}`} have the same ${listWords(same.map((f) => lower(f.label)))}.`)
  if (differs.length) parts.push(`They differ in ${listWords(differs.map((f) => (f.key === 'incorporated' ? 'incorporation date' : lower(f.label))))}.`)
  const dated = list.filter((c) => c.incorporated).sort((a, b) => a.incorporated!.localeCompare(b.incorporated!))
  if (dated.length > 1 && dated[0]!.incorporated !== dated.at(-1)!.incorporated) parts.push(`The oldest was incorporated on ${formatDate(dated[0]!.incorporated)}${dated[0]!.state ? ` in ${dated[0]!.state}` : ''}.`)
  return parts.join(' ')
}
