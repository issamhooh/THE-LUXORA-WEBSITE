import { STORE_CONFIG, whatsappUrl } from '../config'
import type { Lang } from '../i18n'
import { findWilaya, wilayaLabel } from '../data/wilayas'
import { formatPrice, normalizeAlgerianMobile } from './format'
import { deliveryEstimate, shippingFee, type DeliveryMethod, type PaymentMethod } from './shipping'
import { getProduct, type Localized } from '../data/products'

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'

export interface CartLine {
  productId: string
  size?: string
  qty: number
}

export interface OrderLine {
  productId: string
  name: Localized
  size?: string
  price: number
  qty: number
  image: string
}

export interface CustomerInfo {
  fullName: string
  phone: string
  wilayaCode: number
  commune: string
  address: string
  note?: string
}

export interface OrderDraft {
  items: CartLine[]
  customer: CustomerInfo
  deliveryMethod: DeliveryMethod
  paymentMethod: PaymentMethod
}

export interface Order {
  number: string
  createdAt: string
  status: OrderStatus
  items: OrderLine[]
  subtotal: number
  shipping: number
  total: number
  deliveryMethod: DeliveryMethod
  paymentMethod: PaymentMethod
  customer: CustomerInfo
  remoteForwarded?: boolean
}

export function orderLineTotal(line: Pick<OrderLine, 'price' | 'qty'>): number {
  return line.price * line.qty
}

function pad(value: number, len = 2): string {
  return String(value).padStart(len, '0')
}

function randomDigits(count: number): string {
  const max = 10 ** count
  try {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const buf = new Uint32Array(1)
      crypto.getRandomValues(buf)
      return String(buf[0] % max).padStart(count, '0')
    }
  } catch {
    // fall through to Math.random
  }
  return String(Math.floor(Math.random() * max)).padStart(count, '0')
}

export function generateOrderNumber(existing: string[] = []): string {
  const now = new Date()
  const datePart = `${pad(now.getFullYear() % 100)}${pad(now.getMonth() + 1)}${pad(now.getDate())}`
  for (let i = 0; i < 12; i++) {
    const candidate = `LX-${datePart}-${randomDigits(4)}`
    if (!existing.includes(candidate)) return candidate
  }
  return `LX-${datePart}-${randomDigits(6)}`
}

export function buildOrder(draft: OrderDraft, existingNumbers: string[] = []): Order {
  const items: OrderLine[] = draft.items.flatMap((line) => {
    const product = getProduct(line.productId)
    if (!product) return []
    return [
      {
        productId: product.id,
        name: product.name,
        size: line.size,
        price: product.price,
        qty: Math.max(1, Math.floor(line.qty)),
        image: product.image
      }
    ]
  })
  const subtotal = items.reduce((sum, line) => sum + orderLineTotal(line), 0)
  const shipping = shippingFee(draft.customer.wilayaCode, draft.deliveryMethod, subtotal)
  const number = generateOrderNumber(existingNumbers)
  const total = subtotal + shipping
  return {
    number,
    createdAt: new Date().toISOString(),
    status: 'pending',
    items,
    subtotal,
    shipping,
    total,
    deliveryMethod: draft.deliveryMethod,
    paymentMethod: draft.paymentMethod,
    customer: {
      ...draft.customer,
      fullName: draft.customer.fullName.trim(),
      phone: normalizeAlgerianMobile(draft.customer.phone),
      commune: draft.customer.commune.trim(),
      address: draft.customer.address.trim(),
      note: draft.customer.note?.trim() || undefined
    }
  }
}

export function isValidStoredOrder(value: unknown): value is Order {
  if (!value || typeof value !== 'object') return false
  const order = value as Partial<Order>
  return (
    typeof order.number === 'string' &&
    typeof order.createdAt === 'string' &&
    Array.isArray(order.items) &&
    typeof order.total === 'number' &&
    !!order.customer &&
    typeof order.customer.phone === 'string'
  )
}

