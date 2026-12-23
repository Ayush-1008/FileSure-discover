/** Words that carry legal form only. They describe the company type, not its identity. */
export const LEGAL = new Set(['private', 'limited'])
/** Words too common to require a match, but still worth a small ranking nudge. */
export const SOFT = new Set(['private', 'limited', 'india', 'and'])

/** Abbreviations and near-synonyms people type for words that appear in the registered names. */
const CANONICAL: Record<string, string> = {
  pvt: 'private', pvte: 'private', prv: 'private', pte: 'private',
  ltd: 'limited', lmt: 'limited', lmtd: 'limited', limted: 'limited', ltda: 'limited',
  ind: 'india', bharat: 'india',
  infrastructure: 'infra', infrastructures: 'infra',
  agri: 'agro', agriculture: 'agro', agricultural: 'agro',
  elec: 'electricals', elect: 'electricals',
  chem: 'chemicals', chems: 'chemicals',
  pkg: 'packaging', packing: 'packaging', package: 'packaging', packages: 'packaging',
  trade: 'trading', traders: 'trading', trader: 'trading', trdg: 'trading',
  logistic: 'logistics', textile: 'textiles', steel: 'steels', food: 'foods',
  sw: 'software', softwares: 'software', hlth: 'healthcare',
}

export const canonical = (word: string) => CANONICAL[word] ?? word

/** Lowercase, drop accents and invisible characters, turn punctuation into spaces. */
export function clean(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f\u200b-\u200f\u2060\ufeff]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

export function tokenize(text: string): string[] {
  const words = clean(text).split(' ').filter(Boolean)
  return words.flatMap((w, i) => {
    // "(P) Ltd" and "P Ltd" both mean Private Limited
    if (w === 'p' && /^(ltd|limited|lmt|lmtd)$/.test(words[i + 1] ?? '')) return ['private']
    if (w === 'pvtltd' || w === 'privatelimited') return ['private', 'limited']
    return [canonical(w)]
  })
}

export const compactNumber = (text: string) =>
  text.normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g, '')

/**
 * Collapses common differences in how Indian names are written in English:
 * Vasundhara / Wasundhra, Sahyadri / Sahiadri, Jaldhara / Jaldara, Yashodeep / Yasodip.
 */
export function soundKey(word: string): string {
  return word
    .replace(/ph/g, 'f')
    .replace(/ck|q/g, 'k')
    .replace(/c(?!h)/g, 'k')
    .replace(/w/g, 'v')
    .replace(/z/g, 's')
    .replace(/ee|ea/g, 'i')
    .replace(/oo|ou/g, 'u')
    .replace(/([bcdgjkpst])h/g, '$1')
    .replace(/y/g, 'i')
    .replace(/(.)\1+/g, '$1')
    .replace(/(?<=.)[ae]$/, '')
}
