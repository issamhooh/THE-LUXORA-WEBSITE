import { Link } from 'react-router-dom'
import { Home, Search, ShoppingBag } from 'lucide-react'
import { Logo, StarOrnament } from '../components/Logo'
import { useStore } from '../context/StoreContext'

export function NotFoundPage() {
  const { t } = useStore()
  return (
    <section className="relative flex min-h-[72vh] items-center overflow-hidden bg-luxora-black py-16">
      <div className="pointer-events-none absolute inset-0 pattern-zellige opacity-[0.05]" aria-hidden="true" />
      <div className="pointer-events-none absolute start-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-luxora-gold/[0.12] blur-[120px]" aria-hidden="true" />
      <div
        className="pointer-events-none absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap font-display text-[9rem] font-bold leading-none text-stroke-gold opacity-50 sm:text-[15rem]"
        aria-hidden="true"
      >
        404
      </div>

      <div className="container-x relative">
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
          <Logo size="lg" />
          <div className="mt-8 flex items-center gap-3">
            <span className="h-px w-10 bg-gradient-to-l from-luxora-gold/60 to-transparent" />
            <StarOrnament className="h-4 w-4" />
            <span className="h-px w-10 bg-gradient-to-r from-luxora-gold/60 to-transparent" />
          </div>
          <p className="num mt-5 font-display text-5xl font-bold text-luxora-goldLight">404</p>
          <h1 className="mt-3 text-2xl font-bold text-luxora-cream sm:text-3xl">{t.notFound.title}</h1>
          <p className="mt-3 max-w-md text-sm leading-8 text-luxora-muted">{t.notFound.text}</p>
          <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <Link to="/" className="btn-gold btn-lg">
              <Home className="h-4 w-4" />
              {t.notFound.cta}
            </Link>
            <Link to="/shop" className="btn-ghost-cream btn-lg">
              <ShoppingBag className="h-4 w-4 text-luxora-gold" />
              {t.nav.shop}
            </Link>
          </div>
          <p className="mt-8 inline-flex items-center gap-2 text-xs text-luxora-muted/70">
            <Search className="h-3.5 w-3.5 text-luxora-gold" />
            {t.search.hint}
          </p>
        </div>
      </div>
    </section>
  )
}