export function buildOrderMessage(order: Order, lang: Lang): string {
  const ar = lang === 'ar'
  const wilaya = findWilaya(order.customer.wilayaCode)
  const wilayaText = ar
    ? wilayaLabel(order.customer.wilayaCode, 'ar')
    : wilaya
      ? `${String(wilaya.code).padStart(2, '0')} - ${wilaya.fr}`
      : String(order.customer.wilayaCode)
  const deliveryLabel = order.deliveryMethod === 'home' ? (ar ? 'توصيل إلى المنزل' : 'Livraison à domicile') : ar ? 'مكتب التوصيل' : 'Bureau de livraison'
  const paymentLabel = order.paymentMethod === 'cod' ? (ar ? 'الدفع عند الاستلام' : 'Paiement à la livraison') : ar ? 'تحويل بريدي / بنكي' : 'Virement postal / bancaire'
  const lines = order.items.map((item) => {
    const name = ar ? item.name.ar : item.name.fr
    const size = item.size ? ` (${item.size})` : ''
    return `• ${name}${size} × ${item.qty} — ${formatPrice(orderLineTotal(item), lang)}`
  })

  if (ar) {
    return [
      '✨ *طلب جديد — THE LUXORA*',
      `🔖 رقم الطلب: ${order.number}`,
      '',
      `👤 الاسم: ${order.customer.fullName}`,
      `📞 الهاتف: ${order.customer.phone}`,
      `📍 الولاية: ${wilayaText}`,
      `🏠 البلدية: ${order.customer.commune}`,
      `📌 العنوان: ${order.customer.address}`,
      `🚚 التوصيل: ${deliveryLabel} (${deliveryEstimate(order.customer.wilayaCode, 'ar')})`,
      `💳 الدفع: ${paymentLabel}`,
      '',
      '🛍️ *القطع المطلوبة:*',
      ...lines,
      '',
      `المجموع الفرعي: ${formatPrice(order.subtotal, 'ar')}`,
      `التوصيل: ${order.shipping === 0 ? 'مجاني 🎁' : formatPrice(order.shipping, 'ar')}`,
      `*الإجمالي: ${formatPrice(order.total, 'ar')}*`,
      ...(order.customer.note ? ['', `📝 ملاحظات: ${order.customer.note}`] : []),
      '',
      'شكراً لثقتكم بـ THE LUXORA 🤍'
    ].join('\n')
  }

  return [
    '✨ *Nouvelle commande — THE LUXORA*',
    `🔖 Numéro : ${order.number}`,
    '',
    `👤 Nom : ${order.customer.fullName}`,
    `📞 Téléphone : ${order.customer.phone}`,
    `📍 Wilaya : ${wilayaText}`,
    `🏠 Commune : ${order.customer.commune}`,
    `📌 Adresse : ${order.customer.address}`,
    `🚚 Livraison : ${deliveryLabel} (${deliveryEstimate(order.customer.wilayaCode, 'fr')})`,
    `💳 Paiement : ${paymentLabel}`,
    '',
    '🛍️ *Articles commandés :*',
    ...lines,
    '',
    `Sous-total : ${formatPrice(order.subtotal, 'fr')}`,
    `Livraison : ${order.shipping === 0 ? 'offerte 🎁' : formatPrice(order.shipping, 'fr')}`,
    `*Total : ${formatPrice(order.total, 'fr')}*`,
    ...(order.customer.note ? ['', `📝 Notes : ${order.customer.note}`] : []),
    '',
    'Merci pour votre confiance — THE LUXORA 🤍'
  ].join('\n')
}

export function orderWhatsAppLink(order: Order, lang: Lang): string | null {
  return whatsappUrl(buildOrderMessage(order, lang))
}

/**
 * Sends the order to an optional webhook (Google Apps Script, Formspree, Make, n8n…).
 * Uses a text/plain body and no-cors so simple server endpoints work without CORS setup.
 */
export async function forwardOrder(order: Order): Promise<boolean> {
  const url = STORE_CONFIG.orderWebhookUrl
  if (!url) return false
  try {
    await fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ type: 'luxora.order', source: 'website', order }),
      keepalive: true
    })
    return true
  } catch {
    return false
  }
}

export function orderStatusLabel(status: OrderStatus, labels: Record<OrderStatus, string>): string {
  return labels[status] ?? status
}
