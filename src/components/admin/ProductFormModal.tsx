import { useEffect, useState, type FormEvent } from 'react'
import clsx from 'clsx'
import { Check, CircleAlert, Image as ImageIcon, Plus, ShoppingBag, X } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { CATEGORY_ORDER, type CategoryId } from '../../data/products'
import { resolveImageRef } from '../../data/images'
import {
  suggestProductId,
  type CatalogProduct,
  type ContentOverrides
} from '../../lib/catalog'
import { ImagePickerModal } from './ImagePickerModal'
import { PRODUCT_ID_PATTERN, type ProductDraft } from '../../pages/admin/adminUtils'

interface ProductFieldErrors {
  id?: string
  nameAr?: string
  nameFr?: string
  price?: string
  compareAt?: string
  stock?: string
  image?: string
  general?: string
}

const SECTION_TITLE =
  'flex items-center gap-2.5 text-[13px] font-bold text-luxora-goldLight before:block before:h-px before:w-5 before:bg-luxora-gold/60'

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-start gap-1.5 text-[11.5px] font-semibold leading-5 text-luxora-danger"
    >
      <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      {message}
    </p>
  )
}

function parseClamped(raw: string, fallback: number, min: number, max: number): number {
  if (!raw.trim()) return fallback
  const num = Number(raw.replace(',', '.'))
  if (!Number.isFinite(num)) return fallback
  return Math.min(max, Math.max(min, num))
}

