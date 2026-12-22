import { IMAGE_LIBRARY, resolveImageRef, toImageRef } from '../data/images'
import {
  PRODUCTS,
  isCategoryId,
  type CategoryId,
  type Localized,
  type Product,
  type ProductBadge
} from '../data/products'
import type { Copy, Lang } from '../i18n'

/** A catalog product stores image references (library keys, URLs or data URLs), never hashed asset URLs. */
export interface CatalogProduct {
  id: string
  name: Localized
  category: CategoryId
  price: number
  compareAt?: number
  badge?: ProductBadge
  rating: number
  reviews: number
  sold: number
  stock: number
  popularity: number
  newest: number
  sizes?: string[]
  image: string
  gallery: string[]
  short: Localized
  description: Localized
  details: Localized[]
  featured?: boolean
}

export interface OfferCopyFields {
  title: string
  text: string
  point1: string
  point2: string
  point3: string
}

export interface ContentOverrides {
  announce?: { ar?: string[]; fr?: string[] }
  offer?: { ar?: Partial<OfferCopyFields>; fr?: Partial<OfferCopyFields> }
}

export interface CatalogData {
  version: 1
  updatedAt: string
  products: CatalogProduct[]
  content?: ContentOverrides
}

export type CatalogSource = 'builtin' | 'published' | 'local'

const MAX_PRODUCTS = 300
const MAX_TEXT = 2000
const BADGES: ProductBadge[] = ['best', 'new', 'luxe']
const OFFER_KEYS: Array<keyof OfferCopyFields> = ['title', 'text', 'point1', 'point2', 'point3']

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value.trim() : fallback
}

function asNumber(value: unknown, fallback = 0): number {
  const num = Number(value)
  return Number.isFinite(num) ? num : fallback
}

function asLocalized(raw: unknown, fallbackAr = '', fallbackFr = ''): Localized {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  return {
    ar: asString(obj.ar, fallbackAr).slice(0, MAX_TEXT),
    fr: asString(obj.fr, fallbackFr).slice(0, MAX_TEXT)
  }
}

function sanitizeStrings(raw: unknown, max = 20): string[] {
  if (!Array.isArray(raw)) return []
  const seen = new Set<string>()
  const result: string[] = []
  for (const value of raw) {
    const text = asString(value).slice(0, MAX_TEXT)
    if (!text || seen.has(text)) continue
    seen.add(text)
    result.push(text)
    if (result.length >= max) break
  }
  return result
}

/** Validates and normalizes a single catalog product. Returns null when required fields are unusable. */
export function sanitizeCatalogProduct(raw: unknown): CatalogProduct | null {
  if (!raw || typeof raw !== 'object') return null
  const input = raw as Record<string, unknown>
  const id = asString(input.id).replace(/\s+/g, '-').slice(0, 80)
  const name = asLocalized(input.name)
  const category = asString(input.category)
  if (!id || !name.ar || !name.fr || !isCategoryId(category)) return null

  const price = Math.max(0, Math.round(asNumber(input.price)))
  const compareRaw = Math.round(asNumber(input.compareAt, 0))
  const compareAt = compareRaw > price ? compareRaw : undefined
  const badge = BADGES.includes(input.badge as ProductBadge) ? (input.badge as ProductBadge) : undefined
  const image = asString(input.image)
  if (!image) return null
  const galleryRaw = Array.isArray(input.gallery) ? input.gallery.map((g) => asString(g)).filter(Boolean) : []
  const gallery = [image, ...galleryRaw.filter((g) => g !== image)]

  const short = asLocalized(input.short)
  const description = asLocalized(input.description)
  const detailsRaw = Array.isArray(input.details) ? input.details : []
  const details = detailsRaw
    .map((detail) => asLocalized(detail))
    .filter((detail) => detail.ar || detail.fr)
    .slice(0, 12)

  const sizes = sanitizeStrings(input.sizes, 12)
  const stock = Math.max(0, Math.floor(asNumber(input.stock)))
  const rating = Math.min(5, Math.max(0, Math.round(asNumber(input.rating, 4.8) * 10) / 10))

  const clean: CatalogProduct = {
    id,
    name,
    category,
    price,
    rating,
    reviews: Math.max(0, Math.floor(asNumber(input.reviews))),
    sold: Math.max(0, Math.floor(asNumber(input.sold))),
    stock,
    popularity: Math.max(0, Math.floor(asNumber(input.popularity, 50))),
    newest: Math.max(0, Math.floor(asNumber(input.newest))),
    image,
    gallery,
    short,
    description,
    details
  }
  if (compareAt !== undefined) clean.compareAt = compareAt
  if (badge) clean.badge = badge
  if (sizes.length) clean.sizes = sizes
  if (input.featured === true) clean.featured = true
  return clean
}

