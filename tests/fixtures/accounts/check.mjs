import assert from 'node:assert/strict'

const [url, runId, phase] = process.argv.slice(2)
const request = (actor, method = 'GET', body) => fetch(url + '/sets', {
  method,
  headers: {
    ...(actor ? { authorization: 'Bearer ' + runId + ':' + actor } : {}),
    ...(body ? { 'content-type': 'application/json' } : {})
  },
  ...(body ? { body: JSON.stringify(body) } : {})
})
const entries = async actor => {
  const response = await request(actor)
  assert.equal(response.status, 200)
  return response.json()
}
const row = { day: '2026-12-17', setId: 'squat-1' }
if (phase === 'write') {
  for (const method of ['GET', 'POST', 'DELETE']) {
    assert.equal((await request(null, method, method === 'GET' ? undefined : row)).status, 401)
    assert.equal((await request('unknown', method, method === 'GET' ? undefined : row)).status, 401)
  }
  assert.deepEqual(await entries('alice'), [])
  assert.deepEqual(await entries('bob'), [])
  for (let attempt = 0; attempt < 2; attempt++) {
    assert.equal((await request('alice', 'POST', row)).status, 204)
  }
  assert.deepEqual(await entries('alice'), [row])
  assert.deepEqual(await entries('bob'), [])
  // A different owner cannot delete Alice's record, even with the same record key.
  assert.equal((await request('bob', 'DELETE', row)).status, 204)
  assert.deepEqual(await entries('alice'), [row])
  assert.equal((await request('bob', 'POST', { ...row, accountId: 'alice' })).status, 400)
  assert.equal((await request('bob', 'POST', { ...row, day: '2026-02-30' })).status, 400)
  assert.equal((await request('bob', 'POST', { ...row, setId: "' OR 1=1 --" })).status, 400)
  assert.equal((await request('bob', 'POST', row)).status, 204)
} else {
  assert.deepEqual(await entries('alice'), [row])
  assert.deepEqual(await entries('bob'), [row])
  assert.equal((await request('alice', 'DELETE', row)).status, 204)
  assert.deepEqual(await entries('alice'), [])
  assert.deepEqual(await entries('bob'), [row])
  assert.equal((await request('bob', 'DELETE', row)).status, 204)
  assert.deepEqual(await entries('bob'), [])
}
console.log('Account isolation and persistence ' + phase + ' passed')
