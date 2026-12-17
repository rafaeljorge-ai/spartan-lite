import assert from 'node:assert/strict'
const [url, runId, phase] = process.argv.slice(2)
const response = await fetch(url + '/coach-proof', {
  method: 'POST',
  headers: { authorization: 'Bearer ' + runId }
})
assert.equal(response.status, 200)
const { models, outcome } = await response.json()
if (phase === 'write') {
  assert.deepEqual(models, ['anthropic/claude-haiku-5.5', 'openai/gpt-6-luna'])
  assert.equal(outcome, 'openai/gpt-6-luna')
} else {
  assert.equal(phase, 'read')
  assert.deepEqual(models, [])
  assert.equal(outcome, 'budget')
}
console.log('Coach routing + D1', phase, 'passed')
