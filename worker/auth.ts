import { Hono, type Context } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import {
  generateRegistrationOptions, generateAuthenticationOptions,
  verifyRegistrationResponse, verifyAuthenticationResponse,
  type RegistrationResponseJSON, type AuthenticationResponseJSON,
  type AuthenticatorTransport,
} from '@simplewebauthn/server'

type AuthEnv = { Bindings: { DB: D1Database; APP_ORIGIN: string } }
type AuthContext = Context<AuthEnv>
const sessionCookie = '__Host-spartan-session'
const challengeCookie = '__Host-spartan-challenge'
const cookieOptions = { httpOnly: true, secure: true, sameSite: 'Strict' as const, path: '/' }
const bytesToText = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes))
const textToBytes = (text: string) => Uint8Array.from(atob(text), char => char.charCodeAt(0))
const randomToken = () => bytesToText(crypto.getRandomValues(new Uint8Array(32)))
  .replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
async function hash(value: string) {
  return bytesToText(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))))
}
function origin(c: AuthContext): URL {
  const url = new URL(c.env.APP_ORIGIN)
  if (url.origin !== c.env.APP_ORIGIN || (url.protocol !== 'https:' &&
      !(url.protocol === 'http:' && url.hostname === 'localhost'))) {
    throw new Error('Invalid authentication origin')
  }
  return url
}
export async function sessionAccount<E extends AuthEnv>(c: Context<E>): Promise<string | null> {
  const token = getCookie(c, sessionCookie)
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null
  const row = await c.env.DB.prepare(
    'SELECT account_id FROM auth_sessions WHERE token_hash = ? AND expires_at > ?'
  ).bind(await hash(token), Date.now()).first<{ account_id: string }>()
  return row?.account_id ?? null
}
async function createSession(c: AuthContext, accountId: string, credentialId?: string) {
  const previous = getCookie(c, sessionCookie)
  const token = randomToken()
  const statements = [c.env.DB.prepare(
    'INSERT INTO auth_sessions (token_hash, account_id, expires_at) SELECT ?, ?, ? WHERE ? IS NULL OR EXISTS (SELECT 1 FROM auth_credentials WHERE id = ? AND account_id = ?)'
  ).bind(await hash(token), accountId, Date.now() + 7 * 86400000, credentialId ?? null, credentialId ?? null, accountId)]
  if (previous) statements.push(c.env.DB.prepare('DELETE FROM auth_sessions WHERE token_hash = ?').bind(await hash(previous)))
  const saved = await c.env.DB.batch(statements)
  if (saved[0].meta.changes !== 1) throw new Error('Credential revoked')
  setCookie(c, sessionCookie, token, { ...cookieOptions, maxAge: 7 * 86400 })
}
async function remember(c: AuthContext, challenge: string, accountId: string, kind: string) {
  const token = randomToken()
  const old = getCookie(c, challengeCookie)
  if (old) await c.env.DB.prepare('DELETE FROM auth_challenges WHERE token_hash = ?').bind(await hash(old)).run()
  await c.env.DB.prepare(
    'INSERT INTO auth_challenges (token_hash, challenge, account_id, kind, expires_at) VALUES (?, ?, ?, ?, ?)'
  ).bind(await hash(token), challenge, accountId, kind, Date.now() + 5 * 60000).run()
  setCookie(c, challengeCookie, token, { ...cookieOptions, maxAge: 300 })
}
async function consume(c: AuthContext, kind: string) {
  const token = getCookie(c, challengeCookie)
  deleteCookie(c, challengeCookie, cookieOptions)
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null
  // DELETE RETURNING atomically consumes even invalid/expired attempts.
  const row = await c.env.DB.prepare(
    'DELETE FROM auth_challenges WHERE token_hash = ? RETURNING challenge, account_id, kind, expires_at'
  ).bind(await hash(token)).first<{ challenge: string; account_id: string; kind: string; expires_at: number }>()
  return row && row.kind === kind && row.expires_at > Date.now() ? row : null
}

