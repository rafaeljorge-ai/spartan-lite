import { describe, expect, test } from 'vitest'
import { evaluateProAccess, type BillingSnapshot } from '../worker/billing'

const now = 1_800_000_000
const config = {
  prices: { month: 'price_month_fixture', year: 'price_year_fixture' },
  pixAutomaticoEnabled: false,
}
const owner = { customerId: 'cus_fixture_owner' }
const snapshot = (): BillingSnapshot => ({
  subscriptionId: 'sub_fixture',
  customerId: owner.customerId,
  status: 'active',
  priceId: config.prices.month,
  currency: 'brl',
  interval: 'month',
  intervalCount: 1,
  latestInvoiceId: 'in_fixture',
  periodStart: now - 100,
  periodEnd: now + 100,
  cancelAtPeriodEnd: false,
  invoice: {
    id: 'in_fixture',
    subscriptionId: 'sub_fixture',
    customerId: owner.customerId,
    priceId: config.prices.month,
    currency: 'brl',
    status: 'paid',
    paymentMethod: 'card',
    periodStart: now - 100,
    periodEnd: now + 100,
    revoked: false,
  },
})

const evaluate = (value: BillingSnapshot | null, time = now) =>
  evaluateProAccess(owner, value, config, time)

test('missing billing keeps Lite available without Pro', () => {
  expect(evaluate(null)).toEqual({ lite: true, pro: false })
})

test('paid matching subscription grants Pro until its paid period end', () => {
  expect(evaluate(snapshot())).toEqual({ lite: true, pro: true, expiresAt: now + 100 })
})

test('annual BRL price is configured server-side', () => {
  const value = snapshot()
  value.interval = 'year'
  value.priceId = config.prices.year
  value.invoice.priceId = config.prices.year
  expect(evaluate(value).pro).toBe(true)
})

test('scheduled cancellation preserves paid access until expiry', () => {
  const value = snapshot()
  value.cancelAtPeriodEnd = true
  expect(evaluate(value).pro).toBe(true)
  expect(evaluate(value, value.periodEnd)).toEqual({ lite: true, pro: false })
})

describe('closed access when subscription evidence is insufficient', () => {
  test.each([
    { status: 'canceled' }, { status: 'trialing' }, { status: 'past_due' },
    { status: 'unpaid' }, { status: 'incomplete' }, { status: 'paused' },
    { customerId: 'cus_other_fixture' }, { priceId: 'price_unconfigured' },
    { currency: 'usd' }, { interval: 'week' }, { intervalCount: 2 },
    { periodStart: now + 1 }, { periodEnd: now }, { periodEnd: Number.NaN },
    { latestInvoiceId: 'in_other_fixture' },
  ])('rejects subscription change %j', change => {
    expect(evaluate({ ...snapshot(), ...change }).pro).toBe(false)
  })

  test.each([
    { status: 'open' }, { status: 'void' }, { revoked: true },
    { customerId: 'cus_other_fixture' }, { subscriptionId: 'sub_other_fixture' },
    { priceId: 'price_other_fixture' }, { currency: 'usd' },
    { periodStart: now - 200 }, { periodEnd: now + 200 },
    { paymentMethod: 'pix' }, { paymentMethod: 'boleto' },
  ])('rejects invoice change %j', change => {
    const value = snapshot()
    Object.assign(value.invoice, change)
    expect(evaluate(value).pro).toBe(false)
  })
})

test('Pix Automático requires account enablement and confirmed payment', () => {
  const value = snapshot()
  value.invoice.paymentMethod = 'pix_automatico'
  expect(evaluate(value).pro).toBe(false)
  expect(evaluateProAccess(owner, value, { ...config, pixAutomaticoEnabled: true }, now).pro).toBe(true)
  value.invoice.status = 'open'
  expect(evaluateProAccess(owner, value, { ...config, pixAutomaticoEnabled: true }, now).pro).toBe(false)
})

test('missing configured prices and invalid clocks fail closed', () => {
  expect(evaluateProAccess(owner, snapshot(), { ...config, prices: { month: '', year: '' } }, now).pro).toBe(false)
  expect(evaluate(snapshot(), Number.NaN).pro).toBe(false)
})
