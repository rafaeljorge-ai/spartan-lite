import { askCoach } from '../worker/coach'
import { reserveCoachBudget } from '../worker/coach-budget'

// Synthetic evidence only. No network, secrets or real user data.
export async function coachProof(db: D1Database) {
  const models: string[] = []
  const now = 1_800_000_000
  const result = await askCoach({
    access: { lite: true, pro: true, expiresAt: now + 60 },
    consent: true,
    apiKey: 'synthetic',
    message: 'Mostre o registro de hoje.',
    now,
    reserve: async ({ attempt, maxCostNanoUsd }) => {
      const status = await reserveCoachBudget(db, {
        accountId: 'coach-proof',
        requestId: `fixture:${attempt}`,
        nowMs: now * 1000,
        limitNanoDollars: 2_000_000,
        estimatedNanoDollars: maxCostNanoUsd,
      })
      return status === 'reserved'
    },
    fetch: async (_, options) => {
      const { model } = JSON.parse(String(options?.body))
      models.push(model)
      if (model === 'anthropic/claude-haiku-5.5') return new Response(null, { status: 503 })
      return Response.json({
        model,
        choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Registro fictício.' } }],
      })
    },
  })
  return { models, outcome: result.ok ? result.model : result.reason }
}
