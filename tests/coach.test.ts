import { expect, test, vi } from 'vitest'
import { askCoach } from '../worker/coach'

const now = 1_800_000_000
const setup = () => ({
  access: { lite: true as const, pro: true as const, expiresAt: now + 100 },
  consent: true,
  apiKey: 'fixture-only',
  message: 'Como registrar minha rotina?',
  now,
  timeoutMs: 100,
  reserve: vi.fn(async () => true),
  fetch: vi.fn(async () => Response.json({
    model: 'anthropic/claude-haiku-5.5',
    choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Registre as séries concluídas.' } }],
  })),
})
test('requires unexpired Pro and explicit consent before reservation or network', async () => {
  for (const change of [{ consent: false }, { access: { lite: true as const, pro: false as const } }, { access: { lite: true as const, pro: true as const, expiresAt: now } }]) {
    const args = { ...setup(), ...change }
    expect((await askCoach(args)).ok).toBe(false)
    expect(args.reserve).not.toHaveBeenCalled()
    expect(args.fetch).not.toHaveBeenCalled()
  }
})
test('reserves before each attempt and sends privacy and price bounds', async () => {
  const args = setup()
  const result = await askCoach(args)
  expect(result.ok).toBe(true)
  expect(args.reserve.mock.invocationCallOrder[0]).toBeLessThan(args.fetch.mock.invocationCallOrder[0])
  const call = args.fetch.mock.calls as unknown as [string, RequestInit][]
  const body = JSON.parse(String(call[0][1].body))
  expect(body.model).toBe('anthropic/claude-haiku-5.5')
  expect(body.provider).toEqual({ data_collection: 'deny', zdr: true, allow_fallbacks: false, require_parameters: true, max_price: { prompt: 0.1, completion: 0.5 } })
  expect(body.max_tokens).toBe(512)
  expect(body.stream).toBe(false)
  expect(args.reserve.mock.calls[0]).toEqual([expect.objectContaining({ attempt: 1, maxCostNanoUsd: expect.any(Number) })])
})
test('budget exhaustion and replay prevent a call', async () => {
  const args = setup()
  args.reserve.mockResolvedValue(false)
  expect(await askCoach(args)).toEqual({ ok: false, reason: 'budget' })
  expect(args.fetch).not.toHaveBeenCalled()
})
test.each([429, 502, 503, 504])('only retries approved HTTP %s once on Luna', async status => {
  const args = setup()
  args.fetch.mockResolvedValueOnce(new Response(null, { status })).mockResolvedValueOnce(Response.json({
    model: 'openai/gpt-6-luna', choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Resposta.' } }],
  }))
  expect((await askCoach(args)).ok).toBe(true)
  expect(args.reserve).toHaveBeenCalledTimes(2)
  const calls = args.fetch.mock.calls as unknown as [string, RequestInit][]
  expect(JSON.parse(String(calls[1][1].body)).model).toBe('openai/gpt-6-luna')
})
test.each([400, 401, 402, 403, 404, 500])('does not retry HTTP %s', async status => {
  const args = setup()
  args.fetch.mockResolvedValue(new Response(null, { status }))
  expect((await askCoach(args)).ok).toBe(false)
  expect(args.fetch).toHaveBeenCalledTimes(1)
})
test('fallback also needs a fresh successful reservation', async () => {
  const args = setup()
  args.fetch.mockResolvedValueOnce(new Response(null, { status: 503 }))
  args.reserve.mockResolvedValueOnce(true).mockResolvedValueOnce(false)
  expect(await askCoach(args)).toEqual({ ok: false, reason: 'budget' })
  expect(args.fetch).toHaveBeenCalledTimes(1)
})
test.each([
  { error: { code: 402, message: 'private' } },
  { model: 'unapproved', choices: [] },
  { model: 'anthropic/claude-haiku-5.5', choices: [{ finish_reason: 'length', message: { content: 'partial' } }] },
  { model: 'anthropic/claude-haiku-5.5', choices: [{ finish_reason: 'stop', message: { content: 'x', refusal: 'no' } }] },
  { model: 'anthropic/claude-haiku-5.5', choices: [{ finish_reason: 'stop', message: { content: 'x', tool_calls: [{}] } }] },
])('invalid or refused replies never cause fallback', async payload => {
  const args = setup()
  args.fetch.mockResolvedValue(Response.json(payload))
  expect((await askCoach(args)).ok).toBe(false)
  expect(args.fetch).toHaveBeenCalledTimes(1)
})
test('timeout is ambiguous and never retries or refunds reservation', async () => {
  const args = setup()
  args.timeoutMs = 5
  args.fetch.mockImplementation(() => new Promise(() => {}))
  expect(await askCoach(args)).toEqual({ ok: false, reason: 'unavailable' })
  expect(args.fetch).toHaveBeenCalledTimes(1)
  expect(args.reserve).toHaveBeenCalledTimes(1)
})
test('network failures never trigger a second potentially billable call', async () => {
  const args = setup()
  args.fetch.mockRejectedValue(new Error('private'))
  expect(await askCoach(args)).toEqual({ ok: false, reason: 'unavailable' })
  expect(args.fetch).toHaveBeenCalledTimes(1)
})
test('input length and output size are bounded', async () => {
  const args = setup()
  args.message = 'x'.repeat(4001)
  expect((await askCoach(args)).ok).toBe(false)
  expect(args.reserve).not.toHaveBeenCalled()
  args.message = 'Rotina'
  args.fetch.mockResolvedValue(new Response('x'.repeat(20000)))
  expect((await askCoach(args)).ok).toBe(false)
  expect(args.fetch).toHaveBeenCalledTimes(1)
})
test('second unavailable provider stops after two independent budget reservations', async () => {
  const args = setup()
  args.fetch.mockImplementation(async () => new Response(null, { status: 503 }))
  expect(await askCoach(args)).toEqual({ ok: false, reason: 'unavailable' })
  expect(args.fetch).toHaveBeenCalledTimes(2)
  expect(args.reserve).toHaveBeenCalledTimes(2)
})
test('budget service failure stays closed and does not leak its error', async () => {
  const args = setup()
  args.reserve.mockRejectedValue(new Error('private'))
  expect(await askCoach(args)).toEqual({ ok: false, reason: 'budget' })
  expect(args.fetch).not.toHaveBeenCalled()
})
test('nonfinite entitlement cannot authorize a call', async () => {
  const args = setup()
  args.access.expiresAt = Number.NaN
  expect(await askCoach(args)).toEqual({ ok: false, reason: 'access' })
  expect(args.fetch).not.toHaveBeenCalled()
})
