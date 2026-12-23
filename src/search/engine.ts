import type { Company } from '../data/types'
import { alignedChars, editDistance } from './distance'
import { canonical, clean, compactNumber, LEGAL, SOFT, soundKey, tokenize } from './normalize'

export type MatchKind =
  | 'number-exact' | 'number-partial' | 'number-possible'
  | 'name-exact' | 'old-exact'
  | 'name' | 'old'
  | 'name-spelling' | 'old-spelling'
  | 'abbreviation' | 'partial' | 'browse'

export interface Range { start: number; end: number }

export interface SearchResult {
  company: Company
  kind: MatchKind
  /** Plain-language reason this company is in the list */
  reason: string
  score: number
  nameRanges: Range[]
  oldRanges: Range[]
  numberRanges: Range[]
  /** For possible number matches: the characters that differ from what was typed */
  numberDiff: Range[]
}

export type Note =
  | { kind: 'corrected'; typed: string; shown: string }
  | { kind: 'missing-words'; missing: string[]; kept: string[] }
  | { kind: 'number-possible'; typed: string }

export interface EngineOutcome {
  status: 'ok' | 'none' | 'generic'
  results: SearchResult[]
  note?: Note
}

type WordMatch = { sim: number; how: 'exact' | 'prefix' | 'part' | 'sound' | 'spell' }

interface FieldToken { word: string; start: number; end: number }
interface Field { tokens: FieldToken[]; full: string; core: string; initials: string }
interface Doc { company: Company; name: Field; old: Field | null; order: number }

function indexField(text: string): Field {
  const tokens: FieldToken[] = []
  for (const m of text.matchAll(/[\p{L}\p{N}]+/gu)) {
    const [word] = tokenize(m[0])
    if (word) tokens.push({ word, start: m.index, end: m.index + m[0].length })
  }
  const words = tokens.map((t) => t.word)
  return {
    tokens,
    full: words.join(' '),
    core: words.filter((w) => !LEGAL.has(w)).join(' '),
    initials: words.map((w) => w[0]).join(''),
  }
}

/** Typing errors tolerated for a word of this length. Short words get none. */
function allowedEdits(length: number): number {
  if (length <= 3) return 0
  if (length <= 5) return 1
  if (length <= 8) return 2
  return 3
}

function compareWords(typed: string, word: string): WordMatch | null {
  if (typed === word) return { sim: 1, how: 'exact' }
  if (word.startsWith(typed)) return { sim: 0.86 + 0.12 * (typed.length / word.length), how: 'prefix' }
  if (typed.length >= 4 && word.includes(typed)) return { sim: 0.75 + 0.1 * (typed.length / word.length), how: 'part' }
  // "ago" for "agro": the one short word in these names where a dropped letter is worth catching
  if (typed.length === 3 && word.length === 4 && typed[0] === word[0] && editDistance(typed, word, 1) === 1) return { sim: 0.7, how: 'spell' }
  if (typed.length < 4) return null

  const a = soundKey(typed)
  const b = soundKey(word)
  if (a === b && a.length >= 4) return { sim: 0.9, how: 'sound' }

  let best: WordMatch | null = null
  const consider = (sim: number) => {
    if (sim >= 0.6 && (!best || sim > best.sim)) best = { sim, how: 'spell' }
  }
  const limit = allowedEdits(typed.length)
  const longest = Math.max(typed.length, word.length)
  let d = editDistance(typed, word, limit)
  // A different first letter is a rarer kind of mistake, so allow less besides it.
  const firstLetterOff = typed[0] !== word[0] && !(typed[0] === word[1] || typed[1] === word[0])
  if (firstLetterOff) d += 0.5
  if (d <= limit) consider(0.96 - d / longest)
  if (a.length >= 5) {
    const sd = editDistance(a, b, 1)
    if (sd <= 1) consider(0.84 - sd / Math.max(a.length, b.length))
  }
  // Still typing: compare against the start of the word ("vasundra" -> "vasundh|ra")
  if (typed.length >= 5 && typed.length < word.length) {
    const pl = Math.max(1, limit - 1)
    for (let l = typed.length - 1; l <= typed.length + 1; l++) {
      const pd = editDistance(typed, word.slice(0, l), pl)
      if (pd <= pl && typed[0] === word[0]) consider(0.82 - pd / typed.length)
    }
  }
  return best
}

