import { Camera, Clock, Mail, MessageCircle, ShieldCheck, Truck, Wallet } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { STORE_CONFIG, whatsappUrl } from '../config'
import { useStore } from '../context/StoreContext'
import { useSectionScroll } from '../lib/useSectionScroll'
import { Logo, StarOrnament } from './Logo'

export function Footer() {
  const { lang, t, categories } = useStore()
  const location = useLocation()
  const scrollToSection = useSectionScroll()
  const waLink = whatsappUrl(lang === 'ar' ? 'مرحباً THE LUXORA، أريد الاستفسار عن منتجاتكم ✨' : 'Bonjour THE LUXORA, je souhaite des informations sur vos bijoux ✨')

  const goTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  const handleSection = (id: string) => {
    if (location.pathname === '/') {
      scrollToSection(id)
    } else {
      scrollToSection(id)
    }
  }

  return (
    <footer className="relative overflow-hidden border-t border-luxora-gold/15 bg-luxora-black text-luxora-cream">
      <div className="pointer-events-none absolute inset-0 pattern-zellige opacity-[0.045]" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-40 start-1/4 h-96 w-96 rounded-full bg-luxora-gold/10 blur-[110px]" aria-hidden="true" />
      <div className="container-x relative py-14 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Logo size="md" />
            <p className="mt-5 max-w-sm text-sm leading-7 text-luxora-muted">{t.footer.tagline}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-luxora-gold/25 bg-luxora-gold/[0.06] px-3 py-1.5 text-[11px] font-semibold text-luxora-goldLight">
                <Wallet className="h-3.5 w-3.5" /> {t.footer.payCod}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-luxora-gold/25 bg-luxora-gold/[0.06] px-3 py-1.5 text-[11px] font-semibold text-luxora-goldLight">
                <Truck className="h-3.5 w-3.5" /> {t.footer.payWilayas}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-luxora-gold/25 bg-luxora-gold/[0.06] px-3 py-1.5 text-[11px] font-semibold text-luxora-goldLight">
                <ShieldCheck className="h-3.5 w-3.5" /> {t.footer.payQuality}
              </span>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold text-luxora-cream">{t.footer.shopTitle}</h3>
            <span className="mt-3 block h-px w-8 bg-luxora-gold/60" />
            <ul className="mt-4 space-y-2.5">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/shop?category=${cat.id}`}
                    onClick={goTop}
                    className="text-[13.5px] text-luxora-muted transition-colors hover:text-luxora-goldLight"
                  >
                    {cat.name[lang]}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/shop"
                  onClick={goTop}
                  className="text-[13.5px] font-semibold text-luxora-goldLight/90 transition-colors hover:text-luxora-goldLight"
                >
                  {t.shop.allProducts}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold text-luxora-cream">{t.footer.helpTitle}</h3>
            <span className="mt-3 block h-px w-8 bg-luxora-gold/60" />
            <ul className="mt-4 space-y-2.5">
              <li>
                <button type="button" onClick={() => handleSection('story')} className="text-start text-[13.5px] text-luxora-muted transition-colors hover:text-luxora-goldLight">
                  {t.footer.story}
                </button>
              </li>
              <li>
                <Link to="/orders" onClick={goTop} className="text-[13.5px] text-luxora-muted transition-colors hover:text-luxora-goldLight">
                  {t.footer.track}
                </Link>
              </li>
              <li>
                <Link to="/shop?wishlist=1" onClick={goTop} className="text-[13.5px] text-luxora-muted transition-colors hover:text-luxora-goldLight">
                  {t.footer.wishlist}
                </Link>
              </li>
              <li>
                <button type="button" onClick={() => handleSection('faq')} className="text-start text-[13.5px] text-luxora-muted transition-colors hover:text-luxora-goldLight">
                  {t.footer.shipping}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleSection('faq')} className="text-start text-[13.5px] text-luxora-muted transition-colors hover:text-luxora-goldLight">
                  {t.footer.returns}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleSection('faq')} className="text-start text-[13.5px] text-luxora-muted transition-colors hover:text-luxora-goldLight">
                  {t.footer.faq}
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.035] p-5 sm:p-6">
              <h3 className="text-sm font-bold text-luxora-cream">{t.footer.contactTitle}</h3>
              <p className="mt-2 text-[13.5px] leading-6 text-luxora-muted">{t.footer.contactText}</p>

              <div className="mt-4 space-y-2.5">
                {waLink ? (
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-md h-11 w-full bg-[#1f9d63] text-sm text-white hover:bg-[#24b372]"
                  >
                    <MessageCircle className="h-4 w-4" /> {t.footer.whatsapp}
                  </a>
                ) : null}
                {STORE_CONFIG.email ? (
                  <a
                    href={`mailto:${STORE_CONFIG.email}`}
                    className="inline-flex items-center gap-2 text-[13.5px] text-luxora-muted transition-colors hover:text-luxora-goldLight"
                  >
                    <Mail className="h-4 w-4 text-luxora-gold" /> {STORE_CONFIG.email}
                  </a>
                ) : null}
                {STORE_CONFIG.instagram ? (
                  <a
                    href={`https://instagram.com/${STORE_CONFIG.instagram.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[13.5px] text-luxora-muted transition-colors hover:text-luxora-goldLight"
                  >
                    <Camera className="h-4 w-4 text-luxora-gold" /> @{STORE_CONFIG.instagram.replace(/^@/, '')}
                  </a>
                ) : null}
              </div>

              <div className="mt-4 flex items-start gap-3 border-t border-white/[0.07] pt-4">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-luxora-gold" />
                <div>
                  <p className="text-xs font-semibold text-luxora-cream/90">{t.footer.hoursTitle}</p>
                  <p className="mt-0.5 text-xs text-luxora-muted">{t.footer.hours}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] pt-6 text-center text-[12px] text-luxora-muted/70 sm:flex-row sm:text-start">
          <p>
            © 2026 THE LUXORA — {t.footer.rights}
          </p>
          <p className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <span className="inline-flex items-center gap-2">
              <StarOrnament className="h-3.5 w-3.5" />
              {t.footer.madeIn}
            </span>
            <Link
              to="/admin"
              data-testid="footer-admin-link"
              className="inline-flex items-center gap-1.5 rounded-full border border-luxora-gold/20 px-2.5 py-1 text-[11px] font-semibold text-luxora-goldLight/80 transition hover:border-luxora-gold/50 hover:text-luxora-goldLight"
            >
              {t.footer.admin}
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
