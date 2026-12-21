import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import {
  ArrowLeft,
  ArrowRight,
  CircleAlert,
  Clock,
  Package,
  Phone,
  Search,
  ShoppingBag,
  Truck
} from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { useStore } from '../context/StoreContext'
import { formatPrice, formatShortDate, normalizeAlgerianMobile } from '../lib/format'
import type { OrderStatus } from '../lib/orders'

const STATUS_CHIP: Record<OrderStatus, string> = {
  pending: 'border-luxora-gold/40 bg-luxora-gold/10 text-luxora-goldLight',
  confirmed: 'border-sky-400/35 bg-sky-400/10 text-sky-200',
  shipped: 'border-violet-400/35 bg-violet-400/10 text-violet-200',
  delivered: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-200',
  cancelled: 'border-luxora-danger/40 bg-luxora-danger/10 text-luxora-danger'
}

export function OrdersPage() {
  const { lang, dir, t, orders } = useStore()
  const navigate = useNavigate()
  const [lookupNumber, setLookupNumber] = useState('')
  const [lookupPhone, setLookupPhone] = useState('')
  const [lookupError, setLookupError] = useState<string | null>(null)
  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

  const handleLookup = (e: FormEvent) => {
    e.preventDefault()
    const number = lookupNumber.trim().toUpperCase()
    const phone = normalizeAlgerianMobile(lookupPhone)
    if (!number || !phone) {
      setLookupError(t.orders.lookupError)
      return
    }
    const found = orders.find(
      (order) =>
        order.number.toUpperCase() === number && normalizeAlgerianMobile(order.customer.phone) === phone
    )
    if (!found) {
      setLookupError(t.orders.notFound)
      return
    }
    setLookupError(null)
    navigate(`/order/${found.number}`)
  }

  return (
    <div className="relative overflow-hidden bg-luxora-black">
      {/* Header */}
      <section className="relative overflow-hidden pb-10 pt-10 lg:pb-14 lg:pt-16">
        <div className="pointer-events-none absolute inset-0 pattern-zellige opacity-[0.05]" aria-hidden="true" />
        <div className="pointer-events-none absolute start-1/2 top-[-120px] h-[360px] w-[560px] -translate-x-1/2 rounded-full bg-luxora-gold/[0.13] blur-[110px]" aria-hidden="true" />
        <div className="container-x relative flex flex-col items-center text-center">
          <span className="eyebrow eyebrow-center">{t.orders.eyebrow}</span>
          <h1 className="mt-4 max-w-3xl text-[1.9rem] font-bold leading-[1.35] text-luxora-cream sm:text-4xl">
            {t.orders.title.split(' ').slice(0, -1).join(' ')}{' '}
            <span className="gold-text">{t.orders.title.split(' ').slice(-1)}</span>
          </h1>
          <p className="mt-4 max-w-2xl text-[14.5px] leading-8 text-luxora-muted">{t.orders.text}</p>
        </div>
      </section>

      <section className="relative pb-20 lg:pb-24">
        <div className="container-x">
          <div className="grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
            {/* Lookup */}
            <Reveal className="rounded-[1.8rem] border border-luxora-gold/25 bg-[#0d0c10] p-5 shadow-modal sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-sheen text-luxora-black shadow-gold">
                  <Search className="h-5 w-5" strokeWidth={2.2} />
                </span>
                <div>
                  <h2 className="text-base font-bold text-luxora-cream sm:text-lg">{t.orders.lookupTitle}</h2>
                  <p className="mt-0.5 text-xs text-luxora-muted">{t.orders.lookupText}</p>
                </div>
              </div>

              <form onSubmit={handleLookup} noValidate className="mt-6 space-y-4">
                <div>
                  <label htmlFor="lookup-number" className="field-label">
                    {t.orders.orderNumber}
                  </label>
                  <div className="relative">
                    <Package className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-luxora-gold/75" />
                    <input
                      id="lookup-number"
                      type="text"
                      dir="ltr"
                      value={lookupNumber}
                      onChange={(e) => {
                        setLookupNumber(e.target.value)
                        setLookupError(null)
                      }}
                      placeholder={t.orders.orderNumberPh}
                      autoComplete="off"
                      spellCheck={false}
                      className="field num ps-11 text-start uppercase placeholder:normal-case"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="lookup-phone" className="field-label">
                    {t.orders.phone}
                  </label>
                  <div className="relative" dir="ltr">
                    <Phone className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-luxora-gold/75" />
                    <input
                      id="lookup-phone"
                      type="tel"
                      inputMode="tel"
                      dir="ltr"
                      value={lookupPhone}
                      onChange={(e) => {
                        setLookupPhone(e.target.value)
                        setLookupError(null)
                      }}
                      placeholder={t.orders.phonePh}
                      autoComplete="tel"
                      className="field num ps-11 text-start"
                    />
                  </div>
                </div>

                {lookupError ? (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-luxora-danger/30 bg-luxora-danger/[0.08] px-3.5 py-3 text-xs font-semibold leading-6 text-luxora-danger"
                  >
                    <CircleAlert className="mt-1 h-3.5 w-3.5 shrink-0" />
                    {lookupError}
                  </p>
                ) : null}

                <button type="submit" className="btn-gold btn-shine btn-lg w-full">
                  <Search className="h-4 w-4" />
                  {t.orders.track}
                </button>
              </form>

              <p className="mt-5 flex items-start gap-2 border-t border-white/[0.07] pt-4 text-[11.5px] leading-6 text-luxora-muted/80">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-luxora-gold" />
                {t.order.noteNoWhatsApp}
              </p>
            </Reveal>

            {/* Saved orders */}
            <Reveal delay={100}>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-luxora-cream sm:text-lg">{t.orders.listTitle}</h2>
                  <p className="mt-1 text-xs leading-6 text-luxora-muted">{t.orders.listText}</p>
                </div>
                {orders.length > 0 ? (
                  <span className="num shrink-0 rounded-full border border-luxora-gold/25 bg-luxora-gold/10 px-3 py-1 text-[11px] font-bold text-luxora-goldLight">
                    {orders.length}
                  </span>
                ) : null}
              </div>

              {orders.length === 0 ? (
                <div className="mt-4 rounded-[1.8rem] border border-dashed border-luxora-gold/25 bg-white/[0.02] px-6 py-12 text-center">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-luxora-gold/25 bg-luxora-gold/[0.07] text-luxora-goldLight">
                    <ShoppingBag className="h-7 w-7" strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-luxora-cream">{t.orders.empty}</h3>
                  <p className="mx-auto mt-2 max-w-sm text-[13px] leading-7 text-luxora-muted">{t.orders.emptyText}</p>
                  <Link to="/shop" className="btn-gold btn-md mt-6">
                    {t.orders.emptyCta}
                    <Arrow className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                <ul className="mt-4 space-y-3">
                  {orders.map((order) => {
                    const totalQty = order.items.reduce((sum, item) => sum + item.qty, 0)
                    return (
                      <li key={order.number}>
                        <Link
                          to={`/order/${order.number}`}
                          className="group block rounded-[1.6rem] border border-white/[0.08] bg-white/[0.025] p-4 transition-all duration-300 hover:border-luxora-gold/45 hover:bg-white/[0.045] sm:p-5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="num inline-flex items-center gap-2 text-sm font-extrabold tracking-wide text-luxora-goldLight">
                              <Package className="h-4 w-4" />
                              {order.number}
                            </span>
                            <span
                              className={clsx(
                                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-bold',
                                STATUS_CHIP[order.status] ?? STATUS_CHIP.pending
                              )}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {t.order.statusLabels[order.status]}
                            </span>
                          </div>

                          <div className="mt-4 flex items-center gap-3">
                            <div className="flex -space-x-3 rtl:space-x-reverse">
                              {order.items.slice(0, 3).map((item) => (
                                <span
                                  key={`${item.productId}-${item.size ?? 'one'}`}
                                  className="h-12 w-10 overflow-hidden rounded-lg border-2 border-[#0d0c10] bg-[#e9dfcf]"
                                >
                                  <img src={item.image} alt="" aria-hidden="true" className="h-full w-full object-cover" />
                                </span>
                              ))}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="line-clamp-1 text-[13px] font-semibold text-luxora-cream">
                                {order.items.map((item) => item.name[lang]).join('، ')}
                              </p>
                              <p className="num mt-1 flex flex-wrap items-center gap-x-2 text-[11.5px] text-luxora-muted">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {formatShortDate(order.createdAt, lang)}
                                </span>
                                <span className="text-white/20">·</span>
                                <span>
                                  {totalQty} {t.orders.itemsLabel}
                                </span>
                              </p>
                            </div>
                            <div className="shrink-0 text-end">
                              <p className="num text-[15px] font-extrabold text-luxora-goldLight">
                                {formatPrice(order.total, lang)}
                              </p>
                              <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-luxora-muted transition group-hover:text-luxora-goldLight">
                                {t.orders.details}
                                <Arrow className="h-3.5 w-3.5" />
                              </p>
                            </div>
                          </div>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  )
}