const lookalike = (n: string) => n.replace(/O/g, '0').replace(/[IL]/g, '1').replace(/S/g, '5').replace(/B/g, '8')
const isClean = (m: WordMatch) => m.how === 'exact' || m.how === 'prefix' || m.how === 'part'
const byScore = (a: SearchResult, b: SearchResult) =>
  b.score - a.score ||
  a.company.name.localeCompare(b.company.name) ||
  a.company.number.localeCompare(b.company.number)

export interface EngineOptions { field?: 'any' | 'old' }

export function createEngine(companies: Company[]) {
  const docs: Doc[] = companies.map((company, order) => ({
    company,
    order,
    name: indexField(company.name),
    old: company.oldName ? indexField(company.oldName) : null,
  }))

  // Word statistics from the data itself: rarer words say more about which company is meant.
  const docCount = new Map<string, number>()
  const leadWords = new Set<string>()
  const displayWord = new Map<string, string>()
  for (const d of docs)
    for (const f of [d.name, d.old]) {
      if (!f) continue
      if (f.tokens[0]) leadWords.add(f.tokens[0].word)
      const source = f === d.name ? d.company.name : d.company.oldName!
      for (const t of f.tokens) {
        docCount.set(t.word, (docCount.get(t.word) ?? 0) + 1)
        const shown = source.slice(t.start, t.end)
        if (!displayWord.has(t.word) || clean(shown) === t.word) displayWord.set(t.word, shown)
      }
    }
  const vocabulary = [...docCount.keys()]
  const total = docs.length
  const weight = (w: string) => Math.max(0.15, Math.log(total / (docCount.get(w) ?? 20)))

  const cache = new Map<string, Map<string, WordMatch>>()
  /** Vocabulary words this typed word could mean, keeping only those close to the best candidate. */
  function candidates(typed: string): Map<string, WordMatch> {
    const hit = cache.get(typed)
    if (hit) return hit
    const all: [string, WordMatch][] = []
    for (const v of vocabulary) {
      const m = compareWords(typed, v)
      if (m) all.push([v, m])
    }
    const best = Math.max(0, ...all.map(([, m]) => m.sim))
    const bestClean = all.some(([, m]) => isClean(m))
    const kept = new Map(all.filter(([, m]) => (bestClean ? isClean(m) : m.sim >= best - 0.08)))
    if (cache.size > 500) cache.clear()
    cache.set(typed, kept)
    return kept
  }
  const bestSim = (typed: string) => Math.max(0, ...[...candidates(typed).values()].map((m) => m.sim))

  /** Cuts a run-together word into known words, e.g. "bluepeaktradingpvtltd". */
  function trySplit(word: string, depth = 0): string[] | null {
    if (word.length < 6 || word.length > 60 || depth > 4) return null
    let best: { parts: string[]; sim: number } | null = null
    for (let i = 3; i <= word.length - 3; i++) {
      const left = canonical(word.slice(0, i))
      const whole = [...candidates(left).values()].some((m) => m.how !== 'prefix' && m.how !== 'part')
      const leftSim = bestSim(left)
      if (!whole || leftSim < 0.84) continue
      const right = canonical(word.slice(i))
      const rightSim = bestSim(right)
      const parts = rightSim >= 0.84 ? [left, right] : trySplit(word.slice(i), depth + 1)?.reduce((acc, w) => [...acc, w], [left])
      const sim = leftSim + Math.max(rightSim, 0.8)
      if (parts && (!best || sim > best.sim)) best = { parts, sim }
    }
    return best?.parts ?? null
  }

  /** "blue peak" -> "bluepeak", "bluepeaktrading" -> "bluepeak trading" */
  function repairSpacing(words: string[]): string[] {
    const out: string[] = []
    for (let i = 0; i < words.length; i++) {
      const w = words[i]!
      const next = words[i + 1]
      if (next && !LEGAL.has(w) && !LEGAL.has(next)) {
        const joined = w + next
        const j = bestSim(joined)
        const apart = Math.min(bestSim(w), bestSim(next))
        if (joined.length >= 5 && j >= 0.76 && j > apart) {
          out.push(joined)
          i++
          continue
        }
      }
      if (bestSim(w) < 0.75) {
        const parts = trySplit(w)
        if (parts) {
          out.push(...parts)
          continue
        }
      }
      out.push(w)
    }
    return out
  }

  // ---------------------------------------------------------------- company numbers

  const blank = { nameRanges: [], oldRanges: [], numberRanges: [], numberDiff: [] }

  function searchNumber(typed: string): SearchResult[] {
    const exact = docs.find((d) => d.company.number === typed)
    if (exact)
      return [{ company: exact.company, kind: 'number-exact', reason: 'Exact company number', score: 1000, ...blank, numberRanges: [{ start: 0, end: typed.length }] }]

    const partial: SearchResult[] = []
    if (typed.length >= 2)
      for (const { company } of docs) {
        const at = company.number.indexOf(typed)
        if (at < 0 || (typed.length < 3 && at > 0)) continue
        const end = at + typed.length === company.number.length
        partial.push({
          company,
          kind: 'number-partial',
          reason: at === 0 ? 'Company number starts with this' : end ? 'Company number ends with this' : 'Company number contains this',
          score: 800 + (at === 0 ? 40 : end ? 50 : 0) + typed.length,
          ...blank,
          numberRanges: [{ start: at, end: at + typed.length }],
        })
      }
    if (partial.length) return partial.sort(byScore)

    // Letters and digits that look alike: O for 0, I or L for 1, S for 5, B for 8.
    const plain = lookalike(typed)
    if (typed.length >= 6) {
      const twins = docs.filter((d) => lookalike(d.company.number).endsWith(plain) || (typed.length > 8 && lookalike(d.company.number).startsWith(plain)))
      if (twins.length && twins.length <= 5)
        return twins.map(({ company }) => {
          const at = lookalike(company.number).indexOf(plain)
          const numberDiff = [...typed].flatMap((ch, i) => (ch === company.number[at + i] ? [] : [{ start: at + i, end: at + i + 1 }]))
          return { company, kind: 'number-possible', reason: 'Possible match: a letter and a digit look swapped', score: 340, ...blank, numberDiff }
        })
    }

    // Close but not equal. These are always labelled as possible matches.
    if (typed.length < 5 || typed.length > 26) return []
    const close: { r: SearchResult; d: number }[] = []
    for (const { company } of docs) {
      const n = company.number
      let bestD = Infinity
      let at = 0
      let target = n
      const consider = (piece: string, offset: number, limit: number) => {
        const d = editDistance(typed, piece, limit)
        if (d <= limit && d < bestD) {
          bestD = d
          at = offset
          target = piece
        }
      }
      if (typed.length >= 17) consider(n, 0, 3)
      else if (/^\d{5,7}$/.test(typed)) consider(n.slice(-6), n.length - 6, 1)
      else if (typed.length <= 7) consider(n.slice(0, 6), 0, 1)
      else {
        const limit = typed.length >= 12 ? 2 : 1
        for (const l of [typed.length, typed.length - 1, typed.length + 1])
          for (let i = 0; i + l <= n.length; i++) consider(n.slice(i, i + l), i, limit)
      }
      if (bestD === Infinity) continue
      const same = alignedChars(typed, target)
      const numberDiff: Range[] = []
      same.forEach((ok, i) => {
        if (!ok) numberDiff.push({ start: at + i, end: at + i + 1 })
      })
      close.push({
        d: bestD,
        r: { company, kind: 'number-possible', reason: 'Possible match: similar number, not the same', score: 300 - bestD * 20, ...blank, numberDiff },
      })
    }
    const min = Math.min(...close.map((c) => c.d))
    return close.filter((c) => c.d === min).map((c) => c.r).sort(byScore).slice(0, 12)
  }

  // ---------------------------------------------------------------- names

  function matchField(field: Field, typed: string[], maps: Map<string, WordMatch>[]) {
    const used = new Set<number>()
    const ranges: Range[] = []
    const matched: (WordMatch | null)[] = []
    let got = 0
    let nameGot = 0
    let ordered = true
    let last = -1
    typed.forEach((_, qi) => {
      let bestI = -1
      let best: WordMatch | null = null
      field.tokens.forEach((t, i) => {
        const m = maps[qi]!.get(t.word)
        if (m && !used.has(i) && (!best || m.sim > best.sim)) {
          best = m
          bestI = i
        }
      })
      matched.push(best)
      if (!best) return
      used.add(bestI)
      if (bestI < last) ordered = false
      last = bestI
      const t = field.tokens[bestI]!
      const m = best as WordMatch
      const at = m.how === 'prefix' || m.how === 'part' ? t.word.indexOf(typed[qi]!) : 0
      const literal = isClean(m) && t.end - t.start === t.word.length
      ranges.push(literal ? { start: t.start + at, end: t.start + at + Math.min(typed[qi]!.length, t.word.length) } : { start: t.start, end: t.end })
      got += m.sim
      nameGot += weight(t.word) * m.sim
    })
    const nameTotal = field.tokens.reduce((s, t) => s + (LEGAL.has(t.word) ? 0.1 : weight(t.word)), 0)
    return {
      matched, ordered,
      ranges: ranges.sort((a, b) => a.start - b.start),
      quality: got / typed.length,
      // In tenths, so near-equal names tie and fall back to A-Z
      coverage: Math.round(Math.min(1, nameGot / nameTotal) * 10) / 10,
      usesLead: used.has(0),
    }
  }

  function searchNames(query: string, opts: EngineOptions): EngineOutcome {
    const words = repairSpacing(tokenize(query)).slice(0, 14)
    const content = words.filter((w) => {
      if (SOFT.has(w)) return false
      // "privat" and "limted" are misspelled legal words, not names to look for
      const c = [...candidates(w)].sort((a, b) => b[1].sim - a[1].sim)[0]
      return !(c && LEGAL.has(c[0]) && w.length >= 5 && !isClean(c[1]))
    })
    const soft = words.filter((w) => SOFT.has(w) && w !== 'and')
    if (!content.length) {
      if (soft.includes('india') && !soft.some((w) => LEGAL.has(w))) content.push('india')
      else return { status: words.length ? 'generic' : 'none', results: [] }
    }
    if (content.length === 1 && words.length === 1 && content[0]!.length >= 3 && [...LEGAL].some((l) => l.startsWith(content[0]!)))
      return { status: 'generic', results: [] }

    const maps = content.map(candidates)
    const typedCore = words.filter((w) => !LEGAL.has(w)).join(' ')
    const typedFull = words.join(' ')
    const saysPrivate = soft.includes('private')
    const saysLimitedOnly = soft.includes('limited') && !saysPrivate
    const full: SearchResult[] = []
    const looser: { r: SearchResult; missing: number[] }[] = []
    const corrections = new Map<number, Map<string, number>>()

    for (const d of docs) {
      let best: SearchResult | null = null
      let bestMissing: number[] = []
      const fields: [Field | null, 'name' | 'old'][] = opts.field === 'old' ? [[d.old, 'old']] : [[d.name, 'name'], [d.old, 'old']]
      const ranges: Record<'name' | 'old', Range[]> = { name: [], old: [] }
      for (const [field, which] of fields) {
        if (!field) continue
        const m = matchField(field, content, maps)
        const missing = m.matched.flatMap((x, i) => (x ? [] : [i]))
        if (missing.length === content.length) continue
        const isName = which === 'name'
        let r: Pick<SearchResult, 'kind' | 'reason' | 'score'>
        if (missing.length) {
          // Allow a wrong or extra word only if the distinctive first word of the name was found.
          const found = content.length - missing.length
          if (!m.usesLead || m.matched.some((x) => x?.how === 'part') || found < content.length / 3 || (found === 1 && m.matched.some((x) => x && x.sim < 0.7))) continue
          r = { kind: 'partial', reason: isName ? 'Part of your search matches the name' : 'Part of your search matches the old name', score: 100 + 60 * (found / content.length) * m.quality + 20 * m.coverage + (isName ? 5 : 0) }
        } else {
          const allClean = m.matched.every((x) => isClean(x!))
          const nudge =
            (m.ordered ? 4 : 0) +
            (soft.includes('india') === field.tokens.some((t) => t.word === 'india') ? 6 : 0) +
            (saysPrivate && field.full.includes('private') ? 3 : 0) +
            (saysLimitedOnly && !field.full.includes('private') ? 3 : 0)
          if (field.full === typedFull) r = { kind: isName ? 'name-exact' : 'old-exact', reason: isName ? 'Exact registered name' : 'Exact old name', score: isName ? 950 : 935 }
          else if (field.core === typedCore) r = { kind: isName ? 'name-exact' : 'old-exact', reason: isName ? 'Registered name match' : 'Old name match', score: (isName ? 920 : 870) + nudge }
          else if (allClean) {
            const whole = m.matched.every((x) => x!.how === 'exact')
            r = {
              kind: isName ? 'name' : 'old',
              reason: isName ? (whole ? 'Registered name match' : 'Partial name match') : whole ? 'Old name match' : 'Partial old name match',
              score: (isName ? 700 : 600) + 50 * m.coverage + 30 * m.quality + nudge,
            }
          } else {
            const sound = m.matched.every((x) => isClean(x!) || x!.how === 'sound')
            r = {
              kind: isName ? 'name-spelling' : 'old-spelling',
              reason: `Possible spelling match${isName ? '' : ' on old name'}${sound ? ' (sounds alike)' : ''}`,
              score: (isName ? 400 : 370) + 90 * m.quality + 20 * m.coverage + nudge,
            }
            m.matched.forEach((x, i) => {
              if (isClean(x!)) return
              const word = field.tokens.map((t) => t.word).filter((w) => maps[i]!.has(w)).sort((a, b) => maps[i]!.get(b)!.sim - maps[i]!.get(a)!.sim)[0]!
              const seen = corrections.get(i) ?? new Map<string, number>()
              seen.set(word, Math.max(seen.get(word) ?? 0, x!.sim))
              corrections.set(i, seen)
            })
          }
        }
        ranges[which] = m.ranges
        if (!best || missing.length < bestMissing.length || (missing.length === bestMissing.length && r.score > best.score)) {
          best = { company: d.company, ...r, ...blank }
          bestMissing = missing
        }
      }
      if (!best) continue
      const india = soft.includes('india') && d.name.tokens.find((t) => t.word === 'india')
      if (india && !ranges.name.some((r) => r.start === india.start)) ranges.name = [...ranges.name, { start: india.start, end: india.end }].sort((a, b) => a.start - b.start)
      best.nameRanges = ranges.name
      best.oldRanges = ranges.old
      if (bestMissing.length) looser.push({ r: best, missing: bestMissing })
      else full.push(best)
    }

    if (full.length) {
      let note: Note | undefined
      if (corrections.size && full.every((r) => r.kind.endsWith('spelling'))) {
        const shown = words
          .map((w) => {
            const i = content.indexOf(w)
            const c = i >= 0 ? corrections.get(i) : undefined
            const best = c && [...c].sort((a, b) => b[1] - a[1])[0]![0]
            return displayWord.get(best ?? w) ?? w
          })
          .join(' ')
        note = { kind: 'corrected', typed: query.trim(), shown }
      }
      return { status: 'ok', results: full.sort(byScore), note }
    }

    // Abbreviation: "BTPL" -> Bluepeak Trading Private Limited
    const letters = clean(query).replace(/ /g, '')
    if (/^[a-z]{3,6}$/.test(letters)) {
      const hits: SearchResult[] = docs.flatMap((d) => {
        const old = !!d.old && d.old.initials === letters
        const cur = opts.field !== 'old' && d.name.initials === letters
        return cur || old
          ? [{ company: d.company, kind: 'abbreviation' as const, reason: cur ? 'Initials match the name' : 'Initials match the old name', score: cur ? 220 : 210, ...blank }]
          : []
      })
      if (hits.length) return { status: 'ok', results: hits.sort(byScore) }
    }

    if (looser.length) {
      const fewest = Math.min(...looser.map((l) => l.missing.length))
      const kept = looser.filter((l) => l.missing.length === fewest)
      const missing = new Set(kept.flatMap((l) => l.missing))
      return {
        status: 'ok',
        results: kept.map((l) => l.r).sort(byScore),
        note: { kind: 'missing-words', missing: content.filter((_, i) => missing.has(i)), kept: content.filter((_, i) => !missing.has(i)) },
      }
    }
    return { status: 'none', results: [] }
  }

  // ---------------------------------------------------------------- entry point

  function search(query: string, opts: EngineOptions = {}): EngineOutcome {
    const stripped = query.replace(/^\s*(?:cin|(?:company|reg(?:istration)?)?\s*(?:number|no|id))\b[\s.:#-]*/i, '')
    const compact = compactNumber(stripped)
    const looksLikeNumber =
      /\d/.test(compact) && (!/[A-Z]{4,}/.test(compact) || /^[LU]\d{4}/.test(compact)) && ((compact.match(/\d/g)?.length ?? 0) >= 3 || /^[LU]\d/.test(compact))
    if (looksLikeNumber && opts.field !== 'old') {
      const results = searchNumber(compact)
      if (results.length)
        return { status: 'ok', results, note: results[0]!.kind === 'number-possible' ? { kind: 'number-possible', typed: compact } : undefined }
      return { status: 'none', results: [] }
    }

    // A name and a number typed together: the number identifies, the name narrows.
    const parts = stripped.split(/\s+/)
    const numeric = parts.filter((p) => (p.match(/\d/g)?.length ?? 0) >= 5)
    if (numeric.length === 1 && parts.length > 1 && opts.field !== 'old') {
      const rest = parts.filter((p) => p !== numeric[0]).join(' ')
      const byNumber = searchNumber(compactNumber(numeric[0]!))
      const byNameHits = searchNames(rest, opts)
      const names = new Map(byNameHits.results.map((r) => [r.company.number, r]))
      const both = byNumber.filter((r) => names.has(r.company.number))
      if (both.length)
        return { status: 'ok', results: both.map((r) => ({ ...r, nameRanges: names.get(r.company.number)!.nameRanges, oldRanges: names.get(r.company.number)!.oldRanges })), note: both[0]!.kind === 'number-possible' ? { kind: 'number-possible', typed: compactNumber(numeric[0]!) } : undefined }
      if (byNumber.length) return { status: 'ok', results: byNumber, note: { kind: 'missing-words', missing: rest.split(' '), kept: [numeric[0]!] } }
      if (byNameHits.results.length) return { ...byNameHits, note: { kind: 'missing-words', missing: numeric, kept: rest.split(' ') } }
    }
    return searchNames(query, opts)
  }

  return { search, vocabulary, bestSim, hasWord: (w: string) => candidates(w).size > 0 && [...candidates(w).values()].some(isClean) }
}

export type Engine = ReturnType<typeof createEngine>
