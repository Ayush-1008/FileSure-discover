import type { Company } from '../data'
import type { Bounds } from '../search'

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const trim = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: 2 })

export const NOT_AVAILABLE = 'Not available'
export const formatRupees = (n: number | null) => (n === null ? NOT_AVAILABLE : inr.format(n))
/** ₹1.42 crore, ₹85 lakh */
export function shortRupees(n: number | null): string {
  if (n === null) return NOT_AVAILABLE
  if (n >= 1e7) return `₹${trim(n / 1e7)} crore`
  if (n >= 1e5) return `₹${trim(n / 1e5)} lakh`
  return inr.format(n)
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** 22 Jul 2023. Built from the text so time zones cannot shift the day. */
export function formatDate(iso: string | null): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '')
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : NOT_AVAILABLE
}

export function yearLabel(b: Bounds): string {
  if (b.min !== undefined && b.max !== undefined) return b.min === b.max ? `Incorporated in ${b.min}` : `Incorporated ${b.min} to ${b.max}`
  return b.min !== undefined ? `Incorporated ${b.min} or later` : `Incorporated ${b.max} or earlier`
}
export function capitalLabel(b: Bounds): string {
  if (b.min !== undefined && b.max !== undefined) return b.min === b.max ? `Capital ${shortRupees(b.min)}` : `Capital ${shortRupees(b.min)} to ${shortRupees(b.max)}`
  return b.min !== undefined ? `Capital ${shortRupees(b.min)} or more` : `Capital ${shortRupees(b.max ?? 0)} or less`
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en-IN')} ${n === 1 ? one : many}`
export const listWords = (w: string[]) => (w.length < 2 ? w.join('') : `${w.slice(0, -1).join(', ')} and ${w.at(-1)}`)

export const companyText = (c: Company) =>
  [
    c.name,
    `Company number: ${c.number}`,
    `Old name: ${c.oldName ?? 'None in this list'}`,
    `State: ${c.state ?? NOT_AVAILABLE}`,
    `Status: ${c.status ?? NOT_AVAILABLE}`,
    `Incorporated: ${formatDate(c.incorporated)}`,
    `Paid-up capital: ${formatRupees(c.capital)}`,
    '',
    'Source: FileSure sample list of made-up companies',
  ].join('\n')

/** Company numbers follow a fixed layout. These parts repeat facts already in the record. */
export function numberParts(n: string) {
  const m = /^([A-Z]\d{5})([A-Z]{2})(\d{4})([A-Z]{3})(\d{6})$/.exec(n)
  return m ? { head: m[1]!, state: m[2]!, year: m[3]!, type: m[4]!, serial: m[5]! } : null
}
