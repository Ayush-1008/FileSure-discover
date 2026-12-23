// Converts data/companies.csv into src/data/companies.json. Fails the build if a row looks wrong.
import { readFileSync, writeFileSync } from 'node:fs'
import Papa from 'papaparse'

const { data, errors } = Papa.parse(readFileSync('data/companies.csv', 'utf8').replace(/^\uFEFF/, ''), {
  header: true,
  skipEmptyLines: true,
})
if (errors.length) throw new Error(`CSV parse errors: ${JSON.stringify(errors.slice(0, 3))}`)

const COLUMNS = ['company_number', 'name', 'old_name', 'state', 'incorporated', 'status', 'paid_up_capital_inr']
for (const c of COLUMNS) if (!(c in data[0])) throw new Error(`Missing column ${c}`)

const seen = new Set()
const rows = data.map((r, i) => {
  if (!r.company_number || !r.name) throw new Error(`Row ${i + 2}: missing number or name`)
  if (seen.has(r.company_number)) throw new Error(`Row ${i + 2}: duplicate number ${r.company_number}`)
  seen.add(r.company_number)
  const capital = r.paid_up_capital_inr === '' ? null : Number(r.paid_up_capital_inr)
  if (capital !== null && !Number.isFinite(capital)) throw new Error(`Row ${i + 2}: bad capital`)
  return {
    number: r.company_number,
    name: r.name,
    oldName: r.old_name || null,
    state: r.state || null,
    incorporated: r.incorporated || null,
    status: r.status || null,
    capital,
  }
})
writeFileSync('src/data/companies.json', JSON.stringify(rows))
console.log(`build-data: ${rows.length} companies -> src/data/companies.json`)
