import clsx from 'clsx'
import { Check, Heart, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { discountPercentOf, type Product } from '../data/products'
import { Price, Stars } from './ui'

export function ProductCard({ product, tone = 'light' }: { product: Product; tone?: 'light' | 'dark' }) {
  const { lang, t, addToCart, toggleWishlist, isWishlisted, getCategoryById } = useStore()
  const navigate = useNavigate()
  const [justAdded, setJustAdded] = useState(false)
  const timerRef = useRef<number | null>(null)
  const category = getCategoryById(product.category)
  const discount = discountPercentOf(product)
  const liked = isWishlisted(product.id)
  const light = tone === 'light'
  const secondary = product.gallery.find((img) => img && img !== product.image) ?? product.image
  const needsSize = !!product.sizes && product.sizes.length > 0

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const handleQuickAdd = () => {
    if (product.stock <= 0) return
    if (needsSize) {
      navigate(`/product/${product.id}`)
      return
    }
    const ok = addToCart(product.id, undefined, 1)
    if (!ok) return
    setJustAdded(true)
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1500)
  }

  return (
    <article
      data-testid="product-card"
      data-product-id={product.id}
      className={clsx(
        'group relative flex h-full flex-col overflow-hidden rounded-[1.6rem] border transition-all duration-500 hover:-translate-y-1.5',
        light
          ? 'border-luxora-black/[0.07] bg-white shadow-card hover:shadow-cardHover'
          : 'border-white/10 bg-luxora-panel shadow-[0_24px_60px_-40px_rgba(0,0,0,0.9)] hover:border-luxora-gold/35'
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#e9dfcf]">
        <Link
          to={`/product/${product.id}`}
          className="absolute inset-0 block"
          aria-label={product.name[lang]}
          tabIndex={-1}
        >
          <img
            src={product.image}
            alt={product.name[lang]}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-all duration-[900ms] ease-out group-hover:scale-[1.07] group-hover:opacity-0"
          />
          <img
            src={secondary}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full scale-[1.04] object-cover opacity-0 transition-all duration-[900ms] ease-out group-hover:scale-100 group-hover:opacity-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-luxora-black/25 via-transparent to-black/[0.03] opacity-70 transition-opacity duration-500 group-hover:opacity-40" />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute start-3 top-3 z-10 flex flex-col items-start gap-1.5">
          {product.badge ? (
            <span
              className={clsx(
                'rounded-full px-3 py-1 text-[11px] font-bold leading-none shadow-sm',
                product.badge === 'best' && 'bg-luxora-wine text-white',
                product.badge === 'new' && 'bg-luxora-black text-luxora-goldLight',
                product.badge === 'luxe' && 'bg-gold-sheen text-luxora-black'
              )}
            >
              {t.badges[product.badge]}
            </span>
          ) : null}
          {discount > 0 ? (
            <span className="num rounded-full border border-luxora-wine/15 bg-white/95 px-2.5 py-1 text-[11px] font-extrabold leading-none text-luxora-wine shadow-sm">
              -{discount}%
            </span>
          ) : null}
        </div>

        {/* Wishlist */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={liked ? t.product.wishlistRemove : t.product.wishlistAdd}
          aria-pressed={liked}
          className={clsx(
            'absolute end-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 active:scale-90',
            liked
              ? 'border-luxora-wine/25 bg-white text-luxora-wine shadow-md'
              : 'border-white/40 bg-white/80 text-luxora-black/65 hover:border-luxora-gold hover:text-luxora-wine'
          )}
        >
          <Heart className={clsx('h-[18px] w-[18px] transition-transform', liked && 'scale-110 fill-current')} />
        </button>

        {/* Quick add */}
        {product.stock > 0 ? (
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={needsSize ? `${t.featured.add} — ${t.product.chooseSize}` : t.featured.add}
            title={needsSize ? `${t.featured.add} — ${t.product.chooseSize}` : t.featured.add}
            data-testid={`quick-add-${product.id}`}
            className={clsx(
              'absolute bottom-3 end-3 z-10 flex h-11 w-11 items-center justify-center rounded-full shadow-gold transition-all duration-300 hover:scale-105 active:scale-95 lg:translate-y-2 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:focus-visible:translate-y-0 lg:focus-visible:opacity-100',
              justAdded ? 'bg-emerald-400 text-luxora-black' : 'bg-gold-sheen text-luxora-black'
            )}
          >
            {justAdded ? (
              <Check className="h-5 w-5" strokeWidth={2.8} />
            ) : (
              <Plus className="h-5 w-5" strokeWidth={2.6} />
            )}
          </button>
        ) : (
          <span className="absolute bottom-3 end-3 z-10 rounded-full bg-luxora-black/85 px-3 py-1.5 text-[11px] font-bold text-luxora-cream backdrop-blur">
            {t.product.outOfStock}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-[1.15rem]">
        <div className="flex items-center justify-between gap-2">
          <span
            className={clsx(
              'text-[10.5px] font-bold tracking-wide',
              light ? 'text-luxora-goldDark' : 'text-luxora-gold'
            )}
          >
            {category.name[lang]}
          </span>
          {product.sizes ? (
            <span className={clsx('text-[10.5px] font-semibold', light ? 'text-luxora-black/40' : 'text-luxora-muted/70')}>
              {product.sizes.length} {lang === 'ar' ? 'مقاسات' : 'tailles'}
            </span>
          ) : null}
        </div>

        <Link
          to={`/product/${product.id}`}
          className={clsx(
            'mt-1.5 line-clamp-2 text-[15px] font-bold leading-snug transition-colors sm:text-base',
            light ? 'text-luxora-black hover:text-luxora-goldDark' : 'text-luxora-cream hover:text-luxora-goldLight'
          )}
        >
          {product.name[lang]}
        </Link>

        <div className="mt-2 flex items-center gap-1.5">
          <Stars rating={product.rating} size={13} />
          <span className={clsx('num text-[11.5px] font-semibold', light ? 'text-luxora-black/60' : 'text-luxora-muted')}>
            {product.rating.toFixed(1)}
          </span>
          <span className={clsx('text-[11px]', light ? 'text-luxora-black/40' : 'text-luxora-muted/60')}>
            ({product.reviews})
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3.5">
          <Price
            price={product.price}
            compareAt={product.compareAt}
            lang={lang}
            tone={light ? 'light' : 'dark'}
            size="md"
          />
        </div>
      </div>
    </article>
  )
}
