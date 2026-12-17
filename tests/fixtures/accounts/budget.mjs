import assert from 'node:assert/strict'
const [url, runId, phase] = process.argv.slice(2)
const reserve = async (id, cost, actor = 'alice', next = false) => {
  const response = await fetch(url + (next ? '/budget/next' : '/budget'), {
    method: 'POST', headers: { authorization: 'Bearer ' + runId + ':' + actor, 'content-type': 'application/json' },
    body: JSON.stringify({ id, cost })
  })
  assert.equal(response.status, 200)
  return (await response.json()).status
}
if (phase === 'write') {
  assert.equal(await reserve('request:1', 100), 'reserved')
  assert.equal(await reserve('request:1', 100), 'replay')
  assert.equal(await reserve('request:2', 100), 'reserved')
  assert.equal(await reserve('request:3', 801), 'exhausted')
  assert.equal(await reserve('request:1', 100, 'bob'), 'reserved')
  const statuses = await Promise.all(Array.from({ length: 16 }, (_, i) => reserve('race:' + i, 100)))
  assert.equal(statuses.filter(s => s === 'reserved').length, 8)
  assert.equal(statuses.filter(s => s === 'exhausted').length, 8)
  // Each independent attempt can reserve once, never authorizing another send on replay.
  const duplicate = await Promise.all(Array.from({ length: 4 }, () => reserve('same:1', 100, 'bob')))
  assert.equal(duplicate.filter(s => s === 'reserved').length, 1)
  assert.equal(duplicate.filter(s => s === 'replay').length, 3)
} else {
  assert.equal(await reserve('request:1', 100), 'replay')
  assert.equal(await reserve('after-restart', 1), 'exhausted')
  assert.equal(await reserve('request:1', 100, 'alice', true), 'replay')
  assert.equal(await reserve('next-day:1', 1000, 'alice', true), 'reserved')
  assert.equal(await reserve('next-day:2', 1, 'alice', true), 'exhausted')
}
console.log('Atomic budget ' + phase + ' passed')
