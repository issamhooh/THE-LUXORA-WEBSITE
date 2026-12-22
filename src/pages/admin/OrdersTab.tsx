import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MessageCircle,
  Package,
  Trash2,
  Truck,
  Wallet
} from 'lucide-react'
import { ConfirmDialog, type ConfirmState } from '../../components/admin/ConfirmDialog'
import { useStore } from '../../context/StoreContext'
import { wilayaLabel } from '../../data/wilayas'
import { formatDate, formatPrice, formatShortDate } from '../../lib/format'
import {
  ORDER_STATUSES,
  orderWhatsAppLink,
  type Order,
  type OrderStatus
} from '../../lib/orders'
import { deliveryEstimate, deliveryMethodLabel, paymentMethodLabel } from '../../lib/shipping'

const STATUS_CHIP: Record<OrderStatus, string> = {
  pending: 'border-luxora-gold/40 bg-luxora-gold/10 text-luxora-goldLight',
  confirmed: 'border-sky-400/35 bg-sky-400/10 text-sky-200',
  shipped: 'border-violet-400/35 bg-violet-400/10 text-violet-200',
  delivered: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-200',
  cancelled: 'border-luxora-danger/40 bg-luxora-danger/10 text-luxora-danger'
}

const ICON_BTN =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-luxora-cream/75 transition hover:border-luxora-gold/45 hover:text-luxora-goldLight focus-visible:ring-2 focus-visible:ring-luxora-gold/60'
const DANGER_BTN =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-luxora-cream/75 transition hover:border-luxora-danger/50 hover:text-luxora-danger focus-visible:ring-2 focus-visible:ring-luxora-danger/60'

