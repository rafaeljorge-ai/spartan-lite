/**
 * Server-only access policy over normalized Stripe evidence.
 *
 * The integration must retrieve current subscription and paid invoice from Stripe,
 * bind the customer to the authenticated account in D1, and verify payment and
 * revocation before calling this function. Never accept this snapshot from a
 * browser or treat this policy as webhook signature verification.
 *
 * Stripe references checked 2026-12-17:
 * https://docs.stripe.com/billing/subscriptions/overview
 * https://docs.stripe.com/payments/pix/pix-automatico
 */
export interface BillingSnapshot {
  subscriptionId: string
  customerId: string
  status: string
  priceId: string
  currency: string
  interval: string
  intervalCount: number
  latestInvoiceId: string
  periodStart: number
  periodEnd: number
  cancelAtPeriodEnd: boolean
  invoice: {
    id: string
    subscriptionId: string
    customerId: string
    priceId: string
    currency: string
    status: string
    /** Internal normalized capability, not a Stripe payment_method.type literal. */
    paymentMethod: string
    periodStart: number
    periodEnd: number
    /** True after a refund, dispute or other server-side access revocation. */
    revoked: boolean
  }
}

interface BillingConfig {
  prices: { month: string; year: string }
  /** Enable only after Pix Automático eligibility is verified on the Stripe account. */
  pixAutomaticoEnabled: boolean
}

type Access = { lite: true; pro: false } | { lite: true; pro: true; expiresAt: number }

/** Unix seconds, with expiration exclusive. No grace period or free trials yet. */
export function evaluateProAccess(
  account: { customerId: string },
  snapshot: BillingSnapshot | null,
  config: BillingConfig,
  now: number,
): Access {
  const lite: Access = { lite: true, pro: false }
  if (!snapshot || !account.customerId || !Number.isSafeInteger(now) || now < 0) return lite
  const invoice = snapshot.invoice
  const expectedPrice = snapshot.interval === 'month'
    ? config.prices.month
    : snapshot.interval === 'year' ? config.prices.year : undefined
  if (
    !expectedPrice ||
    snapshot.priceId !== expectedPrice ||
    snapshot.intervalCount !== 1 ||
    snapshot.status !== 'active' ||
    snapshot.customerId !== account.customerId ||
    snapshot.currency !== 'brl' ||
    !snapshot.subscriptionId ||
    !snapshot.latestInvoiceId ||
    !Number.isSafeInteger(snapshot.periodStart) ||
    !Number.isSafeInteger(snapshot.periodEnd) ||
    snapshot.periodStart < 0 ||
    snapshot.periodStart > now ||
    snapshot.periodEnd <= now ||
    !invoice ||
    invoice.id !== snapshot.latestInvoiceId ||
    invoice.subscriptionId !== snapshot.subscriptionId ||
    invoice.customerId !== account.customerId ||
    invoice.priceId !== expectedPrice ||
    invoice.currency !== 'brl' ||
    invoice.status !== 'paid' ||
    invoice.revoked !== false ||
    invoice.periodStart !== snapshot.periodStart ||
    invoice.periodEnd !== snapshot.periodEnd ||
    !(invoice.paymentMethod === 'card' ||
      (invoice.paymentMethod === 'pix_automatico' && config.pixAutomaticoEnabled))
  ) return lite
  return { lite: true, pro: true, expiresAt: snapshot.periodEnd }
}
