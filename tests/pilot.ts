import { coachProof } from './coach-proof'
import { Agent, getAgentByName } from 'agents'
import { drizzle } from 'drizzle-orm/d1'
import { sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { Hono } from 'hono'
import { reserveCoachBudget } from '../worker/coach-budget'
import { parseSetMark, RoutineStore } from '../worker/routine-store'

interface Env {
  RUN_ID: string
  EXPECT_UPGRADE: string
  DB: D1Database
  PILOT: DurableObjectNamespace<Pilot>
}

const exercises = sqliteTable('exercise_catalog', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
})

export class Pilot extends Agent<Env, { checkpoint: string }> {
  initialState = { checkpoint: 'empty' }

  async saveFixture() {
    await drizzle(this.env.DB).insert(exercises)
      .values({ id: 'fixture', name: 'Agachamento' })
      .onConflictDoNothing()
    this.setState({ checkpoint: 'saved' })
  }

  async inspectFixture() {
    const rows = await drizzle(this.env.DB).select().from(exercises)
    return { records: rows.length, checkpoint: this.state.checkpoint }
  }
}

const app = new Hono<{ Bindings: Env }>()
app.get('/live', c => c.text(c.env.RUN_ID))
app.use('*', async (c, next) => {
  try {
    await c.env.DB.prepare('SELECT id, name FROM exercise_catalog LIMIT 0').all()
    if (c.env.EXPECT_UPGRADE === '1') {
      await c.env.DB.prepare('SELECT id FROM upgrade_marker LIMIT 0').all()
    }
  } catch {
    return c.json({ ready: false }, 503)
  }
  await next()
})
app.get('/ready', c => c.text(c.env.RUN_ID))
app.post('/fixture', async c => {
  const agent = await getAgentByName(c.env.PILOT, 'local')
  await agent.saveFixture()
  return c.body(null, 204)
})
app.get('/fixture', async c => {
  const agent = await getAgentByName(c.env.PILOT, 'local')
  return c.json(await agent.inspectFixture())
})

// Test-only identities. These tokens exist only for local synthetic fixtures.
// Production routes must use independently validated sessions.
app.all('/sets', async c => {
  const authorization = c.req.header('authorization')
  const accountId = ['alice', 'bob'].find(
    actor => authorization === 'Bearer ' + c.env.RUN_ID + ':' + actor
  )
  if (!accountId) return c.json({ error: 'Unauthorized' }, 401)
  const store = new RoutineStore(c.env.DB, accountId)
  if (c.req.method === 'GET') return c.json(await store.list())
  if (c.req.method !== 'POST' && c.req.method !== 'DELETE') {
    return c.body(null, 405)
  }
  const mark = parseSetMark(await c.req.json().catch(() => null))
  if (!mark) return c.json({ error: 'Invalid set mark' }, 400)
  if (c.req.method === 'POST') await store.save(mark)
  else await store.remove(mark)
  return c.body(null, 204)
})

// Local fixtures only. Identity, clock and policy are controlled by this server.
app.post('/budget/:window?', async c => {
  const accountId = ['alice', 'bob'].find(
    actor => c.req.header('authorization') === 'Bearer ' + c.env.RUN_ID + ':' + actor
  )
  if (!accountId) return c.body(null, 401)
  const body = await c.req.json<{ id: string; cost: number }>()
  if (typeof body.id !== 'string' || !Number.isSafeInteger(body.cost) || body.cost <= 0) {
    return c.body(null, 400)
  }
  const status = await reserveCoachBudget(c.env.DB, {
    accountId, requestId: body.id, estimatedNanoDollars: body.cost,
    limitNanoDollars: 1000, nowMs: Date.UTC(2026, 11, c.req.param('window') === 'next' ? 18 : 17),
  })
  return c.json({ status })
})

app.post('/coach-proof', async c => {
  if (c.req.header('authorization') !== 'Bearer ' + c.env.RUN_ID) return c.body(null, 401)
  return c.json(await coachProof(c.env.DB))
})

export default app
