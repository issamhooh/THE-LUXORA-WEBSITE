import { toImageRef } from '../../data/images'
import type { Product, ProductBadge, CategoryId } from '../../data/products'
import type { CatalogSource, ContentOverrides, OfferCopyFields } from '../../lib/catalog'

export interface ProductDraft {
  id: string
  nameAr: string
  nameFr: string
  category: CategoryId
  price: string
  compareAt: string
  stock: string
  badge: '' | ProductBadge
  featured: boolean
  sizes: string
  rating: string
  reviews: string
  sold: string
  popularity: string
  newest: string
  /** Canonical image reference: library key, https URL or uploaded data URL. */
  image: string
  /** Extra gallery references, excluding the primary image. */
  gallery: string[]
  shortAr: string
  shortFr: string
  descAr: string
  descFr: string
  detailsAr: string
  detailsFr: string
}

export interface ContentDraft {
  announceAr: string
  announceFr: string
  ar: OfferCopyFields
  fr: OfferCopyFields
}

export function offerToFields(fields?: Partial<OfferCopyFields>): OfferCopyFields {
  return {
    title: fields?.title ?? '',
    text: fields?.text ?? '',
    point1: fields?.point1 ?? '',
    point2: fields?.point2 ?? '',
    point3: fields?.point3 ?? ''
  }
}

export function contentToDraft(content?: ContentOverrides): ContentDraft {
  return {
    announceAr: (content?.announce?.ar ?? []).join('\n'),
    announceFr: (content?.announce?.fr ?? []).join('\n'),
    ar: offerToFields(content?.offer?.ar),
    fr: offerToFields(content?.offer?.fr)
  }
}

function detailsToLines(details: Product['details'], key: 'ar' | 'fr'): string {
  let last = -1
  details.forEach((detail, index) => {
    if (detail[key] || detail[key === 'ar' ? 'fr' : 'ar']) last = index
  })
  if (last < 0) return ''
  return details
    .slice(0, last + 1)
    .map((detail) => detail[key])
    .join('\n')
}

/** Converts a hydrated storefront product into editable admin draft fields. */
export function productToDraft(product: Product): ProductDraft {
  const image = toImageRef(product.image)
  const gallery: string[] = []
  for (const ref of product.gallery.map(toImageRef)) {
    if (ref && ref !== image && !gallery.includes(ref)) gallery.push(ref)
  }
  return {
    id: product.id,
    nameAr: product.name.ar,
    nameFr: product.name.fr,
    category: product.category,
    price: String(product.price),
    compareAt: product.compareAt ? String(product.compareAt) : '',
    stock: String(product.stock),
    badge: product.badge ?? '',
    featured: !!product.featured,
    sizes: (product.sizes ?? []).join(', '),
    rating: String(product.rating),
    reviews: String(product.reviews),
    sold: String(product.sold),
    popularity: String(product.popularity),
    newest: String(product.newest),
    image,
    gallery: gallery.slice(0, 5),
    shortAr: product.short.ar,
    shortFr: product.short.fr,
    descAr: product.description.ar,
    descFr: product.description.fr,
    detailsAr: detailsToLines(product.details, 'ar'),
    detailsFr: detailsToLines(product.details, 'fr')
  }
}

export function createBlankDraft(): ProductDraft {
  return {
    id: '',
    nameAr: '',
    nameFr: '',
    category: 'sets',
    price: '',
    compareAt: '',
    stock: '5',
    badge: '',
    featured: false,
    sizes: '',
    rating: '4.9',
    reviews: '0',
    sold: '0',
    popularity: '50',
    newest: '0',
    image: '',
    gallery: [],
    shortAr: '',
    shortFr: '',
    descAr: '',
    descFr: '',
    detailsAr: '',
    detailsFr: ''
  }
}

export const PRODUCT_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const SOURCE_CHIP: Record<CatalogSource, string> = {
  builtin: 'border-white/15 bg-white/[0.06] text-luxora-cream/80',
  published: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
  local: 'border-luxora-gold/35 bg-luxora-gold/10 text-luxora-goldLight'
}
