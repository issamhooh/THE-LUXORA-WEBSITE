import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Search, TrendingUp, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Price } from './ui'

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

export function SearchOverlay() {
  const { searchOpen, setSearchOpen, lang, dir, t, products, categories, getCategoryById } = useStore()
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!searchOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    setQuery('')
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [searchOpen, setSearchOpen])

  const results = useMemo(() => {
    const q = normalize(query)
    if (!q) return []
    const tokens = q.split(' ').filter(Boolean)
    return products.filter((product) => {
      const category = getCategoryById(product.category)
      const haystack = normalize(
        [
          product.name.ar,
          product.name.fr,
          product.short.ar,
          product.short.fr,
          category.name.ar,
          category.name.fr,
          product.badge ?? ''
        ].join(' ')
      )
      return tokens.every((token) => haystack.includes(token))
    }).slice(0, 8)
  }, [getCategoryById, products, query])

  if (!searchOpen) return null

  const close = () => setSearchOpen(false)
  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight
  const popular = lang === 'ar' ? ['طقم', 'عقد', 'أسورة', 'خاتم', 'أقراط'] : ['set', 'collier', 'bracelet', 'bague', 'boucles']
  const topProducts = [...products].sort((a, b) => b.popularity - a.popularity).slice(0, 4)
  const shown = query.trim() ? results : topProducts

  const goToShop = (searchQuery: string) => {
    close()
    navigate(searchQuery ? `/shop?q=${encodeURIComponent(searchQuery)}` : '/shop')
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    goToShop(query.trim())
  }

  return createPortal(
    <div className="fixed inset-0 z-[85] flex flex-col bg-luxora-black/95 backdrop-blur-xl animate-overlay-in" role="dialog" aria-modal="true" aria-label={t.search.title} data-testid="search-overlay">
      <div className="pointer-events-none absolute inset-0 pattern-zellige opacity-[0.04]" aria-hidden="true" />
      <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col overflow-hidden px-4 pb-6 pt-5 sm:px-6 sm:pt-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-luxora-cream sm:text-xl">{t.search.title}</h2>
          <button
            type="button"
            onClick={close}
            aria-label={t.common.close}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-luxora-cream/80 transition hover:border-luxora-gold/50 hover:text-luxora-goldLight"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="relative mt-5">
          <Search className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-luxora-gold" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search.placeholder}
            aria-label={t.search.placeholder}
            className="h-14 w-full rounded-2xl border border-luxora-gold/30 bg-white/[0.06] pe-4 ps-12 text-base text-luxora-cream outline-none placeholder:text-luxora-dim focus:border-luxora-gold/70 focus:ring-2 focus:ring-luxora-gold/15"
          />
        </form>

        <div className="no-scrollbar mt-3.5 flex items-center gap-2 overflow-x-auto pb-1">
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[11.5px] font-semibold text-luxora-muted">
            <TrendingUp className="h-3.5 w-3.5 text-luxora-gold" />
            {t.search.popular}:
          </span>
          {popular.map((word) => (
            <button
              key={word}
              type="button"
              onClick={() => setQuery(word)}
              className="shrink-0 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-luxora-cream/85 transition hover:border-luxora-gold/50 hover:text-luxora-goldLight"
            >
              {word}
            </button>
          ))}
        </div>

        <div className="no-scrollbar mt-5 flex-1 overflow-y-auto pb-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold text-luxora-gold">
              {query.trim() ? t.search.results : t.hero.miniTitle}
            </span>
            {query.trim() ? (
              <span className="num text-xs text-luxora-muted">{results.length}</span>
            ) : null}
          </div>

          {shown.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-10 text-center">
              <Search className="mx-auto h-8 w-8 text-luxora-gold/70" />
              <p className="mt-3 font-bold text-luxora-cream">{t.search.noResults}</p>
              <p className="mt-1.5 text-sm text-luxora-muted">{t.search.hint}</p>
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {shown.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  onClick={close}
                  className="group flex items-center gap-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-2.5 transition hover:border-luxora-gold/40 hover:bg-white/[0.06]"
                >
                  <div className="h-[84px] w-[68px] shrink-0 overflow-hidden rounded-xl bg-[#e9dfcf]">
                    <img src={product.image} alt={product.name[lang]} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10.5px] font-bold text-luxora-gold">{getCategoryById(product.category).name[lang]}</span>
                    <p className="mt-0.5 line-clamp-1 text-sm font-bold text-luxora-cream">{product.name[lang]}</p>
                    <Price price={product.price} compareAt={product.compareAt} lang={lang} size="sm" className="mt-1.5" />
                  </div>
                  <Arrow className="me-1 h-4 w-4 shrink-0 text-luxora-muted transition group-hover:text-luxora-goldLight" />
                </Link>
              ))}
            </div>
          )}

          {query.trim() ? (
            <button type="button" onClick={() => goToShop(query.trim())} className="btn-outline-gold btn-md mt-4 w-full">
              {t.search.viewAll}
              <Arrow className="h-4 w-4" />
            </button>
          ) : (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    close()
                    navigate(`/shop?category=${cat.id}`)
                  }}
                  className="rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-luxora-cream/85 transition hover:border-luxora-gold/50 hover:text-luxora-goldLight"
                >
                  {cat.name[lang]}
                </button>
              ))}
              <Link
                to="/shop"
                onClick={close}
                className="inline-flex items-center gap-1.5 px-2 text-[13px] font-semibold text-luxora-goldLight transition hover:text-luxora-cream"
              >
                {t.featured.viewAll}
                <Arrow className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}
