import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 4174, strictPort: true } })
let browser
try {
  browser = await chromium.launch()
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    page.setDefaultTimeout(5000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('http://127.0.0.1:4174/')
    await page.getByText('API conectada').waitFor()
    for (let step = 0; step < 3; step++) {
      await page.locator('.setup-card .primary').click()
    }
    await page.getByRole('button', { name: 'Registrar exercício' }).click()
    await page.locator('input[name=exercise]').fill('Teste local')
    await page.locator('button[type=submit]').click()
    await page.getByText('Teste local', { exact: true }).first().waitFor()
    await page.getByRole('button', { name: /Ativar tema/ }).click()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    if (process.env.SCREENSHOT_DIR) {
      await page.screenshot({ path: process.env.SCREENSHOT_DIR + '/painel-' + width + '.png', fullPage: true })
    }
    await page.route('**/api/health*', route => route.abort(), { times: 1 })
    await page.reload()
    await page.getByText('Tentar novamente').click()
    await page.getByText('API conectada').waitFor()
    assert.deepEqual(errors, [])
    await page.close()
    console.log(width, 'px OK')
  }
} finally {
  await browser?.close()
  await server.close()
}
