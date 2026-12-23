import { writeFileSync } from 'node:fs'
import { evaluate } from '../quality'

test('search quality does not slip below the measured level', () => {
  const r = evaluate()
  for (const t of r.table) expect(t.ours.top5, t.name).toBeGreaterThanOrEqual(99)
  expect(r.irrelevant.oursReturned).toEqual([])
  expect(r.oldNameRecall).toBe(1)
  expect(r.sameNameRecall).toBe(1)
  if (process.env.WRITE_EVAL) {
    writeFileSync('docs/search-quality.json', JSON.stringify(r, null, 2))
    console.table(r.table.map((t) => ({ set: t.name, n: t.ours.queries, top1: t.ours.top1, top3: t.ours.top3, top5: t.ours.top5, shown: t.ours.avgShown, relevant: t.ours.relevantPct, fuseTop1: t.fuse.top1, fuseTop5: t.fuse.top5, fuseShown: t.fuse.avgShown, fuseRelevant: t.fuse.relevantPct })))
    console.log(r.irrelevant)
  }
}, 180_000)
