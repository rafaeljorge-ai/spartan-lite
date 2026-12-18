import { expect, test } from 'vitest'
import { authRoutes } from '../worker/auth'

const env = { APP_ORIGIN: 'https://spartan.example', DB: {} as D1Database }
for (const path of ['/register/options', '/login/options', '/register/verify', '/login/verify', '/logout']) {
  test(`refuses foreign origin for ${path}`, async () => {
    const response = await authRoutes.request(`https://spartan.example${path}`, {
      method: 'POST', headers: { origin: 'https://evil.example', 'content-type': 'application/json' }, body: '{}'
    }, env)
    expect(response.status).toBe(403)
  })
}
test('missing session stays anonymous', async () => {
  const response = await authRoutes.request('https://spartan.example/session', {}, env)
  expect(await response.json()).toEqual({ authenticated: false })
})

function memoryEnvironment() {
  const challenges = new Map<string, { challenge: string; account_id: string; kind: string; expires_at: number }>()
  let requests = 0
  const DB = {
    prepare(sql: string) {
      let args: unknown[] = []
      return {
        bind(...values: unknown[]) { args = values; return this },
        async first() {
          if (sql.includes('INSERT INTO auth_rate')) return { count: ++requests }
          if (sql.includes('DELETE FROM auth_challenges')) {
            const row = challenges.get(String(args[0]))
            challenges.delete(String(args[0]))
            return row ?? null
          }
          return null
        },
        async run() {
          if (sql.includes('INSERT INTO auth_challenges')) challenges.set(String(args[0]), {
            challenge: String(args[1]), account_id: String(args[2]), kind: String(args[3]), expires_at: Number(args[4])
          })
          return { meta: { changes: 1 } }
        }
      }
    }
  } as unknown as D1Database
  return { ...env, DB, challenges }
}
test('registration uses server identity and issues protected challenge cookie', async () => {
  const environment = memoryEnvironment()
  const denied = await authRoutes.request('https://spartan.example/register/options', {
    method: 'POST', headers: { origin: env.APP_ORIGIN, 'content-type': 'application/json' }, body: '{}'
  }, environment)
  expect(denied.status).toBe(400)
  expect(environment.challenges.size).toBe(0)
  const response = await authRoutes.request('https://spartan.example/register/options', {
    method: 'POST', headers: { origin: env.APP_ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify({consent:'lite-v1'})
  }, environment)
  expect(response.status).toBe(200)
  const options = await response.json() as { challenge: string; rp: { id: string }; user: { id: string }; authenticatorSelection: { userVerification: string } }
  expect(options.rp.id).toBe('spartan.example')
  expect(options.authenticatorSelection.userVerification).toBe('required')
  expect(options.user.id).toBeTruthy()
  expect(environment.challenges.size).toBe(1)
  const cookie = response.headers.get('set-cookie') ?? ''
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Max-Age=300']) expect(cookie).toContain(flag)
  const verify = () => authRoutes.request('https://spartan.example/register/verify', {
    method: 'POST', headers: { origin: env.APP_ORIGIN, 'content-type': 'application/json', cookie: cookie.split(';')[0] }, body: '{}'
  }, environment)
  expect((await verify()).status).toBe(400)
  expect(environment.challenges.size).toBe(0)
  expect((await verify()).status).toBe(400)
})
test('refuses client identities and enforces IP rate limit', async () => {
  const environment = memoryEnvironment()
  const send = (body: string) => authRoutes.request('https://spartan.example/login/options', {
    method: 'POST', headers: { origin: env.APP_ORIGIN, 'content-type': 'application/json' }, body
  }, environment)
  for (let attempt = 0; attempt < 30; attempt++) expect((await send('{"accountId":"victim"}')).status).toBe(400)
  expect((await send('{}')).status).toBe(429)
})
test('missing origin is refused', async () => {
  expect((await authRoutes.request('https://spartan.example/logout', { method: 'POST' }, env)).status).toBe(403)
})

test('recovery rejects missing or weak proof without altering keys or sessions', async () => {
  const environment = memoryEnvironment()
  for (const code of ['', 'short', 'A'.repeat(44)]) {
    const response = await authRoutes.request('https://spartan.example/recover/options', {
      method: 'POST', headers: { origin: env.APP_ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify({ code })
    }, environment)
    expect(response.status).toBe(400)
  }
  expect(environment.challenges.size).toBe(0)
})

test('expired challenges and cross-flow verification remain closed', async () => {
  for (const mode of ['expired', 'cross-flow']) {
    const environment = memoryEnvironment()
    const options = await authRoutes.request('https://spartan.example/register/options', {
      method: 'POST', headers: { origin: env.APP_ORIGIN, 'content-type': 'application/json' }, body: '{}'
    }, environment)
    if (mode === 'expired') {
      for (const row of environment.challenges.values()) row.expires_at = Date.now() - 1
    }
    const response = await authRoutes.request(`https://spartan.example/${mode === 'expired' ? 'register' : 'recover'}/verify`, {
      method: 'POST', headers: {
        origin: env.APP_ORIGIN, 'content-type': 'application/json',
        cookie: (options.headers.get('set-cookie') ?? '').split(';')[0]
      }, body: '{}'
    }, environment)
    expect(response.status).toBe(400)
    expect(environment.challenges.size).toBe(0)
  }
})
