import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import clsx from 'clsx'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Gift,
  MapPin,
  Plus,
  Quote,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
  Wallet
} from 'lucide-react'
import heroImg from '../assets/images/model-square.webp'
import heroSmallImg from '../assets/images/model-knot.webp'
import offerImg from '../assets/images/model-oval.webp'
import offerFloatImg from '../assets/images/model-circle.webp'
import storyImg from '../assets/images/model-triangle.webp'
import storySmallImg from '../assets/images/model-square.webp'
import look1 from '../assets/images/model-square.webp'
import look2 from '../assets/images/model-oval.webp'
import look3 from '../assets/images/model-triangle.webp'
import look4 from '../assets/images/model-knot.webp'
import look5 from '../assets/images/model-circle.webp'
import look6 from '../assets/images/model-s-prestige.webp'
import { whatsappUrl } from '../config'
import { Countdown } from '../components/Countdown'
import { ProductCard } from '../components/ProductCard'
import { Reveal } from '../components/Reveal'
import { SectionHeading, Stars } from '../components/ui'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../lib/format'
import { CATEGORY_ORDER, type CategoryId, type Product } from '../data/products'

type HomeTab = 'all' | CategoryId

const TRUST_ICONS = [Truck, Wallet, ShieldCheck, RotateCcw]

const LOOKBOOK = [
  { src: look1, alt: 'Set Carrés Dorés — présentoir velours noir' },
  { src: look2, alt: 'Set Oval Cristal — présentoir velours noir' },
  { src: look3, alt: 'Set Flèches d’Élégance — présentoir velours noir' },
  { src: look4, alt: 'Set Nœud d’Or — présentoir velours noir' },
  { src: look5, alt: 'Set Cercles d’Or — présentoir velours noir' },
  { src: look6, alt: 'Set S Prestige — présentoir velours noir' }
]

function RotatingSeal() {
  const { t } = useStore()
  return (
    <div className="relative flex h-[92px] w-[92px] items-center justify-center rounded-full border border-luxora-gold/30 bg-luxora-black/80 shadow-gold backdrop-blur-md sm:h-[112px] sm:w-[112px]">
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full animate-spin-slow" aria-hidden="true">
        <defs>
          <path id="lux-seal-path" d="M 60,60 m -45,0 a 45,45 0 1,1 90,0 a 45,45 0 1,1 -90,0" />
        </defs>
        <circle cx="60" cy="60" r="57" fill="none" stroke="rgba(212,175,55,0.35)" strokeWidth="0.7" />
        <circle cx="60" cy="60" r="35" fill="none" stroke="rgba(212,175,55,0.25)" strokeWidth="0.6" />
        <text fill="#e8d5a3" fontSize="8.2" fontWeight="700" letterSpacing="2.4" fontFamily="Cairo, sans-serif">
          <textPath href="#lux-seal-path" startOffset="0">
            THE LUXORA ✦ ELEGANCE ✦ THE LUXORA ✦ ELEGANCE ✦
          </textPath>
        </text>
      </svg>
      <div className="flex flex-col items-center justify-center text-center leading-none">
        <span className="font-display text-[17px] font-bold tracking-[0.14em] text-luxora-goldLight sm:text-xl">
          {t.hero.sealTop}
        </span>
        <span className="mt-1 h-px w-5 bg-luxora-gold/60" />
        <span className="mt-1 max-w-[62px] text-[6.5px] font-bold leading-tight tracking-[0.14em] text-luxora-cream/70 sm:max-w-[72px] sm:text-[7.5px]">
          {t.hero.sealBottom}
        </span>
      </div>
    </div>
  )
}

