import { useState } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import {
  ArrowLeft,
  ArrowRight,
  Database,
  FileText,
  Globe2,
  Package,
  ShoppingBag
} from 'lucide-react'
import { Logo } from '../components/Logo'
import { useStore } from '../context/StoreContext'
import { formatShortDate } from '../lib/format'
import { ContentTab } from './admin/ContentTab'
import { DataTab } from './admin/DataTab'
import { OrdersTab } from './admin/OrdersTab'
import { ProductsTab } from './admin/ProductsTab'
import { SOURCE_CHIP } from './admin/adminUtils'

type AdminTab = 'products' | 'orders' | 'content' | 'data'

function StatCard({
  value,
  label,
  testId,
  tone
}: {
  value: number
  label: string
  testId: string
  tone?: 'gold' | 'danger'
}) {
  const accent = tone && value > 0 ? (tone === 'danger' ? 'text-luxora-danger' : 'text-luxora-goldLight') : 'text-luxora-cream'
  return (
    <div
      data-testid={testId}
      className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3.5"
    >
      <p className={clsx('num text-2xl font-extrabold leading-none', accent)}>{value}</p>
      <p className="mt-1.5 text-[11.5px] font-semibold text-luxora-muted">{label}</p>
    </div>
  )
}

export function AdminPage() {
  const { lang, dir, t, toggleLang, catalog, catalogSource, products, orders } = useStore()
  const [tab, setTab] = useState<AdminTab>('products')
  const BackArrow = dir === 'rtl' ? ArrowRight : ArrowLeft

  const titleWords = t.admin.title.split(' ')
  const titleHead = titleWords.slice(0, -1).join(' ')
  const titleTail = titleWords.slice(-1).join(' ')

  const lowStock = products.filter((product) => product.stock > 0 && product.stock <= 3).length
  const outOfStock = products.filter((product) => product.stock <= 0).length

  const tabItems: Array<{ id: AdminTab; label: string; icon: typeof ShoppingBag }> = [
    { id: 'products', label: t.admin.tabs.products, icon: ShoppingBag },
    { id: 'orders', label: t.admin.tabs.orders, icon: Package },
    { id: 'content', label: t.admin.tabs.content, icon: FileText },
    { id: 'data', label: t.admin.tabs.data, icon: Database }
  ]

  return (
    <div
      dir={dir}
      data-testid="admin-page"
      className="relative min-h-screen overflow-x-hidden bg-luxora-black text-luxora-cream"
    >
      <div
        className="pointer-events-none absolute inset-0 pattern-zellige opacity-[0.035]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-32 start-1/2 h-[420px] w-[640px] -translate-x-1/2 rounded-full bg-luxora-gold/[0.09] blur-[120px]"
        aria-hidden="true"
      />

      <header className="sticky top-0 z-40 border-b border-luxora-gold/15 bg-[#08080a]/90 backdrop-blur-xl">
        <div className="container-x flex flex-wrap items-center justify-between gap-2.5 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Logo size="sm" />
            <span className="hidden h-6 w-px bg-white/10 sm:block" aria-hidden="true" />
            <span className="hidden rounded-full border border-luxora-gold/25 bg-luxora-gold/[0.08] px-3 py-1 text-[10.5px] font-bold text-luxora-goldLight sm:inline-flex">
              {t.admin.eyebrow}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              data-testid="admin-lang-toggle"
              className="btn-ghost-cream btn-sm h-9 px-3.5"
            >
              <Globe2 className="h-3.5 w-3.5" />
              {lang === 'ar' ? 'FR' : 'AR'}
            </button>
            <Link
              to="/"
              data-testid="admin-back-store"
              className="btn-outline-gold btn-sm h-9 px-3.5"
            >
              <BackArrow className="h-3.5 w-3.5" />
              {t.admin.backToStore}
            </Link>
          </div>
        </div>
      </header>

      <main className="container-x relative pb-16 pt-7 sm:pt-9 lg:pb-20 lg:pt-11">
        <section className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0">
            <span className="eyebrow">{t.admin.eyebrow}</span>
            <h1 className="mt-3 text-[1.85rem] font-bold leading-[1.35] text-luxora-cream sm:text-4xl">
              {titleHead} <span className="gold-text">{titleTail}</span>
            </h1>
            <p className="mt-3 max-w-2xl text-[13.5px] leading-7 text-luxora-muted sm:text-sm">
              {t.admin.text}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="admin-source-badge"
              className={clsx(
                'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11.5px] font-bold',
                SOURCE_CHIP[catalogSource]
              )}
            >
              <Database className="h-3.5 w-3.5" />
              {t.admin.source[catalogSource]}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] text-luxora-muted">
              <span>{t.admin.updated}</span>
              <span className="num">{formatShortDate(catalog.updatedAt, lang)}</span>
            </span>
          </div>
        </section>

        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          <StatCard
            value={products.length}
            label={t.admin.stats.products}
            testId="admin-stat-products"
          />
          <StatCard value={orders.length} label={t.admin.stats.orders} testId="admin-stat-orders" />
          <StatCard
            value={lowStock}
            label={t.admin.stats.lowStock}
            testId="admin-stat-low-stock"
            tone="gold"
          />
          <StatCard
            value={outOfStock}
            label={t.admin.stats.outOfStock}
            testId="admin-stat-out-of-stock"
            tone="danger"
          />
        </div>

        <div
          role="tablist"
          aria-label={t.admin.eyebrow}
          className="no-scrollbar mt-7 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
        >
          {tabItems.map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`admin-tab-${item.id}`}
                aria-selected={active}
                aria-controls={`admin-panel-${item.id}`}
                data-testid={`admin-tab-${item.id}`}
                onClick={() => setTab(item.id)}
                className={clsx(
                  'inline-flex h-11 shrink-0 items-center gap-2 rounded-2xl border px-4 text-[13px] font-bold transition-all duration-300 focus-visible:ring-2 focus-visible:ring-luxora-gold/60',
                  active
                    ? 'border-luxora-gold/55 bg-luxora-gold/[0.13] text-luxora-goldLight shadow-gold'
                    : 'border-white/[0.08] bg-white/[0.025] text-luxora-cream/75 hover:border-luxora-gold/30 hover:text-luxora-cream'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
                {item.id === 'orders' && orders.length > 0 ? (
                  <span className="num rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-extrabold">
                    {orders.length}
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>

        <div
          id={`admin-panel-${tab}`}
          role="tabpanel"
          aria-labelledby={`admin-tab-${tab}`}
          className="mt-5"
        >
          {tab === 'products' ? <ProductsTab /> : null}
          {tab === 'orders' ? <OrdersTab /> : null}
          {tab === 'content' ? <ContentTab /> : null}
          {tab === 'data' ? <DataTab /> : null}
        </div>
      </main>
    </div>
  )
}
