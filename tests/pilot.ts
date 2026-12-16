import { Agent, getAgentByName } from 'agents'
import { drizzle } from 'drizzle-orm/d1'
import { sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { Hono } from 'hono'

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

export default app
