import { getCompany, type Company } from '../data'
import { hasFilters, nearestNames, runSearch, type Filters, type SearchResponse } from '../search'
import { capitalLabel, listWords, plural, yearLabel } from '../lib/format'
import { compareText, describe } from '../lib/explain'
import { validateCriteria, type Criteria } from './criteria'

export type Source = 'device' | 'gemini'
export interface Reply {
  source: Source
  text: string
  /** How the question was read, shown as chips */
  read?: string[]
  companies?: Company[]
  action?: { label: string } & ({ kind: 'apply'; q: string; filters: Filters } | { kind: 'compare'; ids: string[] } | { kind: 'open'; number: string } | { kind: 'guide' } | { kind: 'clear' })
  next: string[]
}
export interface Context {
  /** Companies chosen for comparison */
  compare: string[]
  /** Company whose details were open last */
  company?: string
}

const none: Filters = { states: [], statuses: [] }

function readAs(res: SearchResponse): string[] {
  const f = res.filters
  return [
    ...(res.text ? [`${/\d{5}/.test(res.text) ? 'Number' : res.oldNameOnly ? 'Old name' : 'Name'} has “${res.text}”`] : res.oldNameOnly ? ['Has an old name'] : []),
    ...f.states, ...f.statuses, ...(f.year ? [yearLabel(f.year)] : []), ...(f.capital ? [capitalLabel(f.capital)] : []),
  ]
}

function searchReply(q: string, filters: Filters, source: Source): Reply {
  const res = runSearch({ q, filters })
  const read = readAs(res)
  const top = res.results.slice(0, 3).map((r) => r.company)
  if (res.status === 'ok') {
    const n = res.results.length
    const first = res.results[0]!
    let text = n === 1 ? 'One company fits.' : `${plural(n, 'company', 'companies')} fit. ${n > 3 ? 'Here are the first three.' : ''}`.trim()
    if (res.note?.kind === 'corrected') text = `I read “${res.note.typed}” as ${res.note.shown}. ${text}`
    if (res.note?.kind === 'missing-words') text = `No name has ${listWords(res.note.missing.map((w) => `“${w}”`))} with the rest, so this is for ${listWords(res.note.kept.map((w) => `“${w}”`))} only. ${text}`
    if (res.note?.kind === 'number-possible') text = 'No company has exactly that number. The closest is below, so check each character.'
    if (first.kind.startsWith('old') && n <= 3) text += ` ${first.company.name} was earlier ${first.company.oldName}.`
    return {
      source, text, read, companies: top,
      action: n === 1 ? { kind: 'open', label: 'View details', number: first.company.number } : { kind: 'apply', label: `Show all ${n} in search`, q, filters },
      next: n > 1 && res.text && !res.filters.statuses.length ? [`active ${res.text}`] : [],
    }
  }
  if (res.status === 'filtered-out') {
    return {
      source, read,
      text: `${plural(res.beforeFilters, 'company matches', 'companies match')} the name, but none fit every condition. Try removing one.`,
      action: { kind: 'apply', label: `Show ${res.beforeFilters} without filters`, q: res.text, filters: none },
      next: res.filters.states.length && res.filters.statuses.length ? [`${res.text} in ${res.filters.states[0]}`] : [],
    }
  }
  if (res.status === 'too-long') return { source, text: 'That is too long for me. Give me a name, a company number, or a short description.', next: ['active foods companies in Gujarat'] }
  if (res.status === 'none') {
    const near = nearestNames(res.text)
    return {
      source, read,
      text: near.length ? `I found no company like that. The closest names in the list start with ${listWords(near.map((n) => n.name.split(' ')[0]!))}.` : 'I found no company like that in this list. Check the first word of the name, try its old name, or use the last 6 digits of its number.',
      next: near.slice(0, 2).map((n) => n.name),
    }
  }
  return { source, text: 'Tell me part of a name, a company number, or a description such as a state and a status.', next: ['active logistics companies in Rajasthan', 'companies incorporated before 1986'] }
}

function compareReply(ids: string[], source: Source): Reply {
  const list = ids.map(getCompany).filter((c): c is Company => !!c)
  return { source, text: compareText(list), companies: list, action: { kind: 'compare', label: 'Open side by side', ids: list.map((c) => c.number) }, next: [] }
}

const helpReply = (source: Source): Reply => ({
  source,
  text: 'I can find companies from a description, look up old names, summarise a company, and explain how the companies you picked for comparison differ. I only use this list, and I give no advice.',
  action: { kind: 'guide', label: 'Open the quick guide' },
  next: ['healthcare companies in Telangana', 'formerly Udayan Software'],
})

/** Best match for a name the person typed, preferring a current name over an old one. */
const bestOf = (q: string): Company | undefined => {
  const r = runSearch({ q, filters: none })
  return r.status === 'ok' && r.note?.kind !== 'missing-words' && r.note?.kind !== 'number-possible' ? (r.results.find((x) => !x.kind.startsWith('old')) ?? r.results[0])?.company : undefined
}