export function OrdersTab() {
  const { lang, t, orders, updateOrderStatus, removeOrder, notify } = useStore()
  const [filter, setFilter] = useState<'all' | OrderStatus>('all')
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [confirm, setConfirm] = useState<ConfirmState | null>(null)

  const filteredOrders = useMemo(
    () => (filter === 'all' ? orders : orders.filter((order) => order.status === filter)),
    [orders, filter]
  )

  const toggleExpanded = (number: string) => {
    setExpanded((prev) => ({ ...prev, [number]: !prev[number] }))
  }

  const handleStatusChange = (number: string, status: OrderStatus) => {
    updateOrderStatus(number, status)
    notify(t.admin.orders.statusUpdated)
  }

  const requestDeleteOrder = (order: Order) => {
    setConfirm({
      title: t.admin.orders.deleteConfirm.replace('{number}', order.number),
      confirmLabel: t.admin.common.delete,
      cancelLabel: t.admin.common.cancel,
      danger: true,
      onConfirm: () => {
        removeOrder(order.number)
        notify(t.admin.orders.deleted)
      }
    })
  }

  return (
    <section
      data-testid="admin-orders-panel"
      className="rounded-[1.75rem] border border-white/[0.08] bg-[#0d0c10]/80 p-4 shadow-modal sm:p-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-luxora-cream sm:text-xl">{t.admin.orders.title}</h2>
          <p className="mt-1.5 max-w-2xl text-[12.5px] leading-6 text-luxora-muted">
            {t.admin.orders.text}
          </p>
        </div>
        {orders.length > 0 ? (
          <div className="w-full shrink-0 lg:w-60">
            <label htmlFor="admin-order-filter" className="field-label">
              {t.admin.orders.filterLabel}
            </label>
            <select
              id="admin-order-filter"
              data-testid="admin-order-filter"
              value={filter}
              onChange={(event) => setFilter(event.target.value as 'all' | OrderStatus)}
              className="field h-10 py-0 text-[12.5px] font-semibold"
            >
              <option value="all">{t.admin.orders.all}</option>
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {t.order.statusLabels[status]}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      {orders.length === 0 ? (
        <div
          data-testid="admin-orders-empty"
          className="mt-5 rounded-2xl border border-dashed border-luxora-gold/25 bg-white/[0.02] px-5 py-12 text-center"
        >
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-luxora-gold/25 bg-luxora-gold/[0.07] text-luxora-goldLight">
            <Package className="h-7 w-7" strokeWidth={1.6} />
          </span>
          <h3 className="mt-4 text-base font-bold text-luxora-cream">{t.admin.orders.empty}</h3>
          <p className="mx-auto mt-2 max-w-sm text-[12.5px] leading-6 text-luxora-muted">
            {t.admin.orders.emptyText}
          </p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div
          data-testid="admin-orders-no-match"
          className="mt-5 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-10 text-center"
        >
          <h3 className="text-base font-bold text-luxora-cream">{t.admin.orders.noMatch}</h3>
          <button
            type="button"
            data-testid="admin-orders-clear-filter"
            onClick={() => setFilter('all')}
            className="btn-outline-gold btn-sm mt-4 h-9"
          >
            {t.admin.common.clearFilters}
          </button>
        </div>
      ) : (
        <ul className="mt-5 space-y-3" data-testid="admin-orders-list">
          {filteredOrders.map((order) => {
            const isExpanded = !!expanded[order.number]
            const waLink = orderWhatsAppLink(order, lang)
            const itemsCount = order.items.reduce((sum, item) => sum + item.qty, 0)
            return (
              <li
                key={order.number}
                data-testid={`admin-order-row-${order.number}`}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3.5 transition hover:border-luxora-gold/25 sm:p-4"
              >
                <div className="flex flex-col gap-3.5 xl:flex-row xl:items-start xl:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                      <span className="num inline-flex items-center gap-1.5 text-sm font-extrabold tracking-wide text-luxora-goldLight">
                        <Package className="h-4 w-4" />
                        {order.number}
                      </span>
                      <span
                        className={clsx(
                          'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold',
                          STATUS_CHIP[order.status] ?? STATUS_CHIP.pending
                        )}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {t.order.statusLabels[order.status]}
                      </span>
                      <span className="num text-[11.5px] text-luxora-muted">
                        {formatShortDate(order.createdAt, lang)}
                      </span>
                    </div>
                    <p className="mt-1.5 break-words text-[13px] font-semibold text-luxora-cream">
                      {order.customer.fullName}
                      <span className="mx-1.5 text-luxora-muted/50">·</span>
                      <span className="num font-normal text-luxora-muted" dir="ltr">
                        {order.customer.phone}
                      </span>
                    </p>
                    <p className="mt-0.5 break-words text-[11.5px] text-luxora-muted">
                      {wilayaLabel(order.customer.wilayaCode, lang)} — {order.customer.commune}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor={`order-status-${order.number}`} className="sr-only">
                      {t.admin.orders.status}
                    </label>
                    <select
                      id={`order-status-${order.number}`}
                      data-testid={`order-status-${order.number}`}
                      value={order.status}
                      onChange={(event) =>
                        handleStatusChange(order.number, event.target.value as OrderStatus)
                      }
                      aria-label={t.admin.orders.status}
                      className="field h-9 w-auto min-w-[136px] py-0 text-[12px] font-semibold"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {t.order.statusLabels[status]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => toggleExpanded(order.number)}
                      data-testid={`order-details-${order.number}`}
                      aria-expanded={isExpanded}
                      className="btn-ghost-cream btn-sm h-9 px-3 text-[12px]"
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                      {isExpanded ? t.admin.orders.hideDetails : t.admin.orders.details}
                    </button>
                    <Link
                      to={`/order/${order.number}`}
                      data-testid={`order-open-${order.number}`}
                      aria-label={t.admin.orders.open}
                      title={t.admin.orders.open}
                      className={ICON_BTN}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    {waLink ? (
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`order-wa-${order.number}`}
                        aria-label={t.admin.orders.whatsapp}
                        title={t.admin.orders.whatsapp}
                        className={ICON_BTN}
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => requestDeleteOrder(order)}
                      data-testid={`order-delete-${order.number}`}
                      aria-label={t.admin.common.delete}
                      title={t.admin.common.delete}
                      className={DANGER_BTN}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    {order.items.length > 0 ? (
                      <div className="flex shrink-0 -space-x-2.5 rtl:space-x-reverse">
                        {order.items.slice(0, 3).map((item, index) => (
                          <span
                            key={`${item.productId}-${item.size ?? ''}-${index}`}
                            className="h-10 w-8 overflow-hidden rounded-lg border-2 border-[#0d0c10] bg-[#e9dfcf]"
                          >
                            {item.image ? (
                              <img src={item.image} alt="" className="h-full w-full object-cover" />
                            ) : null}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    <p className="line-clamp-1 min-w-0 text-[12.5px] font-semibold text-luxora-cream/85">
                      {order.items
                        .map(
                          (item) =>
                            `${item.name[lang]}${item.size ? ` (${item.size})` : ''} ×${item.qty}`
                        )
                        .join(' · ')}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-luxora-muted">
                    <span className="num">{itemsCount}</span> {t.admin.orders.itemsCount}
                  </span>
                  <span className="num shrink-0 text-sm font-extrabold text-luxora-goldLight">
                    {formatPrice(order.total, lang)}
                  </span>
                </div>

                {isExpanded ? (
                  <div
                    data-testid={`admin-order-details-panel-${order.number}`}
                    className="mt-4 grid gap-4 rounded-2xl border border-white/[0.07] bg-black/25 p-4 lg:grid-cols-2"
                  >
                    <div className="min-w-0">
                      <h4 className="text-[11.5px] font-bold text-luxora-goldLight">
                        {t.admin.orders.items}
                      </h4>
                      <ul className="mt-2.5 space-y-2.5">
                        {order.items.map((item, index) => (
                          <li
                            key={`${item.productId}-${item.size ?? ''}-${index}`}
                            className="flex items-center gap-3"
                          >
                            <span className="h-11 w-9 shrink-0 overflow-hidden rounded-lg bg-[#e9dfcf]">
                              {item.image ? (
                                <img src={item.image} alt="" className="h-full w-full object-cover" />
                              ) : null}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="break-words text-[12.5px] font-semibold text-luxora-cream">
                                {item.name[lang]}
                                {item.size ? (
                                  <span className="num text-luxora-muted"> · {item.size}</span>
                                ) : null}
                              </p>
                              <p className="num text-[11px] text-luxora-muted">
                                {formatPrice(item.price, lang)} × {item.qty}
                              </p>
                            </div>
                            <span className="num shrink-0 text-[12.5px] font-bold text-luxora-goldLight">
                              {formatPrice(item.price * item.qty, lang)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="min-w-0 space-y-4">
                      <div>
                        <h4 className="text-[11.5px] font-bold text-luxora-goldLight">
                          {t.admin.orders.customer}
                        </h4>
                        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[12px] leading-6">
                          <dt className="text-luxora-muted">{t.checkout.fullName}</dt>
                          <dd className="min-w-0 break-words font-semibold text-luxora-cream">
                            {order.customer.fullName}
                          </dd>
                          <dt className="text-luxora-muted">{t.checkout.phone}</dt>
                          <dd className="min-w-0 break-words font-semibold text-luxora-cream">
                            <span className="num" dir="ltr">
                              {order.customer.phone}
                            </span>
                          </dd>
                          <dt className="text-luxora-muted">{t.checkout.wilaya}</dt>
                          <dd className="min-w-0 break-words font-semibold text-luxora-cream">
                            <span className="num" dir="ltr">
                              {String(order.customer.wilayaCode).padStart(2, '0')}
                            </span>{' '}
                            — {wilayaLabel(order.customer.wilayaCode, lang)}
                          </dd>
                          <dt className="text-luxora-muted">{t.checkout.commune}</dt>
                          <dd className="min-w-0 break-words font-semibold text-luxora-cream">
                            {order.customer.commune}
                          </dd>
                          <dt className="text-luxora-muted">{t.checkout.address}</dt>
                          <dd className="min-w-0 break-words font-semibold text-luxora-cream">
                            {order.customer.address}
                          </dd>
                          {order.customer.note ? (
                            <>
                              <dt className="text-luxora-muted">{t.admin.orders.note}</dt>
                              <dd className="min-w-0 whitespace-pre-line break-words font-semibold text-luxora-cream">
                                {order.customer.note}
                              </dd>
                            </>
                          ) : null}
                        </dl>
                      </div>

                      <div className="border-t border-white/[0.06] pt-3.5">
                        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[12px] leading-6">
                          <dt className="text-luxora-muted">{t.admin.orders.delivery}</dt>
                          <dd className="min-w-0 break-words font-semibold text-luxora-cream">
                            <span className="inline-flex flex-wrap items-center gap-1.5">
                              <Truck className="h-3.5 w-3.5 shrink-0 text-luxora-gold" />
                              {deliveryMethodLabel(order.deliveryMethod, lang)}
                              <span className="text-luxora-muted">·</span>
                              {deliveryEstimate(order.customer.wilayaCode, lang)}
                            </span>
                          </dd>
                          <dt className="text-luxora-muted">{t.admin.orders.payment}</dt>
                          <dd className="min-w-0 break-words font-semibold text-luxora-cream">
                            <span className="inline-flex flex-wrap items-center gap-1.5">
                              <Wallet className="h-3.5 w-3.5 shrink-0 text-luxora-gold" />
                              {paymentMethodLabel(order.paymentMethod, lang)}
                            </span>
                          </dd>
                          <dt className="text-luxora-muted">{t.admin.orders.date}</dt>
                          <dd className="min-w-0 font-semibold text-luxora-cream">
                            {formatDate(order.createdAt, lang)}
                          </dd>
                          <dt className="text-luxora-muted">{t.admin.orders.total}</dt>
                          <dd className="num text-sm font-extrabold text-luxora-goldLight">
                            {formatPrice(order.total, lang)}
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}

      <ConfirmDialog state={confirm} onClose={() => setConfirm(null)} />
    </section>
  )
}
