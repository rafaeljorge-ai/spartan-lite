import type { evaluateProAccess } from './billing'

const MODELS = ['anthropic/claude-haiku-5.5', 'openai/gpt-6-luna'] as const
const SYSTEM = 'Você apoia o registro da rotina com orientação educativa breve. Não diagnostique, prescreva nem altere planos. Não execute ações. Em sintomas de peito ou risco urgente, oriente interromper atividade e procurar atendimento imediato.'
const MAX_OUTPUT = 512

interface CoachRequest {
  /** All authorization, key, clock and budget dependencies originate on the server. */
  access: ReturnType<typeof evaluateProAccess>
  consent: boolean
  apiKey: string
  message: string
  now: number
  timeoutMs?: number
  fetch: typeof fetch
  /** Atomic persistent reservation. Replay must return false. Never refund ambiguous calls. */
  reserve: (attempt: { attempt: number; model: string; maxCostNanoUsd: number }) => Promise<boolean>
}
type Result = { ok: true; text: string; model: string } |
  { ok: false; reason: 'access' | 'consent' | 'input' | 'budget' | 'unavailable' }

async function boundedJson(response: Response): Promise<unknown> {
  if (!response.body) return null
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let result = ''
  let size = 0
  try {
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) break
      size += chunk.value.byteLength
      if (size > 16384) throw new Error('response_limit')
      result += decoder.decode(chunk.value, { stream: true })
    }
    return JSON.parse(result + decoder.decode())
  } finally {
    await reader.cancel().catch(() => {})
  }
}

/**
 * Internal text-only client. No automatic OpenRouter model or provider fallback.
 * Provider privacy and pricing filters follow
 * https://openrouter.ai/docs/guides/routing/provider-selection (2026-12-17).
 * Prices are USD per million tokens. Budget amounts use integer nanoUSD.
 * Adapters must validate current entitlement and bind reservations to account/request.
 */
export async function askCoach(request: CoachRequest): Promise<Result> {
  if (!request.access.pro || !Number.isSafeInteger(request.now) || request.now < 0 ||
    !Number.isSafeInteger(request.access.expiresAt) ||
    request.access.expiresAt <= request.now) return { ok: false, reason: 'access' }
  if (request.consent !== true) return { ok: false, reason: 'consent' }
  if (typeof request.message !== 'string' || !request.message.trim() ||
    request.message.length > 4000 || !request.apiKey) return { ok: false, reason: 'input' }
  // Bytes bound text tokens conservatively. Additional headroom covers chat framing.
  const inputBound = new TextEncoder().encode(SYSTEM + request.message).byteLength + 1024
  const maxCostNanoUsd = inputBound * 100 + MAX_OUTPUT * 500
  const timeout = request.timeoutMs ?? 15000
  if (!Number.isSafeInteger(timeout) || timeout < 1 || timeout > 30000) return { ok: false, reason: 'input' }
  for (const [index, model] of MODELS.entries()) {
    try {
      if (!await request.reserve({ attempt: index + 1, model, maxCostNanoUsd })) {
        return { ok: false, reason: 'budget' }
      }
    } catch {
      return { ok: false, reason: 'budget' }
    }
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      const operation = async (): Promise<Result | 'retry'> => {
        const response = await request.fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          redirect: 'error',
          signal: controller.signal,
          headers: { Authorization: `Bearer ${request.apiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: request.message }],
            max_tokens: MAX_OUTPUT,
            stream: false,
            provider: {
              data_collection: 'deny', zdr: true, allow_fallbacks: false, require_parameters: true,
              max_price: { prompt: 0.1, completion: 0.5 },
            },
          }),
        })
        if ([429, 502, 503, 504].includes(response.status)) {
          await response.body?.cancel()
          return 'retry'
        }
        if (!response.ok) {
          await response.body?.cancel()
          return { ok: false, reason: 'unavailable' }
        }
        const data = await boundedJson(response) as {
          error?: unknown
          model?: unknown
          choices?: { finish_reason?: unknown; message?: {
            role?: unknown; content?: unknown; refusal?: unknown; tool_calls?: unknown
          } }[]
        } | null
        const choice = Array.isArray(data?.choices) && data.choices.length === 1 ? data.choices[0] : null
        const message = choice?.message
        if (!data || data.error || data.model !== model || choice?.finish_reason !== 'stop' ||
          message?.role !== 'assistant' || message.refusal || message.tool_calls ||
          typeof message.content !== 'string' || !message.content.trim() ||
          message.content.length > 4096) return { ok: false, reason: 'unavailable' }
        return { ok: true, text: message.content.trim(), model }
      }
      const deadline = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          controller.abort()
          reject(new Error('timeout'))
        }, timeout)
      })
      const result = await Promise.race([operation(), deadline])
      if (result !== 'retry') return result
    } catch {
      return { ok: false, reason: 'unavailable' }
    } finally {
      clearTimeout(timer)
    }
  }
  return { ok: false, reason: 'unavailable' }
}
