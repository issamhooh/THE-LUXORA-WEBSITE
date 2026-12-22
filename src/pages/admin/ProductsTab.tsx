import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { Copy, Eye, Pencil, Plus, Search, ShoppingBag, Trash2 } from 'lucide-react'
import { ConfirmDialog, type ConfirmState } from '../../components/admin/ConfirmDialog'
import { ProductFormModal } from '../../components/admin/ProductFormModal'
import { useStore } from '../../context/StoreContext'
import { CATEGORY_ORDER, type CategoryId, type Product, type ProductBadge } from '../../data/products'
import { dehydrateProduct, suggestProductId } from '../../lib/catalog'
import { formatPrice } from '../../lib/format'
import {
  createBlankDraft,
  productToDraft,
  type ProductDraft
} from './adminUtils'

const ICON_BTN =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-luxora-cream/75 transition hover:border-luxora-gold/45 hover:text-luxora-goldLight focus-visible:ring-2 focus-visible:ring-luxora-gold/60'
const DANGER_BTN =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-luxora-cream/75 transition hover:border-luxora-danger/50 hover:text-luxora-danger focus-visible:ring-2 focus-visible:ring-luxora-danger/60'

interface FormState {
  editingId: string | null
  initialDraft: ProductDraft
}

function stockClass(stock: number): string {
  if (stock <= 0) return 'border-luxora-danger/35 bg-luxora-danger/10 text-luxora-danger'
  if (stock <= 3) return 'border-amber-400/35 bg-amber-400/10 text-amber-200'
  return 'border-emerald-400/25 bg-emerald-400/[0.08] text-emerald-200'
}

