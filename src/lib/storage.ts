const PREFIX = 'luxora_store_v1_'

export const STORAGE_KEYS = {
  cart: `${PREFIX}cart`,
  wishlist: `${PREFIX}wishlist`,
  orders: `${PREFIX}orders`,
  lang: `${PREFIX}lang`,
  catalog: `${PREFIX}catalog`
} as const

export function loadJSON<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as T
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

export function saveJSON(key: string, value: unknown): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be full or disabled (private mode); the UI keeps working in memory.
  }
}

export function removeStored(key: string): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(key)
  } catch {
    // Ignore unavailable storage.
  }
}
