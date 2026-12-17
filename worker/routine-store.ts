export interface SetMark {
  day: string
  setId: string
}

export function parseSetMark(value: unknown): SetMark | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const row = value as Record<string, unknown>
  if (Object.keys(row).sort().join(',') !== 'day,setId') return null
  if (typeof row.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.day)) return null
  const parsed = new Date(row.day + 'T00:00:00Z')
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== row.day) return null
  if (typeof row.setId !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(row.setId)) return null
  return { day: row.day, setId: row.setId }
}

// The caller supplies the account resolved from a validated server session.
// No request body or query parameter may determine this identity.
export class RoutineStore {
  constructor(private db: D1Database, private accountId: string) {
    if (!accountId) throw new Error('Authenticated account required')
  }

  async list(): Promise<SetMark[]> {
    const result = await this.db.prepare(
      'SELECT day, set_id AS setId FROM routine_set_marks WHERE account_id = ? ORDER BY day, set_id'
    ).bind(this.accountId).all<SetMark>()
    return result.results
  }

  async save(mark: SetMark): Promise<void> {
    await this.db.prepare(
      'INSERT INTO routine_set_marks (account_id, day, set_id) VALUES (?, ?, ?) ON CONFLICT DO NOTHING'
    ).bind(this.accountId, mark.day, mark.setId).run()
  }

  async remove(mark: SetMark): Promise<void> {
    await this.db.prepare(
      'DELETE FROM routine_set_marks WHERE account_id = ? AND day = ? AND set_id = ?'
    ).bind(this.accountId, mark.day, mark.setId).run()
  }
}
