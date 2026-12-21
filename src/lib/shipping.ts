import { STORE_CONFIG } from '../config'
import type { Lang } from '../i18n'

export type DeliveryMethod = 'home' | 'desk'
export type PaymentMethod = 'cod' | 'ccp'
export type ZoneId = 0 | 1 | 2 | 3 | 4

export const ZONES: Record<ZoneId, { home: number; desk: number; ar: string; fr: string }> = {
  0: { home: 400, desk: 250, ar: 'الجزائر العاصمة', fr: 'Alger' },
  1: { home: 600, desk: 350, ar: 'الشمال والوسط', fr: 'Nord & Centre' },
  2: { home: 700, desk: 400, ar: 'الهضاب والشرق', fr: 'Hauts Plateaux & Est' },
  3: { home: 800, desk: 450, ar: 'الجنوب القريب', fr: 'Sahara proche' },
  4: { home: 1000, desk: 600, ar: 'الجنوب الكبير', fr: 'Grand Sud' }
}

/** 58 wilayas, each mapped to exactly one delivery zone. */
export const WILAYA_ZONE: Record<number, ZoneId> = {
  1: 4, 2: 1, 3: 3, 4: 2, 5: 2, 6: 1, 7: 3, 8: 3, 9: 1, 10: 1,
  11: 4, 12: 2, 13: 1, 14: 2, 15: 1, 16: 0, 17: 3, 18: 1, 19: 2, 20: 2,
  21: 1, 22: 1, 23: 1, 24: 2, 25: 2, 26: 1, 27: 1, 28: 2, 29: 1, 30: 3,
  31: 1, 32: 3, 33: 4, 34: 2, 35: 1, 36: 1, 37: 4, 38: 2, 39: 3, 40: 2,
  41: 2, 42: 1, 43: 2, 44: 1, 45: 3, 46: 1, 47: 3, 48: 1, 49: 4, 50: 4,
  51: 3, 52: 4, 53: 4, 54: 4, 55: 3, 56: 4, 57: 3, 58: 3
}

export function zoneOf(wilayaCode: number | null | undefined): ZoneId | null {
  if (!wilayaCode) return null
  return WILAYA_ZONE[wilayaCode] ?? null
}

/** Shipping fee for a wilaya, delivery method and cart subtotal. Returns 0 when shipping is free. */
export function shippingFee(
  wilayaCode: number | null | undefined,
  method: DeliveryMethod,
  subtotal: number
): number {
  if (subtotal >= STORE_CONFIG.freeShippingThreshold) return 0
  const zone = zoneOf(wilayaCode)
  if (zone === null) return 0
  return ZONES[zone][method]
}

/** Raw zone fee, ignoring the free-shipping threshold (used for labels before a wilaya is picked). */
export function zoneFee(wilayaCode: number | null | undefined, method: DeliveryMethod): number | null {
  const zone = zoneOf(wilayaCode)
  if (zone === null) return null
  return ZONES[zone][method]
}

export function isFreeShipping(subtotal: number): boolean {
  return subtotal >= STORE_CONFIG.freeShippingThreshold
}

export function remainingForFreeShipping(subtotal: number): number {
  return Math.max(0, STORE_CONFIG.freeShippingThreshold - subtotal)
}

export function deliveryEstimate(wilayaCode: number | null | undefined, lang: Lang): string {
  const zone = zoneOf(wilayaCode)
  if (zone === null) return lang === 'ar' ? '24 – 72 ساعة' : '24 – 72 h'
  if (zone === 0 || zone === 1) return lang === 'ar' ? '24 – 48 ساعة' : '24 – 48 h'
  if (zone === 2) return lang === 'ar' ? '48 – 72 ساعة' : '48 – 72 h'
  return lang === 'ar' ? '3 – 5 أيام' : '3 – 5 jours'
}

export function deliveryMethodLabel(method: DeliveryMethod, lang: Lang): string {
  if (lang === 'ar') return method === 'home' ? 'توصيل إلى المنزل' : 'مكتب التوصيل'
  return method === 'home' ? 'Livraison à domicile' : 'Bureau de livraison'
}

export function paymentMethodLabel(method: PaymentMethod, lang: Lang): string {
  if (lang === 'ar') return method === 'cod' ? 'الدفع عند الاستلام' : 'تحويل بريدي / بنكي'
  return method === 'cod' ? 'Paiement à la livraison' : 'Virement postal / bancaire'
}
