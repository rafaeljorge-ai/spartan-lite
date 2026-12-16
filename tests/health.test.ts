import { expect, test } from 'vitest'
import app from '../worker/index'

test('health reports just build identity and liveness', async () => {
  const response = await app.request('/api/health')
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({
    ok: true, version: '0.1.0', build: expect.any(String)
  })
})

test('unrecognized API routes stay closed', async () => {
  expect((await app.request('/api/exercises')).status).toBe(404)
})
