// @vitest-environment node
import { handleDiscover } from '../../server/discover'
import { answerFromCriteria, answerLocally } from '../../src/ai/assistant'
import { ALLOWED_STATES, ALLOWED_STATUSES, validateCriteria } from '../../src/ai/criteria'
import { STATES, STATUSES } from '../../src/data'

const env = { GEMINI_API_KEY: 'test-key' }
let ip = 0
const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://app.example/api/discover', { method: 'POST', headers: { host: 'app.example', 'x-real-ip': String(++ip), ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) })
const gemini = (text: string, status = 200) => (async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), { status })) as unknown as typeof fetch
const ctx = { compare: [] as string[] }

test('allowed values match the data', () => {
  expect(ALLOWED_STATES).toEqual(STATES)
  expect([...ALLOWED_STATUSES].sort()).toEqual([...STATUSES].sort())
})

describe('server', () => {
  test('says whether a key is set, and never returns it', async () => {
    const r = await handleDiscover(new Request('https://app.example/api/discover'), env)
    expect(await r.text()).toBe('{"configured":true}')
    expect((await handleDiscover(post({ message: 'x' }), {})).status).toBe(503)
  })
  test('keeps only allowed values from the model', async () => {
    const r = await handleDiscover(post({ message: 'foods in kerala' }), env, gemini(JSON.stringify({ intent: 'search', text: 'foods <b>', states: ['Kerala', 'Atlantis'], statuses: ['Hacked'], yearFrom: 99999, reply: 'made up' })))
    expect(await r.json()).toEqual({ criteria: { intent: 'search', text: 'foods b', oldNameOnly: false, filters: { states: ['Kerala'], statuses: [], year: undefined, capital: undefined } } })
  })
  test('sends only the message, with the key in a header', async () => {
    let seen: { url: string; init: RequestInit } | undefined
    await handleDiscover(post({ message: 'foods', saved: ['secret'] }), env, (async (url: string, init: RequestInit) => ((seen = { url, init }), new Response('{}'))) as unknown as typeof fetch)
    expect(seen!.url).not.toContain('test-key')
    expect(String(seen!.init.body)).not.toContain('secret')
  })
  test('rejects bad requests, other sites, oversized bodies and floods', async () => {
    const status = async (r: Request) => (await handleDiscover(r, env, gemini('{"intent":"search","text":"a"}'))).status
    expect(await status(post('not json'))).toBe(400)
    expect(await status(post({ message: 5 }))).toBe(400)
    expect(await status(post({ message: 'x'.repeat(301) }))).toBe(400)
    expect(await status(post('x'.repeat(3000)))).toBe(413)
    expect(await status(post({ message: 'a' }, { origin: 'https://evil.example' }))).toBe(403)
    expect(await status(new Request('https://app.example/api/discover', { method: 'PUT' }))).toBe(405)
    let last = 0
    for (let i = 0; i < 16; i++) last = await status(post({ message: 'a' }, { 'x-real-ip': 'same' }))
    expect(last).toBe(429)
  })
  test('provider problems become clean errors', async () => {
    expect((await handleDiscover(post({ message: 'a' }), env, gemini('nonsense'))).status).toBe(502)
    expect((await handleDiscover(post({ message: 'a' }), env, gemini('{}', 429))).status).toBe(429)
    const r = await handleDiscover(post({ message: 'a' }), env, (async () => { throw new Error('test-key leaked?') }) as unknown as typeof fetch)
    expect(await r.text()).toBe('{"error":"provider"}')
  })
  test('validator refuses the wrong shape', () => {
    for (const x of [null, [], 'x', {}, { intent: 'delete', text: '' }, { intent: 'search' }]) expect(validateCriteria(x)).toBeNull()
  })
})

describe('rules on the device', () => {
  test('search with conditions', () => {
    const r = answerLocally('Find active logistics companies in Rajasthan.', ctx)
    expect(r.companies!.map((c) => c.number)).toEqual(['U10578RJ2006PTC147813'])
    expect(r.read).toEqual(['Name has “logistics”', 'Rajasthan', 'Active'])
  })
  test('old name', () => expect(answerLocally('Find the company previously known as Udayan Software', ctx).companies!.map((c) => c.number)).toEqual(['U69134MH2015PTC163020']))
  test('compare the selected companies', () => {
    const r = answerLocally('Compare these two companies', { compare: ['U16488TG1997PTC100685', 'U98736TG2000PTC157129'] })
    expect(r.text).toContain('Both have the same registered name, state and status.')
    expect(r.text).toContain('They differ in old name, incorporation date and paid-up capital.')
  })
  test('compare two named companies', () => expect(answerLocally('compare girnar foods and girnar trading', ctx).companies!.map((c) => c.name)).toEqual(['Girnar Foods India Private Limited', 'Girnar Trading Limited']))
  test('summary uses only the record', () => {
    const r = answerLocally('tell me about this company', { compare: [], company: 'U26441RJ1988PLC100137' })
    expect(r.text).toBe('Bluepeak Infra India Limited is recorded in Rajasthan with the status Active. It was incorporated on 18 Mar 1988 and has a paid-up capital of ₹15 lakh. No old name is given for it in this list.')
  })
  test('nothing found gives a next step', () => {
    const r = answerLocally('Reliance Industries', ctx)
    expect(r.companies).toBeUndefined()
    expect(r.text).toContain('I found no company like')
  })
  test('model criteria are answered from the list', () => {
    const r = answerFromCriteria(validateCriteria({ intent: 'search', text: 'logistics', states: ['Rajasthan'], statuses: ['Active'] })!, ctx, '')
    expect(r).toMatchObject({ source: 'gemini', companies: [{ number: 'U10578RJ2006PTC147813' }] })
  })
  test('off-topic is declined', () => expect(answerFromCriteria(validateCriteria({ intent: 'unrelated', text: '' })!, ctx, 'write a poem').text).toContain('only help with companies in this list'))
})