export function HomePage() {
  const { lang, dir, t, addToCart, products, categories, getProductById } = useStore()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [tab, setTab] = useState<HomeTab>('all')
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight

  useEffect(() => {
    const section = searchParams.get('section')
    if (!section) return
    const timer = window.setTimeout(() => {
      document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setSearchParams({}, { replace: true })
    }, 180)
    return () => window.clearTimeout(timer)
  }, [searchParams, setSearchParams])

  const featured = useMemo(() => {
    if (tab === 'all') {
      return [...products.filter((p) => p.featured)].sort((a, b) => b.popularity - a.popularity).slice(0, 8)
    }
    return products.filter((p) => p.category === tab).sort((a, b) => b.popularity - a.popularity)
  }, [products, tab])

  const heroAvatars = useMemo<Product[]>(() => {
    const picked = ['set-carres-dores', 'set-s-prestige', 'set-cercles-or']
      .map((pid) => getProductById(pid))
      .filter((p): p is Product => !!p)
    return picked.length > 0 ? picked : products.slice(0, 3)
  }, [getProductById, products])

  const heroFloatProduct = getProductById('set-s-prestige') ?? products.find((p) => p.featured) ?? products[0]

  const waLink = whatsappUrl(
    lang === 'ar' ? 'مرحباً THE LUXORA ✨ أحتاج مساعدة في اختيار قطعة.' : 'Bonjour THE LUXORA ✨ J’ai besoin d’un conseil pour choisir une pièce.'
  )

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="grain relative overflow-hidden bg-luxora-black">
        <div className="pointer-events-none absolute inset-0 pattern-zellige opacity-[0.055]" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-48 start-[-10%] h-[560px] w-[560px] rounded-full bg-luxora-gold/[0.16] blur-[120px]" aria-hidden="true" />
        <div className="pointer-events-none absolute bottom-[-20%] end-[-8%] h-[520px] w-[520px] rounded-full bg-luxora-wine/40 blur-[130px]" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -bottom-10 start-1/2 -translate-x-1/2 select-none whitespace-nowrap font-display text-[22vw] font-bold leading-none text-stroke-gold opacity-40"
          aria-hidden="true"
        >
          LUXORA
        </div>

        <div className="container-x relative z-10 grid items-center gap-12 pb-16 pt-10 lg:min-h-[calc(100vh-112px)] lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 lg:pb-20 lg:pt-12">
          {/* Copy */}
          <div className="flex flex-col items-center text-center lg:items-start lg:text-start">
            <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-luxora-gold/30 bg-luxora-gold/[0.07] px-4 py-2 text-[11.5px] font-semibold text-luxora-goldLight backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-luxora-gold" />
              {t.hero.eyebrow}
            </div>

            <h1
              className="mt-6 max-w-[14em] text-[2.2rem] font-bold leading-[1.32] text-luxora-cream animate-fade-up sm:text-[3rem] lg:text-[3.35rem] xl:text-[4rem]"
              style={{ animationDelay: '80ms' }}
            >
              <span className="block">{t.hero.title1}</span>
              <span className="gold-text mt-1 block">{t.hero.title2}</span>
            </h1>

            <p
              className="mt-5 max-w-xl text-[15px] leading-8 text-luxora-cream/70 animate-fade-up sm:text-base"
              style={{ animationDelay: '160ms' }}
            >
              {t.hero.text}
            </p>

            <div
              className="mt-8 flex w-full flex-col gap-3 animate-fade-up sm:w-auto sm:flex-row sm:items-center"
              style={{ animationDelay: '240ms' }}
            >
              <Link to="/shop" className="btn-gold btn-shine btn-lg w-full sm:w-auto">
                {t.hero.ctaShop}
                <Arrow className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="btn-ghost-cream btn-lg w-full sm:w-auto"
              >
                <Sparkles className="h-4 w-4 text-luxora-gold" />
                {t.hero.ctaBest}
              </button>
            </div>

            <div
              className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 animate-fade-up lg:justify-start"
              style={{ animationDelay: '320ms' }}
            >
              <div className="flex -space-x-2.5 rtl:space-x-reverse">
                {heroAvatars.map((p) => (
                  <img
                    key={p.id}
                    src={p.image}
                    alt=""
                    aria-hidden="true"
                    className="h-9 w-9 rounded-full border-2 border-luxora-black object-cover"
                  />
                ))}
              </div>
              <div className="flex flex-col items-center gap-0.5 sm:items-start">
                <div className="flex items-center gap-2">
                  <Stars rating={5} size={13} />
                  <span className="num text-xs font-bold text-luxora-goldLight">{t.hero.proofTitle}</span>
                </div>
                <span className="text-[11.5px] text-luxora-cream/60">{t.hero.proofText}</span>
              </div>
            </div>

            <div className="mt-9 grid w-full max-w-lg grid-cols-3 animate-fade-up" style={{ animationDelay: '400ms' }}>
              {t.hero.stats.map((stat, i) => (
                <div
                  key={stat.label}
                  className={clsx('px-2 text-center lg:text-start', i < 2 && 'border-e border-white/10', i === 0 && 'ps-0', i === 2 && 'pe-0')}
                >
                  <p className="text-lg font-extrabold leading-tight text-luxora-goldLight sm:text-xl">{stat.value}</p>
                  <p className="mt-1.5 text-[11px] leading-5 text-luxora-cream/55 sm:text-[11.5px]">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Visual composition */}
          <div className="relative mx-auto w-full max-w-[500px] lg:max-w-none">
            <div className="pointer-events-none absolute inset-8 rounded-full bg-luxora-gold/20 blur-[90px]" aria-hidden="true" />

            <div className="relative mx-auto w-[76%] max-w-[430px] sm:w-[68%] lg:w-[76%] xl:w-[74%]">
              <div className="arch relative border border-luxora-gold/45 bg-gradient-to-b from-luxora-gold/25 via-white/[0.04] to-transparent p-2 shadow-goldSoft sm:p-2.5">
                <div className="arch relative aspect-[4/5] overflow-hidden bg-[#e9dfcf]">
                  <img
                    src={heroImg}
                    alt={t.hero.imageAlt}
                    fetchPriority="high"
                    decoding="async"
                    className="h-full w-full scale-[1.01] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-luxora-black/45 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 sm:p-6">
                    <div>
                      <span className="text-[10px] font-bold tracking-[0.2em] text-luxora-goldLight/90">LUXORA</span>
                      <p className="mt-1 text-sm font-bold text-white sm:text-base">{t.hero.imageCaption}</p>
                    </div>
                    <span className="rounded-full border border-white/25 bg-black/35 px-3 py-1 text-[11px] font-semibold text-white/90 backdrop-blur">
                      4.9 ★
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Secondary floating image */}
            <div className="absolute start-0 top-8 hidden w-[26%] max-w-[116px] animate-float-slow sm:block lg:start-0 xl:start-2">
              <div className="arch-sm border border-luxora-gold/40 bg-black/20 p-1.5 shadow-modal backdrop-blur">
                <div className="arch-sm aspect-[3/4] overflow-hidden bg-[#e9dfcf]">
                  <img src={heroSmallImg} alt="" aria-hidden="true" className="h-full w-full object-cover" />
                </div>
              </div>
            </div>

            {/* Rotating seal */}
            <div className="absolute -top-3 end-0 z-10 animate-float sm:end-2 lg:end-0">
              <RotatingSeal />
            </div>

            {/* Floating product card */}
            <div className="absolute bottom-3 start-0 z-20 w-[220px] animate-float rounded-2xl border border-luxora-gold/30 bg-[#100f13]/90 p-3 shadow-modal backdrop-blur-xl sm:bottom-5 sm:start-[-6px] sm:w-[248px]">
              <div className="flex items-center gap-3">
                <Link
                  to={heroFloatProduct ? `/product/${heroFloatProduct.id}` : '/shop'}
                  className="h-[64px] w-[56px] shrink-0 overflow-hidden rounded-xl bg-[#e9dfcf]"
                >
                  <img
                    src={heroFloatProduct ? heroFloatProduct.image : heroSmallImg}
                    alt={heroFloatProduct ? heroFloatProduct.name[lang] : t.hero.floatName}
                    className="h-full w-full object-cover"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    to={heroFloatProduct ? `/product/${heroFloatProduct.id}` : '/shop'}
                    className="block truncate text-[13px] font-bold text-luxora-cream transition hover:text-luxora-goldLight"
                  >
                    {heroFloatProduct ? heroFloatProduct.name[lang] : t.hero.floatName}
                  </Link>
                  <p className="mt-0.5 truncate text-[10.5px] text-luxora-muted">{t.hero.floatMeta}</p>
                  <p className="num mt-1.5 text-[13.5px] font-extrabold text-luxora-goldLight">
                    {heroFloatProduct ? formatPrice(heroFloatProduct.price, lang) : t.hero.floatPrice}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!heroFloatProduct) return
                    if (heroFloatProduct.sizes && heroFloatProduct.sizes.length > 0) {
                      navigate(`/product/${heroFloatProduct.id}`)
                    } else {
                      addToCart(heroFloatProduct.id)
                    }
                  }}
                  aria-label={t.hero.floatAdd}
                  title={t.hero.floatAdd}
                  disabled={!heroFloatProduct || heroFloatProduct.stock <= 0}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-sheen text-luxora-black shadow-gold transition-transform duration-300 hover:scale-110 active:scale-95 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" strokeWidth={2.6} />
                </button>
              </div>
            </div>

            {/* Mini sales chip */}
            <div className="absolute bottom-24 end-0 z-10 hidden max-w-[170px] animate-float-slow items-center gap-2.5 rounded-2xl border border-white/10 bg-black/60 px-3 py-2.5 shadow-modal backdrop-blur-xl lg:flex">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-luxora-gold/15 text-luxora-goldLight">
                <Truck className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <p className="text-[11px] font-bold text-luxora-cream">{t.hero.miniTitle}</p>
                <p className="mt-0.5 text-[10px] text-luxora-cream/55">{t.hero.miniText}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= TRUST BAR ================= */}
      <section className="relative border-y border-luxora-gold/10 bg-[#09090c] py-7 lg:py-8">
        <div className="container-x grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4 lg:gap-6">
          {t.trust.map((item, i) => {
            const Icon = TRUST_ICONS[i] ?? ShieldCheck
            return (
              <Reveal key={item.title} delay={i * 80} className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-luxora-gold/25 bg-luxora-gold/[0.07] text-luxora-goldLight">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <div>
                  <h3 className="text-[13.5px] font-bold leading-snug text-luxora-cream">{item.title}</h3>
                  <p className="mt-1 text-[11.5px] leading-5 text-luxora-muted">{item.text}</p>
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}
      <section id="categories" className="relative scroll-mt-24 overflow-hidden bg-luxora-black py-16 lg:py-24">
        <div className="pointer-events-none absolute inset-0 pattern-zellige opacity-[0.04]" aria-hidden="true" />
        <div className="pointer-events-none absolute start-1/3 top-10 h-72 w-72 rounded-full bg-luxora-gold/10 blur-[100px]" aria-hidden="true" />
        <div className="container-x relative">
          <SectionHeading eyebrow={t.categories.eyebrow} title={t.categories.title} text={t.categories.text} />
          <div className="mt-10 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-5">
            {categories.map((cat, i) => {
              const wideOnMobile = i === categories.length - 1
              return (
                <Reveal key={cat.id} delay={i * 70} className={clsx(wideOnMobile && 'col-span-2 lg:col-span-1')}>
                  <Link
                    to={`/shop?category=${cat.id}`}
                    className={clsx(
                      'arch group relative block overflow-hidden border border-luxora-gold/20 bg-luxora-panel shadow-[0_24px_60px_-36px_rgba(0,0,0,0.9)] transition-colors duration-500 hover:border-luxora-gold/60',
                      wideOnMobile ? 'aspect-[16/9] lg:aspect-[3/4.15]' : 'aspect-[3/4.15]'
                    )}
                  >
                    <img
                      src={cat.image}
                      alt={cat.name[lang]}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/5" />
                    <div className="absolute inset-x-0 bottom-0 p-3.5 text-center sm:p-5">
                      <span className="eyebrow eyebrow-center !text-[9px] text-luxora-goldLight/85 sm:!text-[10px]">
                        {cat.tagline[lang]}
                      </span>
                      <h3 className="mt-2 text-[17px] font-bold leading-tight text-white sm:text-xl">{cat.name[lang]}</h3>
                      <p className="mt-1.5 text-[11px] text-white/60">
                        {cat.count} {t.categories.itemsLabel}
                      </p>
                      <span className="mx-auto mt-3 flex h-8 w-8 items-center justify-center rounded-full border border-luxora-gold/45 bg-black/30 text-luxora-goldLight transition-all duration-300 group-hover:bg-gold-sheen group-hover:text-luxora-black">
                        <Arrow className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ================= FEATURED PRODUCTS ================= */}
      <section id="featured" className="relative scroll-mt-24 overflow-hidden bg-luxora-cream py-16 text-luxora-black lg:py-24">
        <div className="pointer-events-none absolute inset-0 pattern-dots opacity-30" aria-hidden="true" />
        <div className="pointer-events-none absolute -end-24 top-16 h-96 w-96 rounded-full bg-luxora-gold/20 blur-[110px]" aria-hidden="true" />
        <div className="container-x relative">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow={t.featured.eyebrow}
              title={t.featured.title}
              text={t.featured.text}
              align="start"
              tone="light"
              className="md:max-w-2xl"
            />
            <Reveal delay={120} className="hidden shrink-0 md:block">
              <Link to="/shop" className="btn-outline-dark btn-md">
                {t.featured.viewAll}
                <Arrow className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <Reveal className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-2">
            {(['all', ...CATEGORY_ORDER] as HomeTab[]).map((item) => {
              const label = item === 'all' ? t.cat.all : t.cat[item]
              const active = tab === item
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTab(item)}
                  aria-pressed={active}
                  className={clsx(
                    'h-10 shrink-0 rounded-full px-4 text-[13px] font-semibold transition-all duration-300 sm:px-5',
                    active
                      ? 'bg-luxora-black text-luxora-goldLight shadow-[0_10px_25px_-12px_rgba(0,0,0,0.7)]'
                      : 'border border-luxora-black/10 bg-white/70 text-luxora-black/65 hover:border-luxora-gold/60 hover:text-luxora-black'
                  )}
                >
                  {label}
                </button>
              )
            })}
          </Reveal>

          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {featured.map((product, i) => (
              <Reveal key={product.id} delay={(i % 4) * 70}>
                <ProductCard product={product} tone="light" />
              </Reveal>
            ))}
          </div>

          <div className="mt-9 flex justify-center md:hidden">
            <Link to={tab === 'all' ? '/shop' : `/shop?category=${tab}`} className="btn-ink btn-lg w-full sm:w-auto">
              {t.featured.viewAll}
              <Arrow className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ================= OFFER BANNER ================= */}
      <section className="relative overflow-hidden bg-luxora-black py-12 lg:py-20">
        <div className="container-x">
          <Reveal className="relative overflow-hidden rounded-[1.8rem] border border-luxora-gold/25 shadow-goldSoft sm:rounded-[2.6rem]">
            <div className="absolute inset-0 bg-gradient-to-br from-[#3d111d] via-[#190b10] to-[#08080a]" aria-hidden="true" />
            <div className="absolute inset-0 pattern-zellige opacity-[0.06]" aria-hidden="true" />
            <div className="absolute -bottom-24 -start-16 h-80 w-80 rounded-full bg-luxora-gold/20 blur-[100px]" aria-hidden="true" />

            <div className="relative grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[1.06fr_0.94fr] lg:gap-8 lg:p-14 xl:p-16">
              <div className="text-center lg:text-start">
                <span className="eyebrow eyebrow-center lg:!before:inline-block">{t.offer.eyebrow}</span>
                <h2 className="gold-text mt-4 text-[1.8rem] font-bold leading-[1.35] sm:text-[2.2rem] xl:text-[2.65rem]">
                  {t.offer.title}
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-[14.5px] leading-7 text-luxora-cream/70 lg:mx-0">{t.offer.text}</p>

                <div className="mt-6 flex justify-center lg:justify-start">
                  <Countdown />
                </div>

                <ul className="mx-auto mt-6 grid max-w-xl gap-2.5 text-start lg:mx-0">
                  {[t.offer.point1, t.offer.point2, t.offer.point3].map((point) => (
                    <li key={point} className="flex items-center gap-2.5 text-[13.5px] font-semibold text-luxora-cream/85">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-luxora-gold/20 text-luxora-goldLight">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex justify-center lg:justify-start">
                  <Link to="/shop?category=sets" className="btn-gold btn-shine btn-lg w-full sm:w-auto">
                    {t.offer.cta}
                    <Arrow className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-[400px] lg:max-w-none">
                <div className="pointer-events-none absolute inset-10 rounded-full bg-luxora-gold/20 blur-[70px]" aria-hidden="true" />
                <div className="arch relative mx-auto w-[74%] border border-luxora-gold/35 bg-white/[0.03] p-2 shadow-modal">
                  <div className="arch aspect-[4/5] overflow-hidden bg-[#e9dfcf]">
                    <img src={offerImg} alt={t.offer.imageAlt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  </div>
                </div>

                <div className="absolute bottom-2 start-0 w-[40%] max-w-[160px] animate-float">
                  <div className="arch-sm border border-luxora-gold/40 bg-black/30 p-1.5 shadow-modal backdrop-blur">
                    <div className="arch-sm aspect-[3/4] overflow-hidden bg-[#e9dfcf]">
                      <img src={offerFloatImg} alt={t.offer.floatName} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    </div>
                    <div className="px-1 pb-0.5 pt-2 text-center">
                      <p className="truncate text-[11px] font-bold text-luxora-cream">{t.offer.floatName}</p>
                      <p className="num mt-0.5 text-[12px] font-extrabold text-luxora-goldLight">{t.offer.floatPrice}</p>
                    </div>
                  </div>
                </div>

                <div className="absolute end-0 top-5 hidden w-[180px] animate-float-slow items-start gap-2.5 rounded-2xl border border-luxora-gold/30 bg-black/65 p-3.5 shadow-modal backdrop-blur-xl sm:flex xl:w-[195px]">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-sheen text-luxora-black">
                    <Gift className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-luxora-cream">{t.offer.giftTitle}</p>
                    <p className="mt-0.5 text-[10.5px] leading-4 text-luxora-cream/60">{t.offer.giftText}</p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================= STORY ================= */}
      <section id="story" className="relative scroll-mt-24 overflow-hidden bg-luxora-cream py-16 text-luxora-black lg:py-28">
        <div className="pointer-events-none absolute inset-0 pattern-dots opacity-25" aria-hidden="true" />
        <div className="pointer-events-none absolute -start-24 bottom-0 h-96 w-96 rounded-full bg-luxora-gold/20 blur-[110px]" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-14 lg:grid-cols-2 lg:gap-16">
          {/* Collage */}
          <Reveal className="relative mx-auto w-full max-w-[520px]">
            <div className="pointer-events-none absolute inset-x-6 inset-y-8 rounded-[3rem] border border-luxora-goldDark/25" aria-hidden="true" />
            <div className="arch relative ms-auto w-[74%] border border-luxora-goldDark/30 bg-white p-2 shadow-cardHover">
              <div className="arch aspect-[4/5] overflow-hidden bg-[#e9dfcf]">
                <img src={storyImg} alt={t.story.imageAlt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </div>
            </div>

            <div className="absolute bottom-6 start-0 w-[44%] max-w-[200px] animate-float overflow-hidden rounded-[1.6rem] border-[5px] border-luxora-cream bg-white shadow-cardHover">
              <img src={storySmallImg} alt="" aria-hidden="true" loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover" />
            </div>

            <div className="absolute start-[6%] top-3 flex h-[92px] w-[92px] flex-col items-center justify-center rounded-full border-4 border-luxora-cream bg-luxora-black text-center text-luxora-goldLight shadow-cardHover sm:h-[108px] sm:w-[108px]">
              <span className="font-display text-2xl font-bold leading-none sm:text-[28px]">18K</span>
              <span className="mt-1.5 h-px w-6 bg-luxora-gold/60" />
              <span className="mt-1.5 max-w-[80px] text-[8.5px] font-bold leading-tight tracking-[0.08em] text-luxora-cream/75">
                GOLD PLATED
              </span>
            </div>

            <div className="absolute bottom-2 end-[4%] hidden rotate-[-4deg] rounded-2xl border border-luxora-black/10 bg-white px-4 py-3 text-center shadow-card sm:block">
              <span className="font-display text-sm font-bold italic text-luxora-goldDark">{t.story.badge}</span>
            </div>
          </Reveal>

          {/* Copy */}
          <div>
            <SectionHeading eyebrow={t.story.eyebrow} title={t.story.title} align="start" tone="light" />
            <Reveal delay={90}>
              <p className="mt-5 text-[15px] leading-8 text-luxora-black/65">{t.story.text1}</p>
              <p className="mt-3 text-[15px] leading-8 text-luxora-black/65">{t.story.text2}</p>

              <ul className="mt-6 space-y-3">
                {t.story.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm font-semibold text-luxora-black/80">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-sheen text-luxora-black">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-luxora-black/10 pt-6">
                {t.story.stats.map((stat) => (
                  <div key={stat.label}>
                    <p className="num text-2xl font-extrabold leading-none text-luxora-goldDark sm:text-[1.7rem]">{stat.value}</p>
                    <p className="mt-2 text-[11.5px] leading-5 text-luxora-black/55">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/shop" className="btn-ink btn-lg">
                  {t.story.cta}
                  <Arrow className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => navigate('/shop?category=sets')}
                  className="btn-outline-dark btn-lg"
                >
                  {t.cat.sets}
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================= LOOKBOOK ================= */}
      <section id="lookbook" className="relative scroll-mt-24 overflow-hidden bg-luxora-black pb-10 pt-16 lg:pb-14 lg:pt-24">
        <div className="pointer-events-none absolute inset-0 pattern-zellige opacity-[0.04]" aria-hidden="true" />
        <div className="container-x relative">
          <SectionHeading eyebrow={t.lookbook.eyebrow} title={t.lookbook.title} text={t.lookbook.text} />
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {LOOKBOOK.map((item, i) => (
              <Reveal
                key={`${item.src}-${i}`}
                delay={i * 60}
                className={clsx(i % 2 === 1 && 'lg:mt-8', i === LOOKBOOK.length - 1 && 'col-span-2 sm:col-span-1')}
              >
                <div className="group relative aspect-[3/4] overflow-hidden rounded-[1.5rem] border border-luxora-gold/15 bg-luxora-panel shadow-[0_24px_50px_-30px_rgba(0,0,0,0.9)]">
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-3.5">
                    <span className="text-[11px] font-bold tracking-[0.14em] text-luxora-goldLight">{t.lookbook.tag}</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white/85 backdrop-blur transition group-hover:border-luxora-gold group-hover:text-luxora-goldLight">
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= REVIEWS ================= */}
      <section id="reviews" className="relative scroll-mt-24 overflow-hidden bg-luxora-black py-16 lg:py-24">
        <div className="pointer-events-none absolute end-[-6%] top-1/4 h-80 w-80 rounded-full bg-luxora-wine/35 blur-[110px]" aria-hidden="true" />
        <div className="container-x relative">
          <SectionHeading eyebrow={t.reviews.eyebrow} title={t.reviews.title} text={t.reviews.text} />
          <Reveal delay={100} className="mt-5 flex items-center justify-center gap-3">
            <Stars rating={5} size={17} />
            <span className="num text-sm font-extrabold text-luxora-goldLight">4.9 / 5</span>
            <span className="text-xs text-luxora-muted">· {t.reviews.basedOn}</span>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {t.reviews.items.map((review, i) => (
              <Reveal key={review.name} delay={i * 80}>
                <figure className="relative flex h-full flex-col rounded-[1.6rem] border border-white/10 bg-white/[0.035] p-5 transition-colors duration-500 hover:border-luxora-gold/35 sm:p-6">
                  <Quote className="absolute end-5 top-5 h-8 w-8 text-luxora-gold/15" aria-hidden="true" />
                  <Stars rating={5} size={14} />
                  <blockquote className="mt-4 flex-1 text-[13.5px] leading-7 text-luxora-cream/75">“{review.text}”</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 border-t border-white/[0.07] pt-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-sheen font-display text-base font-bold text-luxora-black">
                      {review.name.charAt(0)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-luxora-cream">{review.name}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-luxora-muted">
                        <MapPin className="h-3 w-3 text-luxora-gold" />
                        {review.wilaya}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-luxora-gold/[0.09] px-2 py-1 text-[9.5px] font-semibold text-luxora-goldLight">
                      <BadgeCheck className="h-3 w-3" />
                      {t.reviews.verified}
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FAQ ================= */}
      <section id="faq" className="relative scroll-mt-24 overflow-hidden bg-luxora-cream py-16 text-luxora-black lg:py-24">
        <div className="pointer-events-none absolute inset-0 pattern-dots opacity-25" aria-hidden="true" />
        <div className="container-x relative grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <SectionHeading eyebrow={t.faq.eyebrow} title={t.faq.title} text={t.faq.text} align="start" tone="light" />

            <Reveal delay={100} className="relative mt-8 overflow-hidden rounded-[1.6rem] bg-luxora-black p-6 text-luxora-cream shadow-cardHover sm:p-7">
              <div className="pointer-events-none absolute inset-0 pattern-zellige opacity-[0.07]" aria-hidden="true" />
              <div className="pointer-events-none absolute -end-10 -top-10 h-36 w-36 rounded-full bg-luxora-gold/20 blur-2xl" aria-hidden="true" />
              <div className="relative">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-luxora-gold/30 bg-luxora-gold/10 text-luxora-goldLight">
                  <Sparkles className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-luxora-cream">{t.faq.ctaTitle}</h3>
                <p className="mt-2 text-[13px] leading-6 text-luxora-cream/65">
                  {waLink ? t.footer.contactText : t.faq.ctaFallback}
                </p>
                {waLink ? (
                  <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn-gold btn-md mt-5">
                    {t.faq.ctaBtn}
                    <Arrow className="h-4 w-4" />
                  </a>
                ) : (
                  <Link to="/shop" className="btn-gold btn-md mt-5">
                    {t.story.cta}
                    <Arrow className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </Reveal>
          </div>

          <Reveal delay={120}>
            <div className="border-y border-luxora-black/10">
              {t.faq.items.map((item, i) => {
                const open = openFaq === i
                return (
                  <div key={item.q} className={clsx(i > 0 && 'border-t border-luxora-black/10')}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : i)}
                      aria-expanded={open}
                      aria-controls={`faq-panel-${i}`}
                      id={`faq-trigger-${i}`}
                      className="flex w-full items-center justify-between gap-4 py-5 text-start"
                    >
                      <span className={clsx('text-[15px] font-bold leading-7 transition-colors sm:text-base', open ? 'text-luxora-goldDark' : 'text-luxora-black')}>
                        {item.q}
                      </span>
                      <span
                        className={clsx(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
                          open
                            ? 'rotate-180 border-luxora-gold bg-gold-sheen text-luxora-black'
                            : 'border-luxora-black/15 text-luxora-black/60'
                        )}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </span>
                    </button>
                    <div
                      id={`faq-panel-${i}`}
                      role="region"
                      aria-labelledby={`faq-trigger-${i}`}
                      className={clsx(
                        'grid transition-all duration-300 ease-out',
                        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="max-w-2xl pb-5 pe-10 text-sm leading-8 text-luxora-black/60">{item.a}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
