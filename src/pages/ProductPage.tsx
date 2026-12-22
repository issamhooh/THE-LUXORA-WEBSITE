import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import clsx from 'clsx'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wallet
} from 'lucide-react'
import { ProductCard } from '../components/ProductCard'
import { Reveal } from '../components/Reveal'
import { Price, QtyControl, SectionHeading, Stars } from '../components/ui'
import { formatPrice } from '../lib/format'
import { useStore } from '../context/StoreContext'
import { discountPercentOf } from '../data/products'

export function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    lang,
    dir,
    t,
    addToCart,
    setCartOpen,
    toggleWishlist,
    isWishlisted,
    notify,
    getProductById,
    getCategoryById,
    getRelated,
    products
  } = useStore()
  const product = getProductById(id)

  const [activeImage, setActiveImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState<string | undefined>(undefined)
  const [sizeError, setSizeError] = useState(false)
  const [qty, setQty] = useState(1)
  const [openPanel, setOpenPanel] = useState<number | null>(0)

  useEffect(() => {
    setActiveImage(0)
    setSelectedSize(undefined)
    setSizeError(false)
    setQty(1)
    setOpenPanel(0)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [id])

  useEffect(() => {
    if (product) document.title = `${product.name[lang]} | THE LUXORA`
  }, [product, lang])

  const related = useMemo(() => (product ? getRelated(product, 4) : []), [getRelated, product])

  if (!product) {
    return (
      <section className="flex min-h-[65vh] flex-col items-center justify-center bg-luxora-black px-4 text-center">
        <span className="font-display text-6xl font-bold text-luxora-gold/40">L</span>
        <h1 className="mt-4 text-2xl font-bold text-luxora-cream">{t.notFound.title}</h1>
        <p className="mt-2 max-w-md text-sm leading-7 text-luxora-muted">{t.notFound.text}</p>
        <Link to="/shop" className="btn-gold btn-lg mt-6">
          {t.notFound.cta}
        </Link>
      </section>
    )
  }

  const category = getCategoryById(product.category)
  const discount = discountPercentOf(product)
  const liked = isWishlisted(product.id)
  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight
  const CrumbSep = dir === 'rtl' ? ChevronLeft : ChevronRight
  const lowStock = product.stock > 0 && product.stock <= 5
  const images = product.gallery.length > 0 ? product.gallery : [product.image]
  const maxQty = Math.max(1, product.stock)
  const needsSize = !!product.sizes && product.sizes.length > 0

  const validateSize = (): boolean => {
    if (needsSize && !selectedSize) {
      setSizeError(true)
      return false
    }
    return true
  }

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      notify(t.product.outOfStock)
      return
    }
    if (!validateSize()) return
    const ok = addToCart(product.id, selectedSize, Math.min(qty, maxQty))
    if (ok) setCartOpen(true)
  }

  const handleBuyNow = () => {
    if (product.stock <= 0) {
      notify(t.product.outOfStock)
      return
    }
    if (!validateSize()) return
    const ok = addToCart(product.id, selectedSize, Math.min(qty, maxQty))
    if (ok) {
      setCartOpen(false)
      navigate('/checkout')
    }
  }

  const handleShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name[lang], url })
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url)
        notify(t.product.copied)
      }
    } catch {
      // User dismissed the share sheet — nothing to do.
    }
  }

  const panels = [
    { title: t.product.description, body: <p className="text-sm leading-8 text-luxora-cream/65">{product.description[lang]}</p> },
    {
      title: t.product.details,
      body: (
        <ul className="space-y-2.5">
          {product.details.map((detail) => (
            <li key={detail[lang]} className="flex items-start gap-2.5 text-sm leading-7 text-luxora-cream/65">
              <span className="mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-luxora-gold/20 text-luxora-goldLight">
                <Check className="h-2.5 w-2.5" strokeWidth={3} />
              </span>
              {detail[lang]}
            </li>
          ))}
          <li className="flex items-start gap-2.5 text-sm leading-7 text-luxora-cream/65">
            <span className="mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-luxora-gold/20 text-luxora-goldLight">
              <Check className="h-2.5 w-2.5" strokeWidth={3} />
            </span>
            {t.product.colorValue}
          </li>
        </ul>
      )
    },
    { title: t.product.care, body: <p className="text-sm leading-8 text-luxora-cream/65">{t.product.careText}</p> },
    {
      title: t.product.delivery,
      body: (
        <div className="space-y-3 text-sm leading-8 text-luxora-cream/65">
          <p>{t.product.deliveryText}</p>
          <p>{t.product.returnsText}</p>
        </div>
      )
    }
  ]

  const trustItems = [
    { icon: Truck, label: t.product.deliveryAll },
    { icon: Wallet, label: t.product.cod },
    { icon: ShieldCheck, label: t.product.guarantee }
  ]

  return (
    <>
      <section className="relative overflow-hidden bg-luxora-black pb-16 pt-6 lg:pb-20">
        <div className="pointer-events-none absolute inset-0 pattern-zellige opacity-[0.04]" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-24 end-1/4 h-[420px] w-[420px] rounded-full bg-luxora-gold/[0.12] blur-[110px]" aria-hidden="true" />

        <div className="container-x relative">
          {/* Breadcrumb */}
          <nav className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-luxora-muted" aria-label="Breadcrumb">
            <Link to="/" className="transition hover:text-luxora-goldLight">
              {t.product.home}
            </Link>
            <CrumbSep className="h-3.5 w-3.5 text-luxora-muted/50" />
            <Link to="/shop" className="transition hover:text-luxora-goldLight">
              {t.product.shop}
            </Link>
            <CrumbSep className="h-3.5 w-3.5 text-luxora-muted/50" />
            <Link to={`/shop?category=${category.id}`} className="transition hover:text-luxora-goldLight">
              {category.name[lang]}
            </Link>
            <CrumbSep className="h-3.5 w-3.5 text-luxora-muted/50" />
            <span className="max-w-[200px] truncate text-luxora-cream/80 sm:max-w-none">{product.name[lang]}</span>
          </nav>

          <div className="mt-7 grid gap-8 lg:grid-cols-2 lg:gap-12 xl:gap-16">
            {/* Gallery */}
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <div className="no-scrollbar flex gap-2.5 overflow-x-auto sm:flex-col sm:overflow-visible">
                {images.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    aria-label={`${product.name[lang]} ${i + 1}`}
                    aria-pressed={activeImage === i}
                    className={clsx(
                      'relative h-[86px] w-[70px] shrink-0 overflow-hidden rounded-2xl border-2 bg-[#e9dfcf] transition-all duration-300 sm:h-[104px] sm:w-[84px]',
                      activeImage === i
                        ? 'border-luxora-gold opacity-100 shadow-gold'
                        : 'border-white/10 opacity-60 hover:opacity-100'
                    )}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>

              <div className="relative aspect-[4/5] flex-1 overflow-hidden rounded-[1.8rem] border border-luxora-gold/25 bg-[#e9dfcf] shadow-goldSoft sm:rounded-[2.2rem]">
                <img
                  key={images[activeImage]}
                  src={images[activeImage]}
                  alt={product.name[lang]}
                  className="h-full w-full animate-fade-up object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
                <div className="absolute start-4 top-4 flex flex-col items-start gap-2">
                  {product.badge ? (
                    <span
                      className={clsx(
                        'rounded-full px-3 py-1.5 text-[11px] font-bold leading-none shadow-sm',
                        product.badge === 'best' && 'bg-luxora-wine text-white',
                        product.badge === 'new' && 'bg-luxora-black text-luxora-goldLight',
                        product.badge === 'luxe' && 'bg-gold-sheen text-luxora-black'
                      )}
                    >
                      {t.badges[product.badge]}
                    </span>
                  ) : null}
                  {discount > 0 ? (
                    <span className="num rounded-full bg-luxora-black/85 px-3 py-1.5 text-[11px] font-extrabold leading-none text-luxora-goldLight backdrop-blur">
                      -{discount}%
                    </span>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={liked ? t.product.wishlistRemove : t.product.wishlistAdd}
                  aria-pressed={liked}
                  className={clsx(
                    'absolute end-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 active:scale-90',
                    liked
                      ? 'border-luxora-wine/25 bg-white text-luxora-wine shadow-md'
                      : 'border-white/50 bg-white/85 text-luxora-black/65 hover:border-luxora-gold hover:text-luxora-wine'
                  )}
                >
                  <Heart className={clsx('h-5 w-5', liked && 'fill-current')} />
                </button>
                <div className="pointer-events-none absolute bottom-4 end-4 rounded-full border border-white/25 bg-black/35 px-3.5 py-1.5 font-display text-xs font-bold tracking-[0.18em] text-white/90 backdrop-blur">
                  THE LUXORA
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="flex flex-col">
              <Link
                to={`/shop?category=${category.id}`}
                className="inline-flex w-fit items-center gap-2 text-xs font-bold text-luxora-gold transition hover:text-luxora-goldLight"
              >
                {category.name[lang]}
              </Link>
              <h1 className="mt-2.5 text-2xl font-bold leading-snug text-luxora-cream sm:text-3xl xl:text-[2.2rem]" data-testid="product-title">
                {product.name[lang]}
              </h1>

              <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-luxora-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Stars rating={product.rating} size={14} />
                  <span className="num font-bold text-luxora-goldLight">{product.rating.toFixed(1)}</span>
                </span>
                <span className="text-white/20">•</span>
                <span>
                  <span className="num font-semibold text-luxora-cream/85">{product.reviews}</span> {t.product.reviewsWord}
                </span>
                <span className="text-white/20">•</span>
                <span>
                  <span className="num font-semibold text-luxora-cream/85">+{product.sold}</span> {t.product.sold}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Price price={product.price} compareAt={product.compareAt} lang={lang} size="xl" showDiscount />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {product.stock > 0 ? (
                  <span
                    className={clsx(
                      'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold',
                      lowStock ? 'bg-luxora-gold/15 text-luxora-goldLight' : 'bg-emerald-500/10 text-emerald-300'
                    )}
                  >
                    <span className={clsx('h-1.5 w-1.5 rounded-full', lowStock ? 'bg-luxora-gold' : 'bg-emerald-400')} />
                    {lowStock ? `${t.product.lowStock} — ${product.stock} ${t.product.left}` : t.product.inStock}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-luxora-danger/10 px-3 py-1 text-[11.5px] font-semibold text-luxora-danger">
                    {t.product.outOfStock}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 text-[11.5px] font-medium text-luxora-cream/65">
                  {t.product.shipsFast}
                </span>
              </div>

              <p className="mt-5 text-[14.5px] leading-8 text-luxora-cream/70">{product.short[lang]}</p>

              <div className="my-6 h-px bg-white/[0.08]" />

              {/* Size */}
              {product.sizes && product.sizes.length > 0 ? (
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-bold text-luxora-cream/90">
                      {t.product.chooseSize} <span className="text-luxora-gold">*</span>
                    </span>
                    <span className="text-[11.5px] text-luxora-muted">{product.sizes.join(' · ')}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {product.sizes.map((size) => {
                      const active = selectedSize === size
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => {
                            setSelectedSize(size)
                            setSizeError(false)
                          }}
                          aria-pressed={active}
                          className={clsx(
                            'num flex h-11 min-w-[68px] items-center justify-center rounded-xl border px-4 text-sm font-bold transition-all duration-300',
                            active
                              ? 'border-luxora-gold bg-gold-sheen text-luxora-black shadow-gold'
                              : 'border-white/15 bg-white/[0.04] text-luxora-cream hover:border-luxora-gold/60'
                          )}
                        >
                          {size}
                        </button>
                      )
                    })}
                  </div>
                  {sizeError ? <p className="mt-2 text-xs font-semibold text-luxora-danger" role="alert" data-testid="size-error">{t.product.sizeRequired}</p> : null}
                </div>
              ) : null}

              {/* Qty + actions */}
              <div className={clsx('flex flex-wrap items-center gap-x-4 gap-y-2', needsSize ? 'mt-5' : '')}>
                <div className="flex items-center gap-3">
                  <span className="text-[13px] font-bold text-luxora-cream/90">{t.product.quantity}</span>
                  <QtyControl value={Math.min(qty, maxQty)} onChange={setQty} min={1} max={maxQty} />
                </div>
                <span className="text-[11.5px] text-luxora-muted" data-testid="stock-hint">
                  {product.stock > 0
                    ? `${product.stock} ${lang === 'ar' ? 'متوفرة في المخزون' : 'en stock'}`
                    : t.product.outOfStock}
                </span>
              </div>
              {qty >= maxQty && product.stock > 0 ? (
                <p className="mt-2 text-[11.5px] font-semibold text-luxora-gold/85">{t.product.maxStockInCart}</p>
              ) : null}
              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-[12px] text-luxora-muted">
                <span>
                  {t.product.colorLabel}: <span className="font-bold text-luxora-cream/90">{t.product.colorValue}</span>
                </span>
                {needsSize ? (
                  <>
                    <span className="text-white/20">•</span>
                    <span>
                      {t.product.chooseSize}:{' '}
                      <span className="font-bold text-luxora-cream/90">{selectedSize ?? t.product.sizeNotChosen}</span>
                    </span>
                  </>
                ) : null}
                <span className="text-white/20">•</span>
                <span>
                  {t.product.quantityTotal}:{' '}
                  <span className="num font-bold text-luxora-goldLight">
                    {formatPrice(Math.min(qty, maxQty) * product.price, lang)}
                  </span>
                </span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={product.stock <= 0}
                  data-testid="add-to-cart"
                  className="btn-gold btn-shine h-[3.25rem] px-6 text-[15px]"
                >
                  <ShoppingBag className="h-[18px] w-[18px]" />
                  {t.product.addToCart}
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={product.stock <= 0}
                  data-testid="buy-now"
                  className="btn-outline-gold h-[3.25rem] px-6 text-[15px]"
                >
                  {t.product.buyNow}
                  <Arrow className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={clsx(
                    'inline-flex h-10 items-center gap-2 rounded-full border px-4 text-xs font-semibold transition',
                    liked
                      ? 'border-luxora-wine/40 bg-luxora-wine/20 text-rose-200'
                      : 'border-white/12 bg-white/[0.03] text-luxora-cream/75 hover:border-luxora-gold/50 hover:text-luxora-goldLight'
                  )}
                >
                  <Heart className={clsx('h-3.5 w-3.5', liked && 'fill-current')} />
                  {liked ? t.product.wishlistRemove : t.product.wishlistAdd}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-4 text-xs font-semibold text-luxora-cream/75 transition hover:border-luxora-gold/50 hover:text-luxora-goldLight"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  {t.product.share}
                </button>
              </div>

              {/* Trust grid */}
              <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
                {trustItems.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-2.5 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-3"
                  >
                    <item.icon className="h-[18px] w-[18px] shrink-0 text-luxora-gold" strokeWidth={1.8} />
                    <span className="text-[11.5px] font-semibold leading-5 text-luxora-cream/80">{item.label}</span>
                  </div>
                ))}
              </div>

              {/* Accordions */}
              <div className="mt-7 border-t border-white/[0.08]">
                {panels.map((panel, i) => {
                  const open = openPanel === i
                  return (
                    <div key={panel.title} className="border-b border-white/[0.08]">
                      <button
                        type="button"
                        onClick={() => setOpenPanel(open ? null : i)}
                        aria-expanded={open}
                        className="flex w-full items-center justify-between gap-4 py-4 text-start"
                      >
                        <span className={clsx('text-sm font-bold transition-colors', open ? 'text-luxora-goldLight' : 'text-luxora-cream/90')}>
                          {panel.title}
                        </span>
                        <ChevronDown className={clsx('h-4 w-4 shrink-0 text-luxora-gold transition-transform duration-300', open && 'rotate-180')} />
                      </button>
                      <div className={clsx('grid transition-all duration-300 ease-out', open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
                        <div className="overflow-hidden">
                          <div className="pb-5">{panel.body}</div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="relative overflow-hidden bg-luxora-cream py-16 text-luxora-black lg:py-20">
        <div className="pointer-events-none absolute inset-0 pattern-dots opacity-25" aria-hidden="true" />
        <div className="container-x relative">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading eyebrow={t.featured.eyebrow} title={t.product.related} align="start" tone="light" />
            <Reveal delay={100} className="shrink-0">
              <Link to={`/shop?category=${category.id}`} className="btn-outline-dark btn-md">
                {t.categories.shopNow}
                <Arrow className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {related.map((item, i) => (
              <Reveal key={item.id} delay={i * 70}>
                <ProductCard product={item} tone="light" />
              </Reveal>
            ))}
          </div>
          <p className="sr-only">{products.length}</p>
        </div>
      </section>
    </>
  )
}
