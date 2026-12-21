import type { Lang } from '../i18n'

export function formatPrice(amount: number, lang: Lang): string {
  const value = Math.round(Number.isFinite(amount) ? amount : 0).toLocaleString('en-US')
  return `${value} ${lang === 'ar' ? 'دج' : 'DA'}`
}

export function formatPriceNumber(amount: number): string {
  return Math.round(Number.isFinite(amount) ? amount : 0).toLocaleString('en-US')
}

export function discountPercent(price: number, compareAt?: number): number {
  if (!compareAt || compareAt <= price) return 0
  return Math.round(((compareAt - price) / compareAt) * 100)
}

export function formatDate(iso: string, lang: Lang): string {
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-DZ' : 'fr-DZ', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export function formatShortDate(iso: string, lang: Lang): string {
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-DZ' : 'fr-DZ', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

/** Normalize an Algerian mobile number to 0XXXXXXXXX (9 digits after the leading zero). */
export function normalizeAlgerianMobile(raw: string): string {
  let digits = (raw || '').replace(/[\s\-().]/g, '')
  if (digits.startsWith('+213')) digits = `0${digits.slice(4)}`
  else if (digits.startsWith('00213')) digits = `0${digits.slice(5)}`
  else if (digits.startsWith('213') && digits.length === 12) digits = `0${digits.slice(3)}`
  else if ((digits.startsWith('5') || digits.startsWith('6') || digits.startsWith('7')) && digits.length === 9) {
    digits = `0${digits}`
  }
  return digits
}

export function isValidAlgerianMobile(raw: string): boolean {
  return /^0[5-7]\d{8}$/.test(normalizeAlgerianMobile(raw))
}