export function ProductFormModal({
  editingId,
  initialDraft,
  onClose
}: {
  editingId: string | null
  initialDraft: ProductDraft
  onClose: () => void
}) {
  const { lang, t, catalog, categories, saveCatalog, notify } = useStore()
  const [draft, setDraft] = useState<ProductDraft>(initialDraft)
  const [idTouched, setIdTouched] = useState(editingId !== null)
  const [errors, setErrors] = useState<ProductFieldErrors>({})
  const [picker, setPicker] = useState<'primary' | 'gallery' | null>(null)

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !picker) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, picker])

  const clearError = (key: keyof ProductDraft) => {
    setErrors((prev) => {
      switch (key) {
        case 'id':
          return { ...prev, id: undefined, general: undefined }
        case 'nameAr':
          return { ...prev, nameAr: undefined, general: undefined }
        case 'nameFr':
          return { ...prev, nameFr: undefined, general: undefined }
        case 'price':
          return { ...prev, price: undefined, compareAt: undefined, general: undefined }
        case 'compareAt':
          return { ...prev, compareAt: undefined, general: undefined }
        case 'stock':
          return { ...prev, stock: undefined, general: undefined }
        case 'image':
          return { ...prev, image: undefined, general: undefined }
        default:
          return { ...prev, general: undefined }
      }
    })
  }

  const setField = <K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }))
    clearError(key)
  }

  const handleNameFrChange = (value: string) => {
    setDraft((prev) => {
      const next = { ...prev, nameFr: value }
      if (editingId === null && !idTouched) {
        const trimmed = value.trim()
        next.id = trimmed
          ? suggestProductId(
              trimmed,
              catalog.products.map((product) => product.id)
            )
          : ''
      }
      return next
    })
    clearError('nameFr')
    if (editingId === null && !idTouched) clearError('id')
  }

  const handleIdChange = (value: string) => {
    setIdTouched(true)
    setField('id', value.toLowerCase())
  }

  const handlePickImage = (ref: string) => {
    if (picker === 'primary') {
      setDraft((prev) => ({
        ...prev,
        image: ref,
        gallery: prev.gallery.filter((item) => item !== ref)
      }))
      clearError('image')
    } else if (picker === 'gallery') {
      setDraft((prev) => {
        if (prev.image === ref || prev.gallery.includes(ref) || prev.gallery.length >= 5) {
          return prev
        }
        return { ...prev, gallery: [...prev.gallery, ref] }
      })
    }
    setPicker(null)
  }

  const removeGalleryImage = (index: number) => {
    setDraft((prev) => ({ ...prev, gallery: prev.gallery.filter((_, i) => i !== index) }))
  }

  const promoteGalleryImage = (index: number) => {
    setDraft((prev) => {
      const nextPrimary = prev.gallery[index]
      if (!nextPrimary) return prev
      const previousPrimary = prev.image
      const gallery = prev.gallery
        .map((item, i) => (i === index ? previousPrimary : item))
        .filter((item) => item && item !== nextPrimary)
      return { ...prev, image: nextPrimary, gallery }
    })
    clearError('image')
  }

  const validate = (): { nextErrors: ProductFieldErrors; product: CatalogProduct | null } => {
    const nextErrors: ProductFieldErrors = {}
    const id = draft.id.trim()
    const nameAr = draft.nameAr.trim()
    const nameFr = draft.nameFr.trim()

    if (!nameAr) nextErrors.nameAr = t.admin.products.errors.nameAr
    if (!nameFr) nextErrors.nameFr = t.admin.products.errors.nameFr
    if (!id) nextErrors.id = t.admin.products.errors.id
    else if (!PRODUCT_ID_PATTERN.test(id)) nextErrors.id = t.admin.products.errors.idFormat
    else if (catalog.products.some((product) => product.id === id && product.id !== editingId)) {
      nextErrors.id = t.admin.products.errors.idTaken
    }

    const priceValue = Number(draft.price.replace(',', '.'))
    const priceValid = draft.price.trim() !== '' && Number.isFinite(priceValue) && priceValue > 0
    const price = Math.round(priceValue)
    if (!priceValid) nextErrors.price = t.admin.products.errors.price

    let compareAt: number | undefined
    const compareRaw = draft.compareAt.trim()
    if (compareRaw) {
      const compareValue = Number(compareRaw.replace(',', '.'))
      const compareRounded = Math.round(compareValue)
      if (!Number.isFinite(compareValue) || compareRounded <= 0) {
        nextErrors.compareAt = t.admin.products.errors.compare
      } else if (priceValid && compareRounded <= price) {
        nextErrors.compareAt = t.admin.products.errors.compare
      } else {
        compareAt = compareRounded
      }
    }

    const stockRaw = draft.stock.trim()
    const stockValue = Number(stockRaw)
    if (!stockRaw || !Number.isInteger(stockValue) || stockValue < 0) {
      nextErrors.stock = t.admin.products.errors.stock
    }
    if (!draft.image) nextErrors.image = t.admin.products.errors.image

    if (Object.keys(nextErrors).length > 0) return { nextErrors, product: null }

    const rating = Math.round(parseClamped(draft.rating, 4.8, 0, 5) * 10) / 10
    const reviews = Math.floor(parseClamped(draft.reviews, 0, 0, 10_000_000))
    const sold = Math.floor(parseClamped(draft.sold, 0, 0, 10_000_000))
    const popularity = Math.floor(parseClamped(draft.popularity, 50, 0, 1_000_000))
    const newest = Math.floor(parseClamped(draft.newest, 0, 0, 1_000_000))

    const sizes = Array.from(
      new Set(
        draft.sizes
          .split(/[,،]/)
          .map((size) => size.trim())
          .filter(Boolean)
      )
    ).slice(0, 12)

    const arLines = draft.detailsAr.split(/\r?\n/).map((line) => line.trim())
    const frLines = draft.detailsFr.split(/\r?\n/).map((line) => line.trim())
    const details = Array.from({ length: Math.max(arLines.length, frLines.length) }, (_, index) => ({
      ar: arLines[index] ?? '',
      fr: frLines[index] ?? ''
    }))
      .filter((detail) => detail.ar || detail.fr)
      .slice(0, 12)

    const gallery = [draft.image, ...draft.gallery.filter((ref) => ref && ref !== draft.image)].filter(
      (ref, index, all) => all.indexOf(ref) === index
    )

    const product: CatalogProduct = {
      id,
      name: { ar: nameAr, fr: nameFr },
      category: draft.category,
      price,
      rating,
      reviews,
      sold,
      stock: stockValue,
      popularity,
      newest,
      image: draft.image,
      gallery,
      short: { ar: draft.shortAr.trim(), fr: draft.shortFr.trim() },
      description: { ar: draft.descAr.trim(), fr: draft.descFr.trim() },
      details
    }
    if (compareAt !== undefined) product.compareAt = compareAt
    if (draft.badge) product.badge = draft.badge
    if (sizes.length > 0) product.sizes = sizes
    if (draft.featured) product.featured = true
    return { nextErrors, product }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const { nextErrors, product } = validate()
    if (!product) {
      setErrors(nextErrors)
      return
    }
    const exists = editingId !== null
    const nextProducts = exists
      ? catalog.products.map((item) => (item.id === editingId ? product : item))
      : [...catalog.products, product]
    const nextCatalog = { ...catalog, products: nextProducts }
    const nextContent: ContentOverrides | undefined = catalog.content
    if (nextContent) nextCatalog.content = nextContent
    const ok = saveCatalog(nextCatalog)
    if (!ok) {
      setErrors({ general: t.admin.products.errors.general })
      return
    }
    notify(exists ? t.admin.products.savedEdit : t.admin.products.savedNew)
    onClose()
  }

  const inputClass = (hasError: boolean) => clsx('field', hasError && 'field-error')

  return (
    <>
      <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6" role="presentation">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-form-title"
          data-testid="product-modal"
          className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-[1.75rem] border border-luxora-gold/25 bg-[#100e12] shadow-modal"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gold-sheen text-luxora-black">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <h2 id="product-form-title" className="truncate text-base font-bold text-luxora-cream sm:text-lg">
                {editingId ? t.admin.products.editTitle : t.admin.products.newTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.admin.common.close}
              data-testid="product-close"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-luxora-cream/75 transition hover:border-luxora-gold/40 hover:text-luxora-goldLight"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate data-testid="admin-product-form" className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 space-y-7 overflow-y-auto px-4 py-5 sm:px-6">
              {errors.general ? (
                <p
                  role="alert"
                  data-testid="product-form-general-error"
                  className="flex items-start gap-2 rounded-xl border border-luxora-danger/35 bg-luxora-danger/[0.08] px-3.5 py-3 text-xs font-semibold leading-6 text-luxora-danger"
                >
                  <CircleAlert className="mt-1 h-3.5 w-3.5 shrink-0" />
                  {errors.general}
                </p>
              ) : null}

              {/* Identity */}
              <section>
                <h3 className={SECTION_TITLE}>{t.admin.products.sections.identity}</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="product-name-ar" className="field-label">
                      {t.admin.products.nameAr}
                    </label>
                    <input
                      id="product-name-ar"
                      type="text"
                      dir="rtl"
                      data-testid="product-name-ar"
                      value={draft.nameAr}
                      onChange={(event) => setField('nameAr', event.target.value)}
                      placeholder="مثال: طقم الياسمين الذهبي"
                      autoComplete="off"
                      className={inputClass(!!errors.nameAr)}
                      aria-invalid={!!errors.nameAr || undefined}
                      aria-describedby={errors.nameAr ? 'error-name-ar' : undefined}
                    />
                    <FieldError id="error-name-ar" message={errors.nameAr} />
                  </div>
                  <div>
                    <label htmlFor="product-name-fr" className="field-label">
                      {t.admin.products.nameFr}
                    </label>
                    <input
                      id="product-name-fr"
                      type="text"
                      dir="ltr"
                      data-testid="product-name-fr"
                      value={draft.nameFr}
                      onChange={(event) => handleNameFrChange(event.target.value)}
                      placeholder="Ex. : Set Jasmin Doré"
                      autoComplete="off"
                      className={inputClass(!!errors.nameFr)}
                      aria-invalid={!!errors.nameFr || undefined}
                      aria-describedby={errors.nameFr ? 'error-name-fr' : undefined}
                    />
                    <FieldError id="error-name-fr" message={errors.nameFr} />
                  </div>
                  <div>
                    <label htmlFor="product-id" className="field-label">
                      {t.admin.products.id}
                    </label>
                    <input
                      id="product-id"
                      type="text"
                      dir="ltr"
                      data-testid="product-id"
                      value={draft.id}
                      onChange={(event) => handleIdChange(event.target.value)}
                      disabled={editingId !== null}
                      placeholder="set-jasmin-dore"
                      autoComplete="off"
                      spellCheck={false}
                      maxLength={80}
                      className={clsx(
                        inputClass(!!errors.id),
                        'num text-start disabled:cursor-not-allowed disabled:opacity-60'
                      )}
                      aria-invalid={!!errors.id || undefined}
                      aria-describedby={errors.id ? 'error-id product-id-hint' : 'product-id-hint'}
                    />
                    <FieldError id="error-id" message={errors.id} />
                    <p id="product-id-hint" className="mt-1.5 text-[11px] leading-5 text-luxora-muted/80">
                      {t.admin.products.idHint}
                    </p>
                  </div>
                  <div>
                    <label htmlFor="product-category" className="field-label">
                      {t.admin.products.category}
                    </label>
                    <select
                      id="product-category"
                      data-testid="product-category"
                      value={draft.category}
                      onChange={(event) => setField('category', event.target.value as CategoryId)}
                      className="field"
                    >
                      {CATEGORY_ORDER.map((categoryId) => {
                        const category = categories.find((item) => item.id === categoryId)
                        return (
                          <option key={categoryId} value={categoryId}>
                            {category ? category.name[lang] : t.cat[categoryId]}
                          </option>
                        )
                      })}
                    </select>
                  </div>
                </div>
              </section>

              {/* Pricing & stock */}
              <section>
                <h3 className={SECTION_TITLE}>{t.admin.products.sections.pricing}</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label htmlFor="product-price" className="field-label">
                      {t.admin.products.price}
                    </label>
                    <input
                      id="product-price"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="any"
                      dir="ltr"
                      data-testid="product-price"
                      value={draft.price}
                      onChange={(event) => setField('price', event.target.value)}
                      placeholder="8900"
                      className={clsx(inputClass(!!errors.price), 'num text-start')}
                      aria-invalid={!!errors.price || undefined}
                      aria-describedby={errors.price ? 'error-price' : undefined}
                    />
                    <FieldError id="error-price" message={errors.price} />
                  </div>
                  <div>
                    <label htmlFor="product-compare-at" className="field-label">
                      {t.admin.products.compareAt}
                    </label>
                    <input
                      id="product-compare-at"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="any"
                      dir="ltr"
                      data-testid="product-compare-at"
                      value={draft.compareAt}
                      onChange={(event) => setField('compareAt', event.target.value)}
                      placeholder="11900"
                      className={clsx(inputClass(!!errors.compareAt), 'num text-start')}
                      aria-invalid={!!errors.compareAt || undefined}
                      aria-describedby={errors.compareAt ? 'error-compare' : 'product-compare-hint'}
                    />
                    <FieldError id="error-compare" message={errors.compareAt} />
                    <p id="product-compare-hint" className="mt-1.5 text-[11px] leading-5 text-luxora-muted/80">
                      {t.admin.products.compareHint}
                    </p>
                  </div>
                  <div>
                    <label htmlFor="product-stock" className="field-label">
                      {t.admin.products.stock}
                    </label>
                    <input
                      id="product-stock"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      dir="ltr"
                      data-testid="product-stock"
                      value={draft.stock}
                      onChange={(event) => setField('stock', event.target.value)}
                      placeholder="5"
                      className={clsx(inputClass(!!errors.stock), 'num text-start')}
                      aria-invalid={!!errors.stock || undefined}
                      aria-describedby={errors.stock ? 'error-stock' : undefined}
                    />
                    <FieldError id="error-stock" message={errors.stock} />
                  </div>
                  <div>
                    <label htmlFor="product-badge" className="field-label">
                      {t.admin.products.badge}
                    </label>
                    <select
                      id="product-badge"
                      data-testid="product-badge"
                      value={draft.badge}
                      onChange={(event) => setField('badge', event.target.value as ProductDraft['badge'])}
                      className="field"
                    >
                      <option value="">{t.admin.products.badgeNone}</option>
                      <option value="best">{t.admin.products.badgeBest}</option>
                      <option value="new">{t.admin.products.badgeNew}</option>
                      <option value="luxe">{t.admin.products.badgeLuxe}</option>
                    </select>
                  </div>
                </div>
                <label
                  htmlFor="product-featured"
                  className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3.5"
                >
                  <input
                    id="product-featured"
                    type="checkbox"
                    data-testid="product-featured"
                    checked={draft.featured}
                    onChange={(event) => setField('featured', event.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#d4af37]"
                  />
                  <span>
                    <span className="block text-[13px] font-semibold text-luxora-cream">
                      {t.admin.products.featured}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-5 text-luxora-muted">
                      {t.admin.products.featuredHint}
                    </span>
                  </span>
                </label>
              </section>

              {/* Media */}
              <section>
                <h3 className={SECTION_TITLE}>{t.admin.products.sections.media}</h3>
                <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,240px)_minmax(0,1fr)]">
                  <div>
                    <p className="field-label">{t.admin.products.image}</p>
                    <div className="flex items-start gap-3">
                      <div
                        data-testid="product-primary-preview"
                        className={clsx(
                          'flex h-28 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border bg-[#e9dfcf]',
                          errors.image ? 'border-luxora-danger/60' : 'border-luxora-gold/25'
                        )}
                      >
                        {draft.image ? (
                          <img
                            src={resolveImageRef(draft.image)}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="h-6 w-6 text-luxora-black/35" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <button
                          type="button"
                          data-testid="product-pick-primary"
                          onClick={() => setPicker('primary')}
                          className="btn-outline-gold btn-sm h-9"
                        >
                          <ImageIcon className="h-4 w-4" />
                          {t.admin.products.pickerTitle}
                        </button>
                        <p className="mt-2 max-w-[220px] text-[11px] leading-5 text-luxora-muted">
                          {t.admin.products.imageHint}
                        </p>
                      </div>
                    </div>
                    <FieldError id="error-image" message={errors.image} />
                  </div>

                  <div className="min-w-0">
                    <p className="field-label">{t.admin.products.gallery}</p>
                    {draft.gallery.length > 0 ? (
                      <div className="flex flex-wrap gap-2.5">
                        {draft.gallery.map((ref, index) => (
                          <div
                            key={`${ref.slice(0, 24)}-${index}`}
                            data-testid={`gallery-item-${index}`}
                            className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl border border-luxora-gold/20 bg-[#e9dfcf]"
                          >
                            <img src={resolveImageRef(ref)} alt="" className="h-full w-full object-cover" />
                            <button
                              type="button"
                              data-testid={`gallery-remove-${index}`}
                              onClick={() => removeGalleryImage(index)}
                              aria-label={t.admin.products.remove}
                              title={t.admin.products.remove}
                              className="absolute end-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur transition hover:bg-luxora-danger"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              data-testid={`gallery-primary-${index}`}
                              onClick={() => promoteGalleryImage(index)}
                              title={t.admin.products.setPrimary}
                              className="absolute inset-x-1 bottom-1 truncate rounded-lg bg-black/70 px-1.5 py-1 text-[9.5px] font-bold text-white backdrop-blur transition hover:bg-luxora-gold hover:text-luxora-black"
                            >
                              {t.admin.products.setPrimary}
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                      {draft.gallery.length < 5 ? (
                        <button
                          type="button"
                          data-testid="product-add-gallery"
                          onClick={() => setPicker('gallery')}
                          className="btn-outline-gold btn-sm h-9"
                        >
                          <Plus className="h-4 w-4" />
                          {t.admin.products.addGallery}
                        </button>
                      ) : null}
                      <p className="text-[11px] leading-5 text-luxora-muted">
                        {t.admin.products.galleryHint}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Rating, sizes & merchandising figures */}
              <section>
                <h3 className={SECTION_TITLE}>{t.admin.products.sections.stats}</h3>
                <div className="mt-4">
                  <label htmlFor="product-sizes" className="field-label">
                    {t.admin.products.sizes}
                  </label>
                  <input
                    id="product-sizes"
                    type="text"
                    dir="ltr"
                    data-testid="product-sizes"
                    value={draft.sizes}
                    onChange={(event) => setField('sizes', event.target.value)}
                    placeholder="52, 54, 56, 58"
                    autoComplete="off"
                    className="field num text-start"
                    aria-describedby="product-sizes-hint"
                  />
                  <p id="product-sizes-hint" className="mt-1.5 text-[11px] leading-5 text-luxora-muted/80">
                    {t.admin.products.sizesHint}
                  </p>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                  <div>
                    <label htmlFor="product-rating" className="field-label">
                      {t.admin.products.rating}
                    </label>
                    <input
                      id="product-rating"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      max={5}
                      step={0.1}
                      dir="ltr"
                      data-testid="product-rating"
                      value={draft.rating}
                      onChange={(event) => setField('rating', event.target.value)}
                      className="field num text-start"
                    />
                  </div>
                  <div>
                    <label htmlFor="product-reviews" className="field-label">
                      {t.admin.products.reviews}
                    </label>
                    <input
                      id="product-reviews"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      dir="ltr"
                      data-testid="product-reviews"
                      value={draft.reviews}
                      onChange={(event) => setField('reviews', event.target.value)}
                      className="field num text-start"
                    />
                  </div>
                  <div>
                    <label htmlFor="product-sold" className="field-label">
                      {t.admin.products.sold}
                    </label>
                    <input
                      id="product-sold"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      dir="ltr"
                      data-testid="product-sold"
                      value={draft.sold}
                      onChange={(event) => setField('sold', event.target.value)}
                      className="field num text-start"
                    />
                  </div>
                  <div>
                    <label htmlFor="product-popularity" className="field-label">
                      {t.admin.products.popularity}
                    </label>
                    <input
                      id="product-popularity"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      dir="ltr"
                      data-testid="product-popularity"
                      value={draft.popularity}
                      onChange={(event) => setField('popularity', event.target.value)}
                      className="field num text-start"
                    />
                  </div>
                  <div>
                    <label htmlFor="product-newest" className="field-label">
                      {t.admin.products.newest}
                    </label>
                    <input
                      id="product-newest"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      dir="ltr"
                      data-testid="product-newest"
                      value={draft.newest}
                      onChange={(event) => setField('newest', event.target.value)}
                      className="field num text-start"
                    />
                  </div>
                </div>
              </section>

              {/* Descriptions & details */}
              <section>
                <h3 className={SECTION_TITLE}>{t.admin.products.sections.texts}</h3>
                <div className="mt-4 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="product-short-ar" className="field-label">
                        {t.admin.products.shortAr}
                      </label>
                      <input
                        id="product-short-ar"
                        type="text"
                        dir="rtl"
                        data-testid="product-short-ar"
                        value={draft.shortAr}
                        onChange={(event) => setField('shortAr', event.target.value)}
                        autoComplete="off"
                        className="field"
                      />
                    </div>
                    <div>
                      <label htmlFor="product-short-fr" className="field-label">
                        {t.admin.products.shortFr}
                      </label>
                      <input
                        id="product-short-fr"
                        type="text"
                        dir="ltr"
                        data-testid="product-short-fr"
                        value={draft.shortFr}
                        onChange={(event) => setField('shortFr', event.target.value)}
                        autoComplete="off"
                        className="field"
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="product-desc-ar" className="field-label">
                        {t.admin.products.descAr}
                      </label>
                      <textarea
                        id="product-desc-ar"
                        dir="rtl"
                        rows={3}
                        data-testid="product-desc-ar"
                        value={draft.descAr}
                        onChange={(event) => setField('descAr', event.target.value)}
                        className="field min-h-[96px] resize-y leading-7"
                      />
                    </div>
                    <div>
                      <label htmlFor="product-desc-fr" className="field-label">
                        {t.admin.products.descFr}
                      </label>
                      <textarea
                        id="product-desc-fr"
                        dir="ltr"
                        rows={3}
                        data-testid="product-desc-fr"
                        value={draft.descFr}
                        onChange={(event) => setField('descFr', event.target.value)}
                        className="field min-h-[96px] resize-y leading-7"
                      />
                    </div>
                  </div>
                  <div>
                    <p className="mb-1.5 text-[11px] leading-5 text-luxora-muted">
                      {t.admin.products.detailsHint}
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="product-details-ar" className="field-label">
                          {t.admin.products.detailsAr}
                        </label>
                        <textarea
                          id="product-details-ar"
                          dir="rtl"
                          rows={4}
                          data-testid="product-details-ar"
                          value={draft.detailsAr}
                          onChange={(event) => setField('detailsAr', event.target.value)}
                          className="field min-h-[112px] resize-y leading-7"
                        />
                      </div>
                      <div>
                        <label htmlFor="product-details-fr" className="field-label">
                          {t.admin.products.detailsFr}
                        </label>
                        <textarea
                          id="product-details-fr"
                          dir="ltr"
                          rows={4}
                          data-testid="product-details-fr"
                          value={draft.detailsFr}
                          onChange={(event) => setField('detailsFr', event.target.value)}
                          className="field min-h-[112px] resize-y leading-7"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-white/[0.07] bg-[#0d0b0f] px-4 py-4 sm:flex-row sm:justify-end sm:px-6">
              <button type="button" onClick={onClose} data-testid="product-cancel" className="btn-ghost-cream btn-md">
                {t.admin.common.cancel}
              </button>
              <button type="submit" data-testid="product-save" className="btn-gold btn-shine btn-md">
                <Check className="h-4 w-4" />
                {editingId ? t.admin.products.saveEdit : t.admin.products.saveNew}
              </button>
            </div>
          </form>
        </div>
      </div>

      {picker ? (
        <ImagePickerModal mode={picker} onSelect={handlePickImage} onClose={() => setPicker(null)} />
      ) : null}
    </>
  )
}