export const authRoutes = new Hono<AuthEnv>()
authRoutes.use('*', bodyLimit({ maxSize: 32768, onError: c => c.body(null, 413) }))
authRoutes.use('*', async (c, next) => {
  c.header('Cache-Control', 'no-store')
  if (c.req.method !== 'GET') {
    if (c.req.header('origin') !== origin(c).origin ||
        c.req.header('sec-fetch-site') === 'cross-site') return c.json({ error: 'Origin refused' }, 403)
    if (!c.req.header('content-type')?.startsWith('application/json')) {
      return c.json({ error: 'JSON required' }, 415)
    }
    const content = await c.req.text()
    if (new TextEncoder().encode(content).byteLength > 32768) return c.body(null, 413)
    // The platform supplies CF-Connecting-IP. Loopback tests share one bucket.
    await c.env.DB.prepare('DELETE FROM auth_sessions WHERE expires_at <= ?').bind(Date.now()).run()
    await c.env.DB.prepare('DELETE FROM auth_recovery_intents WHERE NOT EXISTS (SELECT 1 FROM auth_challenges WHERE auth_challenges.challenge = auth_recovery_intents.challenge AND expires_at > ?)').bind(Date.now()).run()
    await c.env.DB.prepare('DELETE FROM auth_challenges WHERE expires_at <= ?').bind(Date.now()).run()
    const ip = c.req.header('cf-connecting-ip') || 'local'
    const bucket = await hash(`${ip}:${Math.floor(Date.now() / 60000)}`)
    const rate = await c.env.DB.prepare(
      'INSERT INTO auth_rate (bucket, count) VALUES (?, 1) ON CONFLICT(bucket) DO UPDATE SET count = count + 1 RETURNING count'
    ).bind(bucket).first<{ count: number }>()
    if (!rate || rate.count > 30) return c.json({ error: 'Try later' }, 429)
    await c.env.DB.prepare('DELETE FROM auth_rate WHERE bucket != ? AND count > 0 AND rowid < (SELECT MAX(rowid) - 2000 FROM auth_rate)').bind(bucket).run()
  }
  await next()
})
authRoutes.get('/session', async c => c.json({ authenticated: !!await sessionAccount(c) }))
for (const kind of ['register', 'login'] as const) {
  authRoutes.post(`/${kind}/options`, async c => {
    const body = await c.req.json().catch(() => null)
    if (!body || Array.isArray(body) || typeof body !== 'object') return c.body(null, 400)
    if (kind === 'register' && origin(c).protocol === 'https:') {
      if (!('consent' in body) || body.consent !== 'lite-v1' || Object.keys(body).length !== 1) return c.body(null, 400)
      const full = await c.env.DB.prepare('SELECT 1 FROM auth_accounts LIMIT 1 OFFSET 99').first()
      if (full) return c.body(null, 409)
    } else if (Object.keys(body).length) return c.body(null, 400)
    const rpID = origin(c).hostname
    if (kind === 'register') {
      const accountId = crypto.randomUUID()
      const options = await generateRegistrationOptions({
        rpName: 'Spartan', rpID, userName: `Spartan ${accountId.slice(0, 8)}`,
        userID: new TextEncoder().encode(accountId), attestationType: 'none',
        authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
      })
      await remember(c, options.challenge, accountId, kind)
      return c.json(options)
    }
    const options = await generateAuthenticationOptions({ rpID, userVerification: 'required' })
    await remember(c, options.challenge, '', kind)
    return c.json(options)
  })
}
authRoutes.post('/register/verify', async c => {
  const challenge = await consume(c, 'register')
  if (!challenge) return c.body(null, 400)
  try {
    const response = await c.req.json<RegistrationResponseJSON>()
    const result = await verifyRegistrationResponse({
      response, expectedChallenge: challenge.challenge, expectedOrigin: origin(c).origin,
      expectedRPID: origin(c).hostname, requireUserVerification: true,
    })
    if (!result.verified || !result.registrationInfo) return c.body(null, 400)
    const credential = result.registrationInfo.credential
    const recoveryCode = randomToken()
    await c.env.DB.batch([
      c.env.DB.prepare('INSERT INTO auth_accounts (id, created_at) VALUES (?, ?)').bind(challenge.account_id, Date.now()),
      c.env.DB.prepare('INSERT INTO account_consent (account_id, notice, accepted_at) VALUES (?, ?, ?)').bind(challenge.account_id, origin(c).protocol === 'https:' ? 'lite-v1' : 'local-test', Date.now()),
      c.env.DB.prepare('INSERT INTO auth_recovery (account_id, code_hash) VALUES (?, ?)').bind(challenge.account_id, await hash(recoveryCode)),
      c.env.DB.prepare('INSERT INTO auth_credentials (id, account_id, public_key, counter, transports) VALUES (?, ?, ?, ?, ?)')
        .bind(credential.id, challenge.account_id, bytesToText(credential.publicKey), credential.counter, JSON.stringify(credential.transports ?? [])),
    ])
    await createSession(c, challenge.account_id)
    return c.json({ authenticated: true, recoveryCode })
  } catch {
    return c.json({ error: 'Passkey verification failed' }, 400)
  }
})
authRoutes.post('/login/verify', async c => {
  const challenge = await consume(c, 'login')
  if (!challenge) return c.body(null, 400)
  try {
    const response = await c.req.json<AuthenticationResponseJSON>()
    const credential = await c.env.DB.prepare(
      'SELECT id, account_id, public_key, counter, transports FROM auth_credentials WHERE id = ?'
    ).bind(response.id).first<{ id: string; account_id: string; public_key: string; counter: number; transports: string }>()
    if (!credential) return c.body(null, 400)
    const result = await verifyAuthenticationResponse({
      response, expectedChallenge: challenge.challenge, expectedOrigin: origin(c).origin,
      expectedRPID: origin(c).hostname, requireUserVerification: true,
      credential: { id: credential.id, publicKey: textToBytes(credential.public_key),
        counter: credential.counter, transports: JSON.parse(credential.transports) as AuthenticatorTransport[] },
    })
    if (!result.verified) return c.body(null, 400)
    const updated = await c.env.DB.prepare(
      'UPDATE auth_credentials SET counter = ? WHERE id = ? AND counter = ?'
    ).bind(result.authenticationInfo.newCounter, credential.id, credential.counter).run()
    if (updated.meta.changes !== 1) return c.body(null, 400)
    await createSession(c, credential.account_id, credential.id)
    return c.json({ authenticated: true })
  } catch {
    return c.json({ error: 'Passkey verification failed' }, 400)
  }
})
authRoutes.post('/recover/options', async c => {
  const body = await c.req.json<{ code?: unknown }>().catch(() => null)
  if (!body || Object.keys(body).length !== 1 || typeof body.code !== 'string' ||
      !/^[A-Za-z0-9_-]{43}$/.test(body.code)) return c.body(null, 400)
  const codeHash = await hash(body.code)
  const account = await c.env.DB.prepare('SELECT account_id FROM auth_recovery WHERE code_hash = ?')
    .bind(codeHash).first<{ account_id: string }>()
  if (!account) return c.json({ error: 'Recovery unavailable' }, 400)
  const options = await generateRegistrationOptions({
    rpName: 'Spartan', rpID: origin(c).hostname, userName: 'Spartan recovery',
    userID: new TextEncoder().encode(account.account_id), attestationType: 'none',
    authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
  })
  await remember(c, options.challenge, account.account_id, 'recover')
  await c.env.DB.prepare('INSERT INTO auth_recovery_intents (challenge, code_hash) VALUES (?, ?)')
    .bind(options.challenge, codeHash).run()
  return c.json(options)
})
authRoutes.post('/recover/verify', async c => {
  const challenge = await consume(c, 'recover')
  if (!challenge) return c.body(null, 400)
  const intent = await c.env.DB.prepare('DELETE FROM auth_recovery_intents WHERE challenge = ? RETURNING code_hash')
    .bind(challenge.challenge).first<{ code_hash: string }>()
  if (!intent) return c.body(null, 400)
  try {
    const response = await c.req.json<RegistrationResponseJSON>()
    const result = await verifyRegistrationResponse({
      response, expectedChallenge: challenge.challenge, expectedOrigin: origin(c).origin,
      expectedRPID: origin(c).hostname, requireUserVerification: true,
    })
    if (!result.verified || !result.registrationInfo) return c.body(null, 400)
    const credential = result.registrationInfo.credential
    const recoveryCode = randomToken()
    const newHash = await hash(recoveryCode)
    const token = randomToken()
    const accountId = challenge.account_id
    const condition = 'account_id = ? AND EXISTS (SELECT 1 FROM auth_recovery WHERE account_id = ? AND code_hash = ?)'
    // All steps share one atomic D1 transaction. A losing concurrent recovery
    // performs zero changes because only its own new hash authorizes mutation.
    const committed = await c.env.DB.batch([
      c.env.DB.prepare('UPDATE auth_recovery SET code_hash = ? WHERE account_id = ? AND code_hash = ?')
        .bind(newHash, accountId, intent.code_hash),
      c.env.DB.prepare(`DELETE FROM auth_sessions WHERE ${condition}`).bind(accountId, accountId, newHash),
      c.env.DB.prepare(`DELETE FROM auth_credentials WHERE ${condition}`).bind(accountId, accountId, newHash),
      c.env.DB.prepare('INSERT INTO auth_credentials (id, account_id, public_key, counter, transports) SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM auth_recovery WHERE account_id = ? AND code_hash = ?)')
        .bind(credential.id, accountId, bytesToText(credential.publicKey), credential.counter, JSON.stringify(credential.transports ?? []), accountId, newHash),
      c.env.DB.prepare('INSERT INTO auth_sessions (token_hash, account_id, expires_at) SELECT ?, ?, ? WHERE EXISTS (SELECT 1 FROM auth_recovery WHERE account_id = ? AND code_hash = ?)')
        .bind(await hash(token), accountId, Date.now() + 7 * 86400000, accountId, newHash),
    ])
    if (committed[0].meta.changes !== 1) return c.body(null, 400)
    setCookie(c, sessionCookie, token, { ...cookieOptions, maxAge: 7 * 86400 })
    return c.json({ authenticated: true, recoveryCode })
  } catch {
    return c.json({ error: 'Recovery verification failed' }, 400)
  }
})
authRoutes.post('/logout', async c => {
  const token = getCookie(c, sessionCookie)
  if (token) await c.env.DB.prepare('DELETE FROM auth_sessions WHERE token_hash = ?').bind(await hash(token)).run()
  deleteCookie(c, sessionCookie, cookieOptions)
  return c.json({ authenticated: false })
})
authRoutes.delete('/account', async c => {
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body!=='object' || !('confirm' in body) || body.confirm !== 'DELETE') return c.body(null, 400)
  const account = await sessionAccount(c)
  if (!account) return c.body(null, 401)
  const token = getCookie(c, sessionCookie)
  if (!token) return c.body(null, 401)
  const result = await c.env.DB.prepare(
    'DELETE FROM auth_accounts WHERE id = ? AND EXISTS (SELECT 1 FROM auth_sessions WHERE account_id = ? AND token_hash = ? AND expires_at > ?)'
  ).bind(account, account, await hash(token), Date.now()).run()
  if (!result.meta.changes) return c.body(null, 401)
  deleteCookie(c, sessionCookie, cookieOptions)
  return c.json({authenticated:false})
})
