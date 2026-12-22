import { useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import clsx from 'clsx'
import { Heart, RotateCcw, Search, ShieldCheck, Truck, X } from 'lucide-react'
import { ProductCard } from '../components/ProductCard'
import { Reveal } from '../components/Reveal'
import { useStore } from '../context/StoreContext'
import { CATEGORY_ORDER, isCategoryId, type CategoryId, type Product } from '../data/products'

type SortKey = 'popular' | 'newest' | 'priceAsc' | 'priceDesc'

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[’'`-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function sortProducts(list: Product[], sort: SortKey): Product[] {
  const copy = [...list]
  switch (sort) {
    case 'newest':
      return copy.sort((a, b) => b.newest - a.newest)
    case 'priceAsc':
      return copy.sort((a, b) => a.price - b.price)
    case 'priceDesc':
      return copy.sort((a, b) => b.price - a.price)
    default:
      return copy.sort((a, b) => b.popularity - a.popularity)
  }
}

export function ShopPage() {
  const { lang, t, wishlist, products, categories } = useStore()
  const [searchParams, setSearchParams] = useSearchParams()

  const categoryParam = searchParams.get('category')
  const activeCategory: CategoryId | 'all' = isCategoryId(categoryParam) ? categoryParam : 'all'
  const sortParam = searchParams.get('sort')
  const sort: SortKey = sortParam === 'newest' || sortParam === 'priceAsc' || sortParam === 'priceDesc' ? sortParam : 'popular'
  const query = searchParams.get('q') ?? ''
  const wishlistMode = searchParams.get('wishlist') === '1'

  useEffect(() => {
    document.title = `${wishlistMode ? t.shop.wishlistTitle : t.shop.title} | THE LUXORA`
  }, [wishlistMode, t.shop.title, t.shop.wishlistTitle])

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === '' || value === 'all' || value === 'popular') next.delete(key)
      else next.set(key, value)
    }
    setSearchParams(next, { replace: true })
  }

  const clearFilters = () => {
    setSearchParams({}, { replace: true })
  }

  const filtered = useMemo(() => {
    const q = normalize(query)
    let list = products
    if (wishlistMode) list = list.filter((p) => wishlist.includes(p.id))
    if (activeCategory !== 'all') list = list.filter((p) => p.category === activeCategory)
    if (q) {
      const tokens = q.split(' ').filter(Boolean)
      list = list.filter((p) => {
        const cat = categories.find((c) => c.id === p.category)
        const haystack = normalize(
          [p.name.ar, p.name.fr, p.short.ar, p.short.fr, cat?.name.ar ?? '', cat?.name.fr ?? ''].join(' ')
        )
        return tokens.every((token) => haystack.includes(token))
      })
    }
    return sortProducts(list, sort)
  }, [activeCategory, categories, products, query, sort, wishlist, wishlistMode])

  const hasActiveFilters = activeCategory !== 'all' || sort !== 'popular' || query.trim() !== '' || wishlistMode
  const emptyWishlist = wishlistMode && wishlist.length === 0

  return (
    <>
      {/* Page header */}
      <section className="relative overflow-hidden bg-luxora-black pb-12 pt-12 lg:pb-16 lg:pt-16">
        <div className="pointer-events-none absolute inset-0 pattern-zellige opacity-[0.05]" aria-hidden="true" />
        <div className="pointer-events-none absolute start-1/2 top-[-120px] h-[360px] w-[520px] -translate-x-1/2 rounded-full bg-luxora-gold/[0.16] blur-[100px]" aria-hidden="true" />
        <div className="container-x relative flex flex-col items-center text-center">
          <span className="eyebrow eyebrow-center">{wishlistMode ? t.nav.wishlist : t.shop.eyebrow}</span>
          <h1 className="mt-4 max-w-3xl text-[1.9rem] font-bold leading-[1.3] text-luxora-cream sm:text-4xl lg:text-[2.8rem]">
            {wishlistMode ? (
              t.shop.wishlistTitle
            ) : (
              <>
                {t.shop.title.split(' ').slice(0, -1).join(' ')}{' '}
                <span className="gold-text">{t.shop.title.split(' ').slice(-1)}</span>
              </>
            )}
          </h1>
          <p className="mt-4 max-w-2xl text-[14.5px] leading-7 text-luxora-muted">
            {wishlistMode ? t.shop.wishlistText : t.shop.text}
          </p>
        </div>
      </section>

      {/* Catalogue */}
      <section className="relative min-h-[60vh] overflow-hidden bg-luxora-cream pb-20 pt-8 text-luxora-black lg:pb-24 lg:pt-10">
        <div className="pointer-events-none absolute inset-0 pattern-dots opacity-25" aria-hidden="true" />
        <div className="container-x relative">
          {!emptyWishlist ? (
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              {/* Search */}
              <div className="relative shrink-0 lg:w-[250px]">
                <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-luxora-black/45" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => updateParams({ q: e.target.value })}
                  placeholder={t.shop.searchPlaceholder}
                  aria-label={t.shop.searchPlaceholder}
                  data-testid="shop-search"
                  className="h-11 w-full rounded-full border border-luxora-black/10 bg-white ps-10 pe-9 text-[13.5px] text-luxora-black shadow-sm outline-none transition placeholder:text-luxora-black/40 focus:border-luxora-goldDark/60 focus:ring-2 focus:ring-luxora-gold/20"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => updateParams({ q: null })}
                    aria-label={t.common.close}
                    className="absolute end-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-luxora-black/[0.06] text-luxora-black/55 transition hover:bg-luxora-black/10 hover:text-luxora-black"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>

              {/* Category pills */}
              <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto py-1 lg:justify-center">
                {(['all', ...CATEGORY_ORDER] as Array<CategoryId | 'all'>).map((id) => {
                  const active = activeCategory === id
                  const label = id === 'all' ? t.cat.all : t.cat[id]
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => updateParams({ category: id })}
                      aria-pressed={active}
                      data-testid={`cat-${id}`}
                      className={clsx(
                        'h-10 shrink-0 rounded-full px-4 text-[12.5px] font-semibold transition-all duration-300',
                        active
                          ? 'bg-luxora-black text-luxora-goldLight shadow-[0_10px_25px_-14px_rgba(0,0,0,0.8)]'
                          : 'border border-luxora-black/10 bg-white/75 text-luxora-black/65 hover:border-luxora-goldDark/50 hover:text-luxora-black'
                      )}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>

              {/* Sort */}
              <div className="relative shrink-0 lg:w-[205px]">
                <select
                  value={sort}
                  onChange={(e) => updateParams({ sort: e.target.value })}
                  aria-label={t.shop.sortBy}
                  data-testid="shop-sort"
                  className="h-11 w-full appearance-none rounded-full border border-luxora-black/10 bg-white ps-4 pe-9 text-[13px] font-semibold text-luxora-black shadow-sm outline-none transition focus:border-luxora-goldDark/60 focus:ring-2 focus:ring-luxora-gold/20"
                  style={{
                    backgroundImage:
                      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%239c7a22' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")",
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: lang === 'ar' ? 'left 1rem center' : 'right 1rem center'
                  }}
                >
                  <option value="popular">{t.shop.sort.popular}</option>
                  <option value="newest">{t.shop.sort.newest}</option>
                  <option value="priceAsc">{t.shop.sort.priceAsc}</option>
                  <option value="priceDesc">{t.shop.sort.priceDesc}</option>
                </select>
              </div>
            </div>
          ) : null}

          {/* Result meta */}
          {!emptyWishlist ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13px] text-luxora-black/55">
                {activeCategory !== 'all' ? (
                  <span className="font-bold text-luxora-black">{t.cat[activeCategory]}</span>
                ) : wishlistMode ? (
                  <span className="font-bold text-luxora-black">{t.nav.wishlist}</span>
                ) : (
                  <span className="font-bold text-luxora-black">{t.shop.allProducts}</span>
                )}
                <span className="mx-2 text-luxora-black/25">•</span>
                <span className="num font-semibold">{filtered.length}</span> {t.shop.results}
                {query.trim() ? (
                  <>
                    <span className="mx-2 text-luxora-black/25">•</span>
                    <span className="font-semibold text-luxora-goldDark">“{query.trim()}”</span>
                  </>
                ) : null}
              </p>
              {hasActiveFilters && !(wishlistMode && activeCategory === 'all' && !query.trim() && sort === 'popular') ? (
                <button
                  type="button"
                  onClick={() => (wishlistMode ? updateParams({ category: null, q: null, sort: null, wishlist: null }) : clearFilters())}
                  className="inline-flex items-center gap-1.5 rounded-full border border-luxora-black/10 bg-white px-3.5 py-1.5 text-xs font-semibold text-luxora-black/65 transition hover:border-luxora-wine/40 hover:text-luxora-wine"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {wishlistMode ? t.shop.removeWishlistFilter : t.shop.clearFilters}
                </button>
              ) : null}
            </div>
          ) : null}

          {/* Grid / empty states */}
          {emptyWishlist ? (
            <div className="mx-auto mt-8 max-w-lg rounded-[2rem] border border-luxora-black/[0.07] bg-white px-6 py-14 text-center shadow-card sm:px-10">
              <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-luxora-wine/15 bg-luxora-wine/[0.06] text-luxora-wine">
                <Heart className="h-9 w-9" strokeWidth={1.5} />
              </span>
              <h2 className="mt-5 text-xl font-bold text-luxora-black">{t.shop.wishlistEmpty}</h2>
              <p className="mt-2 text-sm leading-7 text-luxora-black/55">{t.shop.wishlistText}</p>
              <Link to="/shop" className="btn-ink btn-lg mt-6">
                {t.shop.wishlistEmptyCta}
              </Link>
            </div>
          ) : filtered.length === 0 ? (
            <div className="mx-auto mt-8 max-w-lg rounded-[2rem] border border-luxora-black/[0.07] bg-white px-6 py-14 text-center shadow-card sm:px-10">
              <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-luxora-goldDark/20 bg-luxora-gold/10 text-luxora-goldDark">
                <Search className="h-9 w-9" strokeWidth={1.5} />
              </span>
              <h2 className="mt-5 text-xl font-bold text-luxora-black">{t.shop.noResults}</h2>
              <p className="mt-2 text-sm leading-7 text-luxora-black/55">{t.shop.noResultsText}</p>
              <button type="button" onClick={clearFilters} className="btn-ink btn-lg mt-6">
                <RotateCcw className="h-4 w-4" />
                {t.shop.clearFilters}
              </button>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6" data-testid="product-grid">
              {filtered.map((product, i) => (
                <Reveal key={product.id} delay={(i % 4) * 60}>
                  <ProductCard product={product} tone="light" />
                </Reveal>
              ))}
            </div>
          )}

          {/* Reassurance strip */}
          <div className="mt-12 grid gap-3 rounded-[1.6rem] border border-luxora-black/[0.07] bg-white/70 p-4 sm:grid-cols-3 sm:p-5">
            {[
              { icon: Truck, text: t.trust[0].title },
              { icon: ShieldCheck, text: t.trust[2].title },
              { icon: RotateCcw, text: t.trust[3].title }
            ].map((item) => (
              <div key={item.text} className="flex items-center justify-center gap-2.5 text-[12.5px] font-semibold text-luxora-black/70">
                <item.icon className="h-4 w-4 text-luxora-goldDark" />
                {item.text}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
