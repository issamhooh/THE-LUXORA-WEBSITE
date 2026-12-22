const env = import.meta.env

/** Convert a local or international Algerian number into wa.me digits (213...). */
export function normalizePhone(raw: string): string {
  let digits = (raw || '').replace(/\D/g, '')
  if (!digits) return ''
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (digits.startsWith('0')) digits = `213${digits.slice(1)}`
  else if ((digits.startsWith('5') || digits.startsWith('6') || digits.startsWith('7')) && digits.length === 9) {
    digits = `213${digits}`
  }
  return digits.length >= 10 ? digits : ''
}

export const STORE_CONFIG = {
  name: 'THE LUXORA',
  /** Optional at build time: VITE_STORE_WHATSAPP=2135XXXXXXXX */
  whatsappNumber: normalizePhone((env.VITE_STORE_WHATSAPP as string | undefined) ?? ''),
  /** Optional JSON order webhook: VITE_ORDER_WEBHOOK_URL=https://... */
  orderWebhookUrl: ((env.VITE_ORDER_WEBHOOK_URL as string | undefined) ?? '').trim(),
  instagram: ((env.VITE_STORE_INSTAGRAM as string | undefined) ?? '').trim(),
  email: ((env.VITE_STORE_EMAIL as string | undefined) ?? '').trim()
}

/** Builds a wa.me link when the store WhatsApp number is configured. */
export function whatsappUrl(text: string): string | null {
  if (!STORE_CONFIG.whatsappNumber) return null
  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`
}
