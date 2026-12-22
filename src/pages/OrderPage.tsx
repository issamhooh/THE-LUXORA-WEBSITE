import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import clsx from 'clsx'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Printer,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
  Wallet
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { STORE_CONFIG } from '../config'
import { findWilaya, wilayaLabel } from '../data/wilayas'
import { formatDate, formatPrice } from '../lib/format'
import { buildOrderMessage, orderWhatsAppLink, type OrderStatus } from '../lib/orders'
import { deliveryEstimate, deliveryMethodLabel, paymentMethodLabel } from '../lib/shipping'

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'border-luxora-gold/40 bg-luxora-gold/10 text-luxora-goldLight',
  confirmed: 'border-sky-400/35 bg-sky-400/10 text-sky-200',
  shipped: 'border-violet-400/35 bg-violet-400/10 text-violet-200',
  delivered: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-200',
  cancelled: 'border-luxora-danger/40 bg-luxora-danger/10 text-luxora-danger'
}

function stageOf(status: OrderStatus): number {
  switch (status) {
    case 'confirmed':
      return 1
    case 'shipped':
      return 2
    case 'delivered':
      return 3
    case 'cancelled':
      return -1
    default:
      return 0
  }
}

export function OrderPage() {
  const { number } = useParams<{ number: string }>()
  const { lang, dir, t, findOrder, notify } = useStore()
  const [copied, setCopied] = useState(false)
  const order = number ? findOrder(number) : undefined
  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [number])

  useEffect(() => {
    document.title = order ? `${order.number} | THE LUXORA` : `${t.order.notFoundTitle} | THE LUXORA`
  }, [order, t.order.notFoundTitle])

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2200)
    return () => window.clearTimeout(timer)
  }, [copied])

  if (!order) {
    return (
      <section className="relative flex min-h-[70vh] items-center overflow-hidden bg-luxora-black py-16">
        <div className="pointer-events-none absolute inset-0 pattern-zellige opacity-[0.05]" aria-hidden="true" />
        <div className="container-x relative">
          <div className="mx-auto max-w-lg rounded-[2rem] border border-luxora-gold/20 bg-white/[0.03] px-6 py-14 text-center shadow-modal sm:px-10">
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-luxora-gold/30 bg-luxora-gold/10 text-luxora-goldLight">
              <Package className="h-9 w-9" strokeWidth={1.5} />
            </span>
            <h1 className="mt-6 text-2xl font-bold text-luxora-cream">{t.order.notFoundTitle}</h1>
            <p className="mt-3 text-sm leading-7 text-luxora-muted">{t.order.notFoundText}</p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/orders" className="btn-gold btn-lg">
                {t.order.backToOrders}
              </Link>
              <Link to="/shop" className="btn-ghost-cream btn-lg">
                {t.orders.emptyCta}
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  const hasWhatsApp = Boolean(STORE_CONFIG.whatsappNumber)
  const waLink = orderWhatsAppLink(order, lang)
  const stage = stageOf(order.status)
  const statusStyle = STATUS_STYLES[order.status] ?? STATUS_STYLES.pending
  const wilaya = findWilaya(order.customer.wilayaCode)
  const wilayaText = wilayaLabel(order.customer.wilayaCode, lang)
  const estimate = deliveryEstimate(order.customer.wilayaCode, lang)
  const isCancelled = order.status === 'cancelled'

  const handleCopy = async () => {
    const text = buildOrderMessage(order, lang)
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const area = document.createElement('textarea')
        area.value = text
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        document.execCommand('copy')
        document.body.removeChild(area)
      }
      setCopied(true)
      notify(t.order.copied)
    } catch {
      // Clipboard may be blocked (permissions / insecure context); the user can still copy from the message.
    }
  }

  const handlePrint = () => window.print()

  const infoRows = [
    {
      icon: Package,
      label: t.order.number,
      value: <span className="num font-bold text-luxora-goldLight">{order.number}</span>
    },
    {
      icon: Clock,
      label: t.order.placedOn,
      value: <span className="num">{formatDate(order.createdAt, lang)}</span>
    },
    {
      icon: Wallet,
      label: t.order.paymentTitle,
      value: paymentMethodLabel(order.paymentMethod, lang)
    },
    {
      icon: Truck,
      label: t.order.deliveryTitle,
      value: (
        <>
          {deliveryMethodLabel(order.deliveryMethod, lang)}
          <span className="num block text-[11.5px] text-luxora-muted"> {estimate}</span>
        </>
      )
    }
  ]

  return (
    <div className="relative overflow-hidden bg-luxora-black" data-testid="order-page">
      <div className="pointer-events-none absolute inset-0 pattern-zellige opacity-[0.035] print:hidden" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-24 start-1/2 h-[440px] w-[600px] -translate-x-1/2 rounded-full bg-luxora-gold/[0.11] blur-[120px] print:hidden" aria-hidden="true" />

      {/* Hero */}
      <section className="relative border-b border-white/[0.06] pb-10 pt-10 lg:pb-14 lg:pt-14">
        <div className="container-x">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <div
              className={clsx(
                'relative flex h-[84px] w-[84px] items-center justify-center rounded-full border-2 animate-check-ring',
                isCancelled
                  ? 'border-luxora-danger/50 bg-luxora-danger/10 text-luxora-danger'
                  : 'border-luxora-gold/60 bg-gold-sheen text-luxora-black shadow-gold'
              )}
            >
              <span className="absolute inset-[-10px] rounded-full border border-luxora-gold/25" aria-hidden="true" />
              {isCancelled ? <Package className="h-9 w-9" /> : <CheckCircle2 className="h-11 w-11" strokeWidth={2.2} />}
            </div>

            <span className="eyebrow eyebrow-center mt-7">{t.order.eyebrow}</span>
            <h1 className="mt-4 text-[1.75rem] font-bold leading-[1.35] text-luxora-cream sm:text-[2.3rem]">
              {t.order.thanks}
            </h1>
            <p className="mt-4 max-w-2xl text-[14.5px] leading-8 text-luxora-muted">
              {hasWhatsApp ? t.order.text : t.order.textNoWhatsApp}
            </p>

            {/* Order number + status */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <span className="inline-flex h-11 items-center gap-2 rounded-full border border-luxora-gold/35 bg-luxora-gold/[0.08] px-4 text-sm font-bold text-luxora-goldLight">
                <Package className="h-4 w-4" />
                <span className="num tracking-wide" data-testid="order-number">{order.number}</span>
              </span>
              <span className={clsx('inline-flex h-11 items-center gap-2 rounded-full border px-4 text-xs font-bold', statusStyle)}>
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {t.order.statusLabels[order.status]}
              </span>
              {order.remoteForwarded ? (
                <span className="inline-flex h-11 items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 text-xs font-bold text-emerald-200">
                  <Check className="h-3.5 w-3.5" />
                  {lang === 'ar' ? 'أُرسل للمتجر' : 'Transmise au magasin'}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* WhatsApp banner (when configured) */}
      {hasWhatsApp && waLink ? (
        <section className="relative pt-8 no-print">
          <div className="container-x">
            <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-4 rounded-[1.6rem] border border-[#25d366]/30 bg-[#0f1a13] p-5 text-center sm:flex-row sm:text-start">
              <div className="flex flex-col items-center gap-3 sm:flex-row">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1f9d63] text-white">
                  <MessageCircle className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-sm font-bold text-luxora-cream">
                    {lang === 'ar' ? 'أرسلي الطلب للمتجر عبر واتساب' : 'Transmettez la commande au magasin sur WhatsApp'}
                  </p>
                  <p className="mt-1 text-[12px] leading-6 text-luxora-muted">{t.order.noteWhatsApp}</p>
                </div>
              </div>
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-md h-12 w-full shrink-0 bg-[#1f9d63] px-6 text-white hover:bg-[#24b372] sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" />
                {t.order.whatsapp}
              </a>
            </div>
          </div>
        </section>
      ) : null}

      {/* Content */}
      <section className="relative py-10 lg:py-14">
        <div className="container-x grid items-start gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-8">
          {/* Main column */}
          <div className="space-y-6">
            {/* Order info grid */}
            <div className="rounded-[1.8rem] border border-white/[0.08] bg-white/[0.025] p-5 shadow-modal sm:p-7 print-area">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-luxora-cream sm:text-lg">{t.order.orderSummary}</h2>
                <span className="inline-flex items-center gap-2 text-[11.5px] font-semibold text-luxora-muted">
                  <ShieldCheck className="h-4 w-4 text-luxora-gold" />
                  THE LUXORA
                </span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {infoRows.map((row) => (
                  <div key={row.label} className="flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-luxora-gold/10 text-luxora-goldLight">
                      <row.icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-luxora-muted">{row.label}</p>
                      <div className="mt-0.5 text-[13.5px] font-semibold text-luxora-cream">{row.value}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Items */}
              <ul className="mt-6 divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {order.items.map((item) => (
                  <li key={`${item.productId}-${item.size ?? 'one'}`} className="flex items-center gap-3.5 py-4">
                    <Link
                      to={`/product/${item.productId}`}
                      className="relative h-[78px] w-[62px] shrink-0 overflow-hidden rounded-xl bg-[#e9dfcf]"
                    >
                      <img src={item.image} alt={item.name[lang]} className="h-full w-full object-cover" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/product/${item.productId}`}
                        className="line-clamp-2 text-[13.5px] font-bold leading-snug text-luxora-cream transition hover:text-luxora-goldLight"
                      >
                        {item.name[lang]}
                      </Link>
                      <p className="num mt-1 text-[11.5px] text-luxora-muted">
                        {item.size ? `${t.cart.size}: ${item.size} · ` : ''}
                        {formatPrice(item.price, lang)} × {item.qty}
                      </p>
                    </div>
                    <span className="num shrink-0 text-sm font-extrabold text-luxora-goldLight">
                      {formatPrice(item.price * item.qty, lang)}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Totals */}
              <div className="mt-5 space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-luxora-muted">
                  <span>{t.checkout.subtotal}</span>
                  <span className="num font-semibold text-luxora-cream">{formatPrice(order.subtotal, lang)}</span>
                </div>
                <div className="flex items-center justify-between text-luxora-muted">
                  <span>
                    {t.checkout.shipping}
                    <span className="ms-1.5 text-[11px] text-luxora-muted/70">({deliveryMethodLabel(order.deliveryMethod, lang)})</span>
                  </span>
                  <span className="text-xs font-semibold text-luxora-goldLight" data-testid="order-shipping">{t.checkout.shippingTbd}</span>
                </div>
                <p className="text-[11px] leading-5 text-luxora-muted/70">{t.checkout.shippingNote}</p>
                <div className="flex items-baseline justify-between border-t border-luxora-gold/20 pt-3">
                  <span className="text-base font-bold text-luxora-cream">{t.checkout.total}</span>
                  <span className="num text-2xl font-extrabold text-luxora-goldLight" data-testid="order-total">{formatPrice(order.total, lang)}</span>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="rounded-[1.8rem] border border-white/[0.08] bg-white/[0.025] p-5 shadow-modal sm:p-7">
              <h2 className="text-base font-bold text-luxora-cream sm:text-lg">{t.order.timelineTitle}</h2>
              <ol className="mt-6 grid gap-5 sm:grid-cols-4 sm:gap-3">
                {t.order.timeline.map((label, i) => {
                  const done = !isCancelled && i <= stage
                  const current = !isCancelled && i === stage
                  return (
                    <li key={label} className="relative flex items-start gap-3 sm:flex-col sm:items-center sm:text-center">
                      {i < t.order.timeline.length - 1 ? (
                        <span
                          className={clsx(
                            'absolute top-4 hidden h-[2px] w-[calc(100%-2rem)] sm:block',
                            'start-[calc(50%+1rem)]',
                            done && i < stage ? 'bg-luxora-gold/60' : 'bg-white/10'
                          )}
                          aria-hidden="true"
                        />
                      ) : null}
                      <span
                        className={clsx(
                          'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold transition',
                          done
                            ? current
                              ? 'border-luxora-gold bg-gold-sheen text-luxora-black shadow-gold'
                              : 'border-luxora-gold/60 bg-luxora-gold/15 text-luxora-goldLight'
                            : 'border-white/15 bg-white/[0.03] text-luxora-muted/70'
                        )}
                      >
                        {done && !current ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                      </span>
                      <div>
                        <p className={clsx('text-[12.5px] font-bold leading-5', done ? 'text-luxora-cream' : 'text-luxora-muted')}>
                          {label}
                        </p>
                        {current ? (
                          <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-luxora-gold/10 px-2.5 py-0.5 text-[10px] font-bold text-luxora-goldLight">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-luxora-gold" />
                            {t.order.statusLabels[order.status]}
                          </span>
                        ) : null}
                      </div>
                    </li>
                  )
                })}
              </ol>
              {isCancelled ? (
                <p className="mt-5 rounded-xl border border-luxora-danger/25 bg-luxora-danger/[0.07] px-4 py-3 text-xs leading-6 text-luxora-danger">
                  {t.order.statusLabels.cancelled}
                </p>
              ) : null}
            </div>
          </div>

          {/* Side column */}
          <aside className="space-y-5 lg:sticky lg:top-[98px]">
            {/* Customer & delivery */}
            <div className="rounded-[1.8rem] border border-white/[0.08] bg-white/[0.025] p-5 shadow-modal sm:p-6">
              <h2 className="flex items-center gap-2 text-sm font-bold text-luxora-cream">
                <User className="h-4 w-4 text-luxora-gold" />
                {t.order.customerTitle}
              </h2>
              <dl className="mt-4 space-y-3 text-[13px]">
                <div>
                  <dt className="text-[11px] font-semibold text-luxora-muted">{t.checkout.fullName}</dt>
                  <dd className="mt-0.5 font-bold text-luxora-cream">{order.customer.fullName}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold text-luxora-muted">{t.checkout.phone}</dt>
                  <dd className="num mt-0.5 inline-flex items-center gap-1.5 font-bold text-luxora-cream" dir="ltr">
                    <Phone className="h-3.5 w-3.5 text-luxora-gold" />
                    {order.customer.phone}
                  </dd>
                </div>
              </dl>

              <div className="my-4 h-px bg-white/[0.07]" />

              <h3 className="flex items-center gap-2 text-sm font-bold text-luxora-cream">
                <MapPin className="h-4 w-4 text-luxora-gold" />
                {t.order.deliveryTitle}
              </h3>
              <dl className="mt-4 space-y-3 text-[13px]">
                <div className="flex items-start gap-2.5">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-luxora-gold/80" />
                  <div>
                    <dt className="text-[11px] font-semibold text-luxora-muted">{t.order.deliveryTitle}</dt>
                    <dd className="mt-0.5 font-bold text-luxora-cream">{deliveryMethodLabel(order.deliveryMethod, lang)}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-luxora-gold/80" />
                  <div>
                    <dt className="text-[11px] font-semibold text-luxora-muted">{t.checkout.wilaya}</dt>
                    <dd className="mt-0.5 font-bold text-luxora-cream">
                      {wilayaText || order.customer.wilayaCode}
                      {wilaya ? <span className="num block text-[11px] font-medium text-luxora-muted">{estimate}</span> : null}
                    </dd>
                  </div>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold text-luxora-muted">{t.checkout.commune}</dt>
                  <dd className="mt-0.5 font-semibold text-luxora-cream">{order.customer.commune}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold text-luxora-muted">{t.checkout.address}</dt>
                  <dd className="mt-0.5 leading-6 text-luxora-cream/85">{order.customer.address}</dd>
                </div>
                {order.customer.note ? (
                  <div className="rounded-xl border border-luxora-gold/20 bg-luxora-gold/[0.05] p-3">
                    <dt className="text-[11px] font-semibold text-luxora-goldLight">{t.checkout.note}</dt>
                    <dd className="mt-1 leading-6 text-luxora-cream/85">{order.customer.note}</dd>
                  </div>
                ) : null}
              </dl>
            </div>

            {/* Actions */}
            <div className="space-y-2.5 no-print">
              <div className="grid grid-cols-2 gap-2.5">
                <button type="button" onClick={handleCopy} className="btn-ghost-cream btn-md w-full">
                  {copied ? <Check className="h-4 w-4 text-luxora-goldLight" /> : <Copy className="h-4 w-4" />}
                  {copied ? t.order.copied : t.order.copy}
                </button>
                <button type="button" onClick={handlePrint} className="btn-ghost-cream btn-md w-full">
                  <Printer className="h-4 w-4" />
                  {t.order.print}
                </button>
              </div>
              <Link to="/orders" className="btn-outline-gold btn-md w-full">
                <Clock className="h-4 w-4" />
                {t.order.track}
              </Link>
              <Link to="/shop" className="btn-gold btn-md w-full">
                <ShoppingBag className="h-4 w-4" />
                {t.order.continue}
                <Arrow className="h-4 w-4" />
              </Link>
              {!hasWhatsApp ? (
                <p className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3 text-[11.5px] leading-6 text-luxora-muted">
                  {t.order.noteNoWhatsApp}
                </p>
              ) : null}
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}
