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
    assert.equal(await page.locator('input, textarea').count(), 0)
    const series = page.locator('[data-set="squat-1"]')
    await page.getByRole('button', { name: 'Normal', exact: true }).click()
    const workout = page.getByRole('region', { name: 'Resumo do dia' })
    assert.equal(await workout.count(), 1)
    await workout.getByRole('link', { name: 'Começar treino' }).click()
    assert.equal(await page.evaluate(() => document.activeElement.dataset.set), 'squat-1')
    await series.click()
    await workout.getByRole('link', { name: 'Continuar treino' }).click()
    assert.equal(await page.evaluate(() => document.activeElement.dataset.set), 'squat-2')
    assert.equal(await series.getAttribute('aria-pressed'), 'true')
    const current = page.locator('[data-set][aria-current="step"]')
    assert.equal(await current.getAttribute('data-set'), 'squat-2')
    await series.click()
    assert.equal(await current.getAttribute('data-set'), 'squat-1')
    await series.click()
    const meal = page.locator('[data-meal="cafe"]')
    await meal.click()
    assert.equal(await meal.getAttribute('aria-pressed'), 'true')
    const water = page.getByTestId('water-total')
    const before = await water.innerText()
    await page.locator('[data-water="250"]').click()
    assert.notEqual(await water.innerText(), before)
    await page.getByTestId('water-undo').click()
    assert.equal(await water.innerText(), before)
    const average = page.getByTestId('sleep-average')
    const prior = await average.innerText()
    await page.locator('[data-sleep="8"]').click()
    assert.notEqual(await average.innerText(), prior)
    await page.locator('[data-question="resumo"]').click()
    await page.getByTestId('coach-response').waitFor()
    await page.getByRole('button', {name: 'Configurações', exact: true}).click()
    await page.getByText('Ver demonstração').click()
    for (let step = 0; step < 3; step++) {
      await page.locator('.setup-card .primary').click()
    }
    assert.equal(await series.getAttribute('aria-pressed'), 'true')
    await page.getByRole('button', { name: /Ativar tema/ }).click()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.evaluate(async () => {
      await Promise.all(document.getAnimations().map(animation => animation.finished))
    })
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
