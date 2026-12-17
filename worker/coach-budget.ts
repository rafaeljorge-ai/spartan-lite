export type BudgetReservation = 'reserved' | 'replay' | 'exhausted'

interface ReservationInput {
  accountId: string
  requestId: string
  estimatedNanoDollars: number
  limitNanoDollars: number
  /** Supplied by the server clock, never the browser or the model. */
  nowMs: number
}

/**
 * Conservative daily UTC budget. Call before each provider attempt with a distinct
 * requestId suffix. Only "reserved" permits a new external call. Holds are never
 * released automatically because a failed response may still have incurred cost.
 * The caller validates Pro entitlement and supplies trusted identity and limits.
 */
export async function reserveCoachBudget(
  db: D1Database,
  input: ReservationInput,
): Promise<BudgetReservation> {
  const { accountId, requestId, estimatedNanoDollars: cost, limitNanoDollars: limit, nowMs } = input
  if (!accountId || !/^[a-zA-Z0-9:_-]{1,160}$/.test(requestId)) {
    throw new Error('Trusted account and valid request identifier required')
  }
  if (!Number.isSafeInteger(cost) || cost <= 0 ||
      !Number.isSafeInteger(limit) || limit < 0 ||
      !Number.isSafeInteger(nowMs) || nowMs < 0) {
    throw new Error('Budget and server time must use safe integers')
  }
  const window = Math.floor(nowMs / 86_400_000)
  // A single statement serializes the limit check with the insert in D1.
  // Account/request uniqueness persists across windows to deny delayed replays.
  const inserted = await db.prepare(
    `INSERT INTO coach_budget_reservations (account_id, request_id, window, cost)
     SELECT ?, ?, ?, ?
     WHERE ? <= ? AND COALESCE(
       (SELECT SUM(cost) FROM coach_budget_reservations WHERE account_id = ? AND window = ?), 0
     ) <= ?
     ON CONFLICT (account_id, request_id) DO NOTHING`
  ).bind(accountId, requestId, window, cost, cost, limit, accountId, window, limit - cost).run()
  if (inserted.meta.changes === 1) return 'reserved'
  const existing = await db.prepare(
    'SELECT 1 FROM coach_budget_reservations WHERE account_id = ? AND request_id = ?'
  ).bind(accountId, requestId).first()
  return existing ? 'replay' : 'exhausted'
}
