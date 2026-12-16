import { Hono } from 'hono'
import { version } from '../package.json'

declare const __BUILD__: string

const app = new Hono()
app.get('/api/health', (context) => {
  context.header('Cache-Control', 'no-store')
  return context.json({ ok: true, version, build: __BUILD__ })
})

export default app
