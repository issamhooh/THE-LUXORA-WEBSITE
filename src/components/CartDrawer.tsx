import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../lib/format'

export function CartDrawer() {
  const {
    cartOpen,
    setCartOpen,
    detailedCart,
    cartCount,
    subtotal,
    updateQty,
    removeFromCart,
    lang,
    dir,
    t
  } = useStore()
  const closeBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!cartOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [cartOpen, setCartOpen])

  if (!cartOpen) return null

  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight
  const close = () => setCartOpen(false)

  return createPortal(
    <div className="fixed inset-0 z-[80] flex" role="dialog" aria-modal="true" aria-label={t.cart.title} data-testid="cart-drawer">
      <button
        type="button"
        aria-label={t.common.close}
        onClick={close}
        className="absolute inset-0 animate-overlay-in cursor-default bg-black/70 backdrop-blur-sm"
      />
      <aside className="drawer-panel relative z-10 ms-auto flex h-full w-full max-w-[27rem] flex-col border-s border-luxora-gold/20 bg-[#0c0c10] shadow-modal">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-bold text-luxora-cream">{t.cart.title}</h2>
            <span className="num rounded-full bg-luxora-gold/15 px-2.5 py-0.5 text-xs font-bold text-luxora-goldLight">
              {cartCount}
            </span>
          </div>
          <button
            ref={closeBtn}
            type="button"
            onClick={close}
            aria-label={t.common.close}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-luxora-cream/80 transition hover:border-luxora-gold/50 hover:text-luxora-goldLight"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {detailedCart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-luxora-gold/25 bg-luxora-gold/[0.07] text-luxora-gold">
              <ShoppingBag className="h-8 w-8" strokeWidth={1.6} />
            </div>
            <h3 className="mt-5 text-xl font-bold text-luxora-cream">{t.cart.empty}</h3>
            <p className="mt-2 max-w-xs text-sm leading-7 text-luxora-muted">{t.cart.emptyText}</p>
            <Link to="/shop" onClick={close} className="btn-gold btn-md mt-6">
              {t.cart.continue}
              <Arrow className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Items */}
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
              {detailedCart.map((line) => {
                const atMax = line.qty >= line.product.stock
                return (
                  <div
                    key={`${line.productId}-${line.size ?? 'one'}`}
                    className="flex gap-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-2.5"
                  >
                    <Link
                      to={`/product/${line.productId}`}
                      onClick={close}
                      className="relative h-[104px] w-[84px] shrink-0 overflow-hidden rounded-xl bg-[#e9dfcf]"
                    >
                      <img src={line.product.image} alt={line.product.name[lang]} className="h-full w-full object-cover" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${line.productId}`}
                          onClick={close}
                          className="line-clamp-2 text-[13.5px] font-bold leading-snug text-luxora-cream transition hover:text-luxora-goldLight"
                        >
                          {line.product.name[lang]}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(line.productId, line.size)}
                          aria-label={t.cart.remove}
                          className="shrink-0 rounded-full p-1.5 text-luxora-muted/70 transition hover:bg-luxora-danger/10 hover:text-luxora-danger"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      {line.size ? (
                        <span className="num mt-1 inline-flex w-fit rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-semibold text-luxora-muted">
                          {t.cart.size}: {line.size}
                        </span>
                      ) : null}
                      <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                        <div className="inline-flex h-8 items-center rounded-full border border-white/12 bg-white/[0.04]">
                          <button
                            type="button"
                            onClick={() => updateQty(line.productId, line.size, line.qty - 1)}
                            aria-label={t.cart.decrease}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-luxora-cream transition hover:bg-luxora-gold/15 hover:text-luxora-goldLight"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="num min-w-6 text-center text-[13px] font-bold" data-testid={`cart-qty-${line.productId}`}>
                            {line.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(line.productId, line.size, line.qty + 1)}
                            disabled={atMax}
                            aria-label={t.cart.increase}
                            title={atMax ? t.cart.maxStock : undefined}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-luxora-cream transition hover:bg-luxora-gold/15 hover:text-luxora-goldLight disabled:opacity-30"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="num text-sm font-extrabold text-luxora-goldLight">
                          {formatPrice(line.lineTotal, lang)}
                        </span>
                      </div>
                      {atMax ? (
                        <p className="mt-1.5 text-[10.5px] font-semibold text-luxora-gold/80">{t.cart.maxStock}</p>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Footer */}
            <div className="border-t border-white/[0.07] bg-white/[0.02] px-5 pb-5 pt-4 sm:px-6">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-luxora-muted">{t.cart.subtotal}</span>
                <span className="num text-xl font-extrabold text-luxora-goldLight">{formatPrice(subtotal, lang)}</span>
              </div>
              <p className="mt-1 text-[11.5px] text-luxora-muted/70">{t.cart.shippingNote}</p>
              <Link to="/checkout" onClick={close} className="btn-gold btn-lg mt-4 w-full">
                {t.cart.checkout}
                <Arrow className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={close}
                className="mt-2.5 w-full rounded-full py-2 text-[13px] font-semibold text-luxora-muted transition hover:text-luxora-goldLight"
              >
                {t.cart.continue}
              </button>
              <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-luxora-muted/70">
                <Truck className="h-3.5 w-3.5 text-luxora-gold" />
                {t.cart.secure}
              </p>
            </div>
          </>
        )}
      </aside>
    </div>,
    document.body
  )
}
