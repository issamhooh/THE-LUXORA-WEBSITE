import clsx from 'clsx'
import { Globe2, Heart, Search, ShoppingBag } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { useSectionScroll } from '../lib/useSectionScroll'
import { Logo } from './Logo'

export function Header() {
  const { lang, t, toggleLang, cartCount, wishlist, setCartOpen, setSearchOpen } = useStore()
  const location = useLocation()
  const scrollToSection = useSectionScroll()

  const isHome = location.pathname === '/'
  const isShop = location.pathname === '/shop' || location.pathname.startsWith('/product/')
  const isTrack = location.pathname.startsWith('/orders') || location.pathname.startsWith('/order/')

  const navLinkClass = (active: boolean) =>
    clsx(
      'link-underline text-[13.5px] font-semibold transition-colors duration-200',
      active ? 'text-luxora-goldLight' : 'text-luxora-cream/75 hover:text-luxora-cream'
    )

  const collections = [
    { id: 'categories', label: t.nav.collections },
    { id: 'story', label: t.nav.story },
    { id: 'reviews', label: t.nav.reviews }
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] glass-dark">
      <div className="container-x flex h-[64px] items-center justify-between gap-3 lg:h-[78px]">
        <Link
          to="/"
          aria-label="THE LUXORA — Home"
          className="shrink-0 transition-transform duration-300 hover:scale-[1.02]"
          onClick={() => {
            if (isHome) window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        >
          <span className="lg:hidden">
            <Logo size="sm" />
          </span>
          <span className="hidden lg:inline-flex">
            <Logo size="md" />
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex xl:gap-9" aria-label="Main navigation">
          <Link to="/" className={navLinkClass(location.pathname === '/')} data-active={location.pathname === '/'}>
            {t.nav.home}
          </Link>
          <Link to="/shop" className={navLinkClass(isShop)} data-active={isShop}>
            {t.nav.shop}
          </Link>
          {collections.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              className={navLinkClass(false)}
            >
              {item.label}
            </button>
          ))}
          <Link to="/orders" className={navLinkClass(isTrack)} data-active={isTrack}>
            {t.nav.track}
          </Link>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={t.common.search}
            data-testid="search-open"
            className="flex h-10 w-10 items-center justify-center rounded-full text-luxora-cream/85 transition hover:bg-white/[0.07] hover:text-luxora-goldLight"
          >
            <Search className="h-[19px] w-[19px]" />
          </button>

          <Link
            to="/shop?wishlist=1"
            aria-label={t.common.wishlist}
            className="relative hidden h-10 w-10 items-center justify-center rounded-full text-luxora-cream/85 transition hover:bg-white/[0.07] hover:text-luxora-goldLight sm:flex"
          >
            <Heart className="h-[19px] w-[19px]" />
            {wishlist.length > 0 ? (
              <span className="num absolute -end-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-luxora-wine px-1 text-[10px] font-bold leading-none text-white ring-2 ring-luxora-black">
                {wishlist.length}
              </span>
            ) : null}
          </Link>

          <button
            type="button"
            onClick={toggleLang}
            aria-label={lang === 'ar' ? 'Passer en français' : 'التبديل إلى العربية'}
            title={lang === 'ar' ? 'Passer en français' : 'التبديل إلى العربية'}
            className="flex h-10 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 text-xs font-bold text-luxora-cream/90 transition hover:border-luxora-gold/50 hover:text-luxora-goldLight"
          >
            <Globe2 className="h-4 w-4 text-luxora-gold" />
            <span>{lang === 'ar' ? 'FR' : 'ع'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`${t.cart.title} (${cartCount})`}
            data-testid="cart-open"
            data-cart-count={cartCount}
            className="relative ms-1 flex h-10 w-10 items-center justify-center rounded-full bg-gold-sheen text-luxora-black shadow-gold transition-transform duration-300 hover:scale-105 active:scale-95"
          >
            <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={2.2} />
            {cartCount > 0 ? (
              <span
                key={cartCount}
                className="num absolute -end-1.5 -top-1.5 flex h-[20px] min-w-[20px] animate-pop items-center justify-center rounded-full bg-luxora-wine px-1 text-[11px] font-bold leading-none text-white ring-2 ring-luxora-black"
              >
                {cartCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>
    </header>
  )
}