export function ProductsTab() {
  const { lang, t, products, categories, catalog, saveCatalog, notify } = useStore()
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'all' | CategoryId>('all')
  const [formState, setFormState] = useState<FormState | null>(null)
  const [confirm, setConfirm] = useState<ConfirmState | null>(null)

  const categoryLabel = (id: CategoryId): string => {
    const category = categories.find((item) => item.id === id)
    return category ? category.name[lang] : t.cat[id]
  }

  const badgeLabel = (badge?: ProductBadge): string => {
    if (badge === 'best') return t.admin.products.badgeBest
    if (badge === 'new') return t.admin.products.badgeNew
    if (badge === 'luxe') return t.admin.products.badgeLuxe
    return ''
  }

  const filteredProducts = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return products.filter((product) => {
      if (categoryFilter !== 'all' && product.category !== categoryFilter) return false
      if (!needle) return true
      return (
        product.name.ar.toLowerCase().includes(needle) ||
        product.name.fr.toLowerCase().includes(needle) ||
        product.id.toLowerCase().includes(needle)
      )
    })
  }, [products, query, categoryFilter])

  const openNewProduct = () => {
    setFormState({ editingId: null, initialDraft: createBlankDraft() })
  }

  const openEditProduct = (productId: string) => {
    const product = products.find((item) => item.id === productId)
    if (!product) return
    setFormState({ editingId: product.id, initialDraft: productToDraft(product) })
  }

  const requestDeleteProduct = (product: Product) => {
    if (catalog.products.length <= 1) {
      notify(t.admin.products.lastOne)
      return
    }
    setConfirm({
      title: t.admin.products.deleteConfirm.replace('{name}', product.name[lang]),
      confirmLabel: t.admin.common.delete,
      cancelLabel: t.admin.common.cancel,
      danger: true,
      onConfirm: () => {
        const ok = saveCatalog({
          ...catalog,
          products: catalog.products.filter((item) => item.id !== product.id)
        })
        if (ok) notify(t.admin.products.deleted)
      }
    })
  }

  const handleDuplicate = (product: Product) => {
    const existingIds = catalog.products.map((item) => item.id)
    const newId = suggestProductId(`${product.id}-copie`, existingIds)
    const copy = { ...dehydrateProduct(product), id: newId }
    const ok = saveCatalog({ ...catalog, products: [...catalog.products, copy] })
    if (ok) notify(t.admin.products.duplicated)
  }

  const hasActiveFilters = query.trim() !== '' || categoryFilter !== 'all'

  return (
    <section
      data-testid="admin-products-panel"
      className="rounded-[1.75rem] border border-white/[0.08] bg-[#0d0c10]/80 p-4 shadow-modal sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-luxora-cream sm:text-xl">{t.admin.products.title}</h2>
          <p className="mt-1.5 max-w-2xl text-[12.5px] leading-6 text-luxora-muted">
            {t.admin.products.text}
          </p>
        </div>
        <button
          type="button"
          data-testid="admin-add-product"
          onClick={openNewProduct}
          className="btn-gold btn-shine btn-md w-full shrink-0 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          {t.admin.products.add}
        </button>
      </div>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-[1fr_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-luxora-gold/70" />
          <input
            type="search"
            data-testid="admin-product-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.admin.products.searchPh}
            aria-label={t.admin.common.search}
            className="field ps-11"
          />
        </div>
        <select
          data-testid="admin-product-category-filter"
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value as 'all' | CategoryId)}
          aria-label={t.admin.products.category}
          className="field sm:w-56"
        >
          <option value="all">{t.admin.common.all}</option>
          {CATEGORY_ORDER.map((categoryId) => (
            <option key={categoryId} value={categoryId}>
              {categoryLabel(categoryId)}
            </option>
          ))}
        </select>
      </div>

      <p className="mt-3 text-[11.5px] text-luxora-muted">
        <span data-testid="admin-product-count" className="num font-bold text-luxora-goldLight">
          {filteredProducts.length}
        </span>{' '}
        {t.admin.products.countLabel}
      </p>

      {filteredProducts.length === 0 ? (
        <div
          data-testid="admin-products-empty"
          className="mt-4 rounded-2xl border border-dashed border-luxora-gold/25 bg-white/[0.02] px-5 py-10 text-center"
        >
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-luxora-gold/25 bg-luxora-gold/[0.07] text-luxora-goldLight">
            <ShoppingBag className="h-6 w-6" strokeWidth={1.6} />
          </span>
          <h3 className="mt-4 text-base font-bold text-luxora-cream">{t.admin.products.empty}</h3>
          <p className="mx-auto mt-1.5 max-w-sm text-[12px] leading-6 text-luxora-muted">
            {t.admin.products.emptyHint}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              data-testid="admin-products-clear-filters"
              onClick={() => {
                setQuery('')
                setCategoryFilter('all')
              }}
              className="btn-outline-gold btn-sm mt-4 h-9"
            >
              {t.admin.common.clearFilters}
            </button>
          ) : null}
        </div>
      ) : (
        <ul className="mt-3 space-y-3" data-testid="admin-products-list">
          {filteredProducts.map((product) => (
            <li
              key={product.id}
              data-testid={`admin-product-row-${product.id}`}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3.5 transition hover:border-luxora-gold/25 sm:p-4"
            >
              <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl border border-luxora-gold/15 bg-[#e9dfcf]">
                    <img src={product.image} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="min-w-0 break-words text-sm font-bold text-luxora-cream">
                        {product.name[lang]}
                      </p>
                      {product.featured ? (
                        <span className="rounded-full border border-luxora-gold/30 bg-luxora-gold/10 px-2 py-0.5 text-[9.5px] font-bold text-luxora-goldLight">
                          {t.admin.products.featuredTag}
                        </span>
                      ) : null}
                      {product.badge ? (
                        <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[9.5px] font-bold text-luxora-cream/75">
                          {badgeLabel(product.badge)}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 break-all text-[11px] text-luxora-muted">
                      <span className="num">{product.id}</span> · {categoryLabel(product.category)}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                      <span className="num text-[13px] font-extrabold text-luxora-goldLight">
                        {formatPrice(product.price, lang)}
                      </span>
                      {product.compareAt ? (
                        <s className="num text-[11px] text-luxora-muted/70">
                          {formatPrice(product.compareAt, lang)}
                        </s>
                      ) : null}
                      <span
                        className={clsx(
                          'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold',
                          stockClass(product.stock)
                        )}
                      >
                        {product.stock <= 0 ? (
                          t.admin.stats.outOfStock
                        ) : (
                          <>
                            {product.stock <= 3 ? t.admin.stats.lowStock : t.product.inStock}
                            <span className="num">({product.stock})</span>
                          </>
                        )}
                      </span>
                      {product.sizes && product.sizes.length > 0 ? (
                        <span className="num inline-flex items-center rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] font-semibold text-luxora-muted">
                          {product.sizes.join(' · ')}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Link
                    to={`/product/${product.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={`admin-view-${product.id}`}
                    aria-label={`${t.admin.products.view}: ${product.name[lang]}`}
                    title={t.admin.products.view}
                    className={ICON_BTN}
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openEditProduct(product.id)}
                    data-testid={`admin-edit-${product.id}`}
                    className="btn-outline-gold btn-sm h-9"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {t.admin.common.edit}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(product)}
                    data-testid={`admin-duplicate-${product.id}`}
                    aria-label={`${t.admin.products.duplicate}: ${product.name[lang]}`}
                    title={t.admin.products.duplicate}
                    className={ICON_BTN}
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => requestDeleteProduct(product)}
                    data-testid={`admin-delete-${product.id}`}
                    aria-label={`${t.admin.common.delete}: ${product.name[lang]}`}
                    title={t.admin.common.delete}
                    className={DANGER_BTN}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {formState ? (
        <ProductFormModal
          editingId={formState.editingId}
          initialDraft={formState.initialDraft}
          onClose={() => setFormState(null)}
        />
      ) : null}
      <ConfirmDialog state={confirm} onClose={() => setConfirm(null)} />
    </section>
  )
}
