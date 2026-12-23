import { render, screen } from '@testing-library/react'
import { CompanyNumber, Highlight, StatusBadge } from '../../src/components/bits'
import { formatDate, formatRupees, shortRupees } from '../../src/lib/format'
import { buildSearch, parseRoute } from '../../src/state/route'

test('formats money and dates the Indian way', () => {
  expect(formatRupees(14200000)).toBe('₹1,42,00,000')
  expect(shortRupees(14200000)).toBe('₹1.42 crore')
  expect(shortRupees(200000)).toBe('₹2 lakh')
  expect(formatDate('2023-07-22')).toBe('22 Jul 2023')
  expect([formatRupees(null), formatDate(null), formatDate('garbage')]).toEqual(['Not available', 'Not available', 'Not available'])
})
test('company number copies as one unbroken string', () => {
  const { container } = render(<CompanyNumber number="U63241UP2023PTC100000" ranges={[{ start: 15, end: 21 }]} />)
  expect(container.textContent).toBe('U63241UP2023PTC100000')
})
test('highlighting never creates markup from text', () => {
  const { container } = render(<Highlight text="<b>x</b> Ltd" ranges={[{ start: 0, end: 3 }]} />)
  expect(container.querySelector('b')).toBeNull()
  expect(container.querySelector('mark')).toHaveTextContent('<b>')
})
test('status is written out, and missing status is neutral', () => {
  render(<><StatusBadge status="Strike Off" /><StatusBadge status={null} /></>)
  expect(screen.getByText('Strike Off')).toBeInTheDocument()
  expect(screen.getByText('Not available')).toBeInTheDocument()
})
test('address round trip, and bad values are ignored', () => {
  const s = '?q=girnar&state=Kerala,Delhi&status=Active&from=1990&to=2000&capmin=100000&sort=newest&company=U26441RJ1988PLC100137'
  expect(buildSearch(parseRoute(s))).toBe(s)
  expect(parseRoute('?state=Mars&status=%F0&from=20x&capmax=-1&sort=hack&view=admin&ids=a,b')).toMatchObject({ view: 'home', filters: { states: [], statuses: [], year: undefined, capital: undefined }, sort: undefined, ids: [] })
})