export function sanitizeContent(raw: unknown): ContentOverrides | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const input = raw as Record<string, unknown>
  const result: ContentOverrides = {}

  const announceRaw = input.announce
  if (announceRaw && typeof announceRaw === 'object') {
    const a = announceRaw as Record<string, unknown>
    const ar = sanitizeStrings(a.ar, 8)
    const fr = sanitizeStrings(a.fr, 8)
    if (ar.length || fr.length) {
      result.announce = {}
      if (ar.length) result.announce.ar = ar
      if (fr.length) result.announce.fr = fr
    }
  }

  const offerRaw = input.offer
  if (offerRaw && typeof offerRaw === 'object') {
    const offerObj = offerRaw as Record<string, unknown>
    const offer: NonNullable<ContentOverrides['offer']> = {}
    for (const lang of ['ar', 'fr'] as const) {
      const part = offerObj[lang]
      if (!part || typeof part !== 'object') continue
      const partObj = part as Record<string, unknown>
      const clean: Partial<OfferCopyFields> = {}
      for (const key of OFFER_KEYS) {
        const value = asString(partObj[key]).slice(0, MAX_TEXT)
        if (value) clean[key] = value
      }
      if (Object.keys(clean).length) offer[lang] = clean
    }
    if (Object.keys(offer).length) result.offer = offer
  }

  return Object.keys(result).length ? result : undefined
}

export function sanitizeCatalog(raw: unknown): CatalogData | null {
  if (!raw || typeof raw !== 'object') return null
  const input = raw as Record<string, unknown>
  const listRaw = Array.isArray(input.products) ? input.products : null
  if (!listRaw) return null

  const products: CatalogProduct[] = []
  const seen = new Set<string>()
  for (const item of listRaw) {
    const clean = sanitizeCatalogProduct(item)
    if (!clean || seen.has(clean.id)) continue
    seen.add(clean.id)
    products.push(clean)
    if (products.length >= MAX_PRODUCTS) break
  }
  if (products.length === 0) return null

  const updatedAt = asString(input.updatedAt) || new Date().toISOString()
  const content = sanitizeContent(input.content)
  return content
    ? { version: 1, updatedAt, products, content }
    : { version: 1, updatedAt, products }
}

export function hydrateProduct(stored: CatalogProduct): Product {
  const image = resolveImageRef(stored.image)
  const gallery = stored.gallery.map(resolveImageRef).filter(Boolean)
  const resolvedGallery = gallery.length ? gallery : [image]
  if (resolvedGallery[0] !== image) resolvedGallery.unshift(image)
  return { ...stored, image, gallery: resolvedGallery }
}

export function dehydrateProduct(product: Product): CatalogProduct {
  const image = toImageRef(product.image)
  const gallery = product.gallery.map(toImageRef).filter((ref) => ref && ref !== image)
  return {
    ...product,
    image,
    gallery: [image, ...Array.from(new Set(gallery))]
  }
}

export function createDefaultCatalog(): CatalogData {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    products: PRODUCTS.map(dehydrateProduct)
  }
}

/** Applies editorial overrides (announcement ticker, offer banner) onto the localized dictionary. */
export function applyContentOverrides(
  base: Copy,
  content: ContentOverrides | undefined,
  lang: Lang
): Copy {
  if (!content) return base
  const announce = content.announce?.[lang]
  const offerOverride = content.offer?.[lang]
  const offerPatch: Partial<OfferCopyFields> = {}
  if (offerOverride) {
    for (const key of OFFER_KEYS) {
      const value = typeof offerOverride[key] === 'string' ? offerOverride[key]!.trim() : ''
      if (value) offerPatch[key] = value
    }
  }
  const hasAnnounce = Array.isArray(announce) && announce.length > 0
  const hasOffer = Object.keys(offerPatch).length > 0
  if (!hasAnnounce && !hasOffer) return base
  return {
    ...base,
    announce: hasAnnounce ? announce : base.announce,
    offer: hasOffer ? { ...base.offer, ...offerPatch } : base.offer
  }
}

/** Builds an unused, URL-friendly product id from a label. */
export function suggestProductId(label: string, existing: string[]): string {
  const base =
    label
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || `piece-${Date.now().toString(36)}`
  if (!existing.includes(base)) return base
  let i = 2
  while (existing.includes(`${base}-${i}`)) i += 1
  return `${base}-${i}`
}

/** Optional published catalog (public/catalog.json) fetched at runtime. Missing file is normal. */
export async function fetchPublishedCatalog(): Promise<CatalogData | null> {
  if (typeof window === 'undefined') return null
  try {
    const url = new URL('catalog.json', document.baseURI).toString()
    const res = await fetch(url, { cache: 'no-store' })
    if (!res.ok) return null
    const text = await res.text()
    if (!text.trim().startsWith('{')) return null
    return sanitizeCatalog(JSON.parse(text))
  } catch {
    return null
  }
}

export const CATALOG_IMAGE_KEYS = Object.keys(IMAGE_LIBRARY)