/** Rules that run on the device. Works offline and without any key. */
export function answerLocally(message: string, ctx: Context): Reply {
  const text = message.trim()
  const low = text.toLowerCase()
  const source: Source = 'device'

  if (/^(clear|reset|remove)\b.*\b(filters?|search|all)\b/.test(low)) return { source, text: 'This clears your search and its filters.', action: { kind: 'clear', label: 'Clear search' }, next: [] }
  if (/^(help|hi|hello|hey|namaste)\b|what can you do|how (do|can) i|how does (this|it) work/.test(low)) return helpReply(source)

  if (/\b(compare|difference|differences|differ|different|versus|vs)\b/.test(low)) {
    const body = text.replace(/\b(please|compare|what(?:'s| is| are)?|the|differences?|differ|different|between|how|do|does)\b/gi, ' ').replace(/[?]/g, ' ')
    const sides = body.split(/\b(?:and|with|versus|vs\.?|to)\b|,/i).map((s) => s.trim()).filter((s) => s.length > 2 && !/^(these|those|them|this|selected|both|two|three|companies|company|\s)+$/i.test(s))
    if (sides.length >= 2) {
      const found = [...new Set(sides.slice(0, 3).map(bestOf).filter((c): c is Company => !!c).map((c) => c.number))]
      if (found.length >= 2) return { ...compareReply(found, source), text: `${compareReply(found, source).text} I used the best match for each name, so check the company numbers.` }
    }
    if (ctx.compare.length >= 2) return compareReply(ctx.compare, source)
    return { source, text: ctx.compare.length === 1 ? 'You have picked one company. Choose Compare on one more, then ask again.' : 'Choose Compare on two or three companies first, then ask again. You can also name two companies here.', next: ['compare Girnar Foods and Girnar Trading'] }
  }

  const about = /^(?:please\s+)?(?:tell me about|summari[sz]e|summary of|describe|explain|details? (?:of|for|about)|what (?:is|do you know about)|who (?:is|are))\s+(.*?)[?.!]*$/i.exec(text)
  if (about) {
    const what = about[1]!
    const c = /^(this|it|that|the (?:open|selected))\b/i.test(what) || !what ? getCompany(ctx.company ?? ctx.compare[0]) : bestOf(what)
    if (c) return { source, text: describe(c), companies: [c], action: { kind: 'open', label: 'View details', number: c.number }, next: [] }
    if (/^(this|it|that)\b/i.test(what)) return { source, text: 'Open a company first, then ask me about it. Or give me its name.', next: [] }
  }

  // "Find the company previously known as X" and everything else is a search
  return searchReply(text.replace(/[?!]+$/, '').replace(/^(can you|could you|please|i want to|i need to|help me)\s+/i, ''), none, source)
}

/** Uses the model's reading of the question, then answers from the local list. */
export function answerFromCriteria(c: Criteria, ctx: Context, original: string): Reply {
  const source: Source = 'gemini'
  if (c.intent === 'help') return helpReply(source)
  if (c.intent === 'unrelated') return { source, text: 'I can only help with companies in this list. Ask me to find, describe or compare some.', next: ['active textiles companies in Kerala'] }
  if (c.intent === 'compare') return { ...answerLocally(/compare/i.test(original) ? original : `compare ${original}`, ctx), source }
  if (c.intent === 'summary') {
    const co = c.text ? bestOf(c.text) : getCompany(ctx.company ?? ctx.compare[0])
    if (co) return { source, text: describe(co), companies: [co], action: { kind: 'open', label: 'View details', number: co.number }, next: [] }
  }
  if (!c.text && !hasFilters(c.filters)) return { ...answerLocally(original, ctx) }
  return searchReply(`${c.oldNameOnly ? 'old name ' : ''}${c.text}`.trim(), c.filters, source)
}

let configured: boolean | undefined
/** Asks the server once whether a key is set. Static hosting answers with a page, which counts as no. */
export async function aiAvailable(): Promise<boolean> {
  if (!navigator.onLine) return false
  if (configured !== undefined) return configured
  try {
    const r = await fetch(new URL('/api/discover', location.origin), { signal: AbortSignal.timeout(4000) })
    configured = r.ok && (r.headers.get('content-type') ?? '').includes('json') && (await r.json()).configured === true
  } catch {
    return false
  }
  return configured
}

export async function ask(message: string, ctx: Context): Promise<Reply> {
  if (await aiAvailable()) {
    try {
      const r = await fetch(new URL('/api/discover', location.origin), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: message.slice(0, 300) }), signal: AbortSignal.timeout(9000) })
      const criteria = r.ok ? validateCriteria((await r.json()).criteria) : null
      if (criteria) return answerFromCriteria(criteria, ctx, message)
    } catch {
      /* fall through to the rules on the device */
    }
  }
  return answerLocally(message, ctx)
}
export const resetAiCheck = () => (configured = undefined)
