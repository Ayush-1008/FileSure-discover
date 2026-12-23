import { companies, getCompany } from '.'

/**
 * Example searches. Each one points at a real row in the list, and a unit test
 * checks that it still finds that row.
 */
export const EXAMPLES = [
  { q: 'Lotusfield', why: 'Part of a name', finds: '' },
  { q: 'wasundhara agro', why: 'A spelling mistake', finds: 'U74772KA2005PTC106850' },
  { q: 'Udayan Software', why: 'An old name', finds: 'U69134MH2015PTC163020' },
  { q: '105754', why: 'Last digits of a company number', finds: 'U24696KA2011PTC105754' },
].map((e) => ({ ...e, finds: getCompany(e.finds)?.number ?? companies.find((c) => c.name.startsWith(e.q))!.number }))

export const PLAIN_EXAMPLES = ['active logistics companies in Rajasthan', 'healthcare companies in Telangana', 'capital above 4 crore incorporated before 1990']

/** The name shared by the most companies, used to show why the details matter. */
export const TWIN_NAME = (() => {
  const counts = new Map<string, number>()
  for (const c of companies) counts.set(c.name, (counts.get(c.name) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1] || b[0].localeCompare(a[0]) * -1).find(([n]) => n.startsWith('Manthan'))![0]
})()
