import clsx from 'clsx'
import { Heart, Home, LayoutGrid, Package, ShoppingBag } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../context/StoreContext'

export function MobileNav() {
  const { t, cartCount, wishlist, setCartOpen } = useStore()
  const location = useLocation()
  const path = location.pathname
  const search = location.search

  const isHome = path === '/'
  const isShop = (path === '/shop' && !search.includes('wishlist=1')) || path.startsWith('/product/')
  const isWishlist = path === '/shop' && search.includes('wishlist=1')
  const isOrders = path.startsWith('/orders') || path.startsWith('/order/')

  const itemClass = (active: boolean) =>
    clsx(
      'relative flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[10.5px] font-semibold transition-colors',
      active ? 'text-luxora-goldLight' : 'text-luxora-cream/55'
    )

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 glass-dark pb-[env(safe-area-inset-bottom)] lg:hidden"
      aria-label="Mobile navigation"
    >
      <div className="mx-auto grid h-[64px] max-w-lg grid-cols-5 items-center px-1">
        <Link to="/" className={itemClass(isHome)} aria-current={isHome ? 'page' : undefined}>
          <Home className="h-[21px] w-[21px]" strokeWidth={isHome ? 2.4 : 1.8} />
          <span>{t.nav.home}</span>
          {isHome ? <span className="absolute top-0 h-[2.5px] w-6 rounded-full bg-luxora-gold" /> : null}
        </Link>

        <Link to="/shop" className={itemClass(isShop)} aria-current={isShop ? 'page' : undefined}>
          <LayoutGrid className="h-[21px] w-[21px]" strokeWidth={isShop ? 2.4 : 1.8} />
          <span>{t.nav.shop}</span>
          {isShop ? <span className="absolute top-0 h-[2.5px] w-6 rounded-full bg-luxora-gold" /> : null}
        </Link>

        <div className="relative flex h-full items-center justify-center">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`${t.cart.title} (${cartCount})`}
            data-testid="mobile-cart-open"
            data-cart-count={cartCount}
            className="relative -mt-7 flex h-[58px] w-[58px] items-center justify-center rounded-full bg-gold-sheen text-luxora-black shadow-gold ring-[5px] ring-luxora-black transition-transform duration-300 active:scale-95"
          >
            <ShoppingBag className="h-[23px] w-[23px]" strokeWidth={2.3} />
            {cartCount > 0 ? (
              <span
                key={cartCount}
                className="num absolute -end-1 -top-1 flex h-[22px] min-w-[22px] animate-pop items-center justify-center rounded-full bg-luxora-wine px-1 text-[11px] font-bold leading-none text-white ring-2 ring-luxora-black"
              >
                {cartCount}
              </span>
            ) : null}
          </button>
        </div>

        <Link
          to="/shop?wishlist=1"
          className={itemClass(isWishlist)}
          aria-current={isWishlist ? 'page' : undefined}
        >
          <span className="relative">
            <Heart className="h-[21px] w-[21px]" strokeWidth={isWishlist ? 2.4 : 1.8} />
            {wishlist.length > 0 ? (
              <span className="num absolute -end-2 -top-1.5 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-luxora-gold px-0.5 text-[9px] font-extrabold leading-none text-luxora-black">
                {wishlist.length}
              </span>
            ) : null}
          </span>
          <span>{t.nav.wishlist}</span>
          {isWishlist ? <span className="absolute top-0 h-[2.5px] w-6 rounded-full bg-luxora-gold" /> : null}
        </Link>

        <Link to="/orders" className={itemClass(isOrders)} aria-current={isOrders ? 'page' : undefined}>
          <Package className="h-[21px] w-[21px]" strokeWidth={isOrders ? 2.4 : 1.8} />
          <span className="truncate px-1">{t.nav.orders}</span>
          {isOrders ? <span className="absolute top-0 h-[2.5px] w-6 rounded-full bg-luxora-gold" /> : null}
        </Link>
      </div>
    </nav>
  )
}
