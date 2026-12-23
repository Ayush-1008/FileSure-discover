import { parse, removeDetected, runSearch } from '../../src/search'

const read = (q: string) => {
  const p = parse(q)
  return { text: p.text, ...Object.fromEntries(p.detected.map((d) => [d.type, d.value])) }
}

test.each([
  ['Active logistics companies in Rajasthan', { text: 'logistics', status: ['Active'], state: 'Rajasthan' }],
  ['Companies incorporated before 2000', { text: '', year: { max: 1999 } }],
  ['Healthcare companies in Telangana', { text: 'Healthcare', state: 'Telangana' }],
  ['Companies with paid-up capital above 1 crore', { text: '', capital: { min: 1e7 } }],
  ['Active companies incorporated after 2010', { text: '', status: ['Active'], year: { min: 2011 } }],
  ['foods between 1990 and 2000', { text: 'foods', year: { min: 1990, max: 2000 } }],
  ['steels in the 1990s', { text: 'steels', year: { min: 1990, max: 1999 } }],
  ['girnar since 2015', { text: 'girnar', year: { min: 2015 } }],
  ['agro capital between 10 lakh and 1 crore', { text: 'agro', capital: { min: 1e6, max: 1e7 } }],
  ['capital less than ₹5,00,000', { text: '', capital: { max: 500000 } }],
  ['struck off companies in delhi', { text: '', status: ['Strike Off'], state: 'Delhi' }],
  ['foods under liquidation in tamilnadu', { text: 'foods', status: ['Under Liquidation'], state: 'Tamil Nadu' }],
  ['not active girnar in MH', { text: 'girnar', status: ['Strike Off', 'Under Liquidation', 'Amalgamated'], state: 'Maharashtra' }],
  ['kaveriya in karnatka', { text: 'kaveriya', state: 'Karnataka' }],
  ['chemicals in Mumbai', { text: 'chemicals', state: 'Maharashtra' }],
  ['formerly known as Udayan Software', { text: 'Udayan Software', oldName: true }],
  ['oldest companies in Kerala', { text: '', sort: 'oldest', state: 'Kerala' }],
])('%s', (q, want) => expect(read(q)).toEqual(want))

test.each(['Kaveriya', 'in', 'Indrayani', 'u63241 up 2023 ptc 100000', 'U63241UP2023PTC100000', 'Girnar Infra (India) Limited', 'Bluepeak Trading Private Limited'])('%s is left alone', (q) =>
  expect(parse(q)).toEqual({ text: q, detected: [] }),
)

test('words it cannot read stay in the search', () => expect(parse('profitable logistics companies in Rajasthan').text).toBe('profitable logistics'))

test('removing a filter removes its phrase', () => {
  const q = 'Active logistics companies in Rajasthan'
  const state = parse(q).detected.filter((d) => d.type === 'state')
  expect(removeDetected(q, state)).toBe('Active logistics companies')
  expect(removeDetected('companies in Rajasthan', parse('companies in Rajasthan').detected)).toBe('')
})

test('results respect every detected condition', () => {
  const r = runSearch({ q: 'active companies in Gujarat with capital above 4 crore after 2000', filters: { states: [], statuses: [] } })
  expect(r.results.length).toBeGreaterThan(0)
  for (const { company: c } of r.results) {
    expect(c).toMatchObject({ state: 'Gujarat', status: 'Active' })
    expect(c.capital).toBeGreaterThanOrEqual(4e7)
    expect(Number(c.incorporated!.slice(0, 4))).toBeGreaterThan(2000)
  }
})
