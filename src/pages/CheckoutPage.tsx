import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CircleAlert,
  Clock,
  Loader2,
  Lock,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  User,
  Wallet
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { STORE_CONFIG, whatsappUrl } from '../config'
import { WILAYAS, wilayaLabel } from '../data/wilayas'
import {
  deliveryEstimate,
  deliveryMethodLabel,
  paymentMethodLabel,
  type DeliveryMethod,
  type PaymentMethod
} from '../lib/shipping'
import { formatPrice, isValidAlgerianMobile, normalizeAlgerianMobile } from '../lib/format'
import { orderWhatsAppLink, type OrderDraft } from '../lib/orders'

interface FormState {
  fullName: string
  phone: string
  wilayaCode: string
  commune: string
  address: string
  note: string
  delivery: DeliveryMethod
  payment: PaymentMethod
  terms: boolean
}

type FieldKey = 'fullName' | 'phone' | 'wilayaCode' | 'commune' | 'address' | 'terms'
type FieldErrors = Partial<Record<FieldKey, string>>

const INITIAL_FORM: FormState = {
  fullName: '',
  phone: '',
  wilayaCode: '',
  commune: '',
  address: '',
  note: '',
  delivery: 'home',
  payment: 'cod',
  terms: false
}

export function CheckoutPage() {
  const {
    lang,
    dir,
    t,
    detailedCart,
    subtotal,
    placeOrder,
    cartCount,
    updateQty,
    removeFromCart
  } = useStore()
  const navigate = useNavigate()
  const [form, setForm] = useState<FormState>(INITIAL_FORM)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

  const wilayaCode = form.wilayaCode ? Number(form.wilayaCode) : null
  // Delivery fees are confirmed with the store and never shown; the order totals items only.
  const total = subtotal
  const estimate = deliveryEstimate(wilayaCode, lang)

  const titleParts = useMemo(() => {
    const words = t.checkout.title.split(' ')
    return { head: words.slice(0, -1).join(' '), last: words.slice(-1).join(' ') }
  }, [t.checkout.title])

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (submitted && key in errors) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const validate = (): FieldErrors => {
    const next: FieldErrors = {}
    if (form.fullName.trim().length < 2) next.fullName = t.checkout.errors.fullName
    if (!isValidAlgerianMobile(form.phone.trim())) next.phone = t.checkout.errors.phone
    if (!wilayaCode || !WILAYAS.some((w) => w.code === wilayaCode)) next.wilayaCode = t.checkout.errors.wilaya
    if (form.commune.trim().length < 2) next.commune = t.checkout.errors.commune
    if (form.address.trim().length < 10) next.address = t.checkout.errors.address
    if (!form.terms) next.terms = t.checkout.errors.terms
    return next
  }

  const focusFirstError = (next: FieldErrors) => {
    const order: FieldKey[] = ['fullName', 'phone', 'wilayaCode', 'commune', 'address', 'terms']
    const first = order.find((key) => next[key])
    if (!first || !formRef.current) return
    const el = formRef.current.querySelector<HTMLElement>(`[name="${first}"]`)
    el?.focus({ preventScroll: false })
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (submitting || detailedCart.length === 0) return
    setSubmitted(true)
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) {
      focusFirstError(next)
      return
    }
    if (!wilayaCode) return

    setSubmitting(true)
    const draft: OrderDraft = {
      items: detailedCart.map((line) => ({ productId: line.productId, size: line.size, qty: line.qty })),
      customer: {
        fullName: form.fullName,
        phone: normalizeAlgerianMobile(form.phone),
        wilayaCode,
        commune: form.commune,
        address: form.address,
        note: form.note
      },
      deliveryMethod: form.delivery,
      paymentMethod: form.payment
    }

    const order = placeOrder(draft)
    const waLink = orderWhatsAppLink(order, lang)
    if (waLink) {
      window.open(waLink, '_blank', 'noopener,noreferrer')
    }
    navigate(`/order/${order.number}`, { replace: true, state: { justPlaced: true } })
  }

  const fieldClass = (key: FieldKey) =>
    clsx('field', submitted && errors[key] && 'field-error')

  const errorText = (key: FieldKey) =>
    submitted && errors[key] ? (
      <p id={`err-${key}`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-luxora-danger">
        <CircleAlert className="h-3.5 w-3.5 shrink-0" />
        {errors[key]}
      </p>
    ) : null

  const waLink = whatsappUrl(lang === 'ar' ? 'مرحباً THE LUXORA ✨' : 'Bonjour THE LUXORA ✨')

  if (detailedCart.length === 0) {
    return (
      <section className="relative flex min-h-[70vh] items-center overflow-hidden bg-luxora-black py-16">
        <div className="pointer-events-none absolute inset-0 pattern-zellige opacity-[0.05]" aria-hidden="true" />
        <div className="pointer-events-none absolute start-1/2 top-10 h-80 w-80 -translate-x-1/2 rounded-full bg-luxora-gold/10 blur-[110px]" aria-hidden="true" />
        <div className="container-x relative">
          <div className="mx-auto max-w-lg rounded-[2rem] border border-luxora-gold/20 bg-white/[0.03] px-6 py-14 text-center shadow-modal sm:px-10">
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-luxora-gold/30 bg-luxora-gold/10 text-luxora-goldLight">
              <ShoppingBag className="h-9 w-9" strokeWidth={1.5} />
            </span>
            <h1 className="mt-6 text-2xl font-bold text-luxora-cream">{t.checkout.emptyTitle}</h1>
            <p className="mt-3 text-sm leading-7 text-luxora-muted">{t.checkout.emptyText}</p>
            <Link to="/shop" className="btn-gold btn-lg mt-7">
              {t.checkout.emptyCta}
              <Arrow className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <div className="relative overflow-hidden bg-luxora-black">
      <div className="pointer-events-none absolute inset-0 pattern-zellige opacity-[0.035]" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-32 start-1/3 h-[420px] w-[420px] rounded-full bg-luxora-gold/[0.1] blur-[120px]" aria-hidden="true" />

      {/* Header */}
      <section className="relative border-b border-white/[0.06] pb-9 pt-8 lg:pb-12 lg:pt-12">
        <div className="container-x">
          <nav className="flex items-center gap-1.5 text-[11.5px] text-luxora-muted" aria-label="Breadcrumb">
            <Link to="/" className="transition hover:text-luxora-goldLight">
              {t.nav.home}
            </Link>
            <span className="text-luxora-muted/50">/</span>
            <Link to="/shop" className="transition hover:text-luxora-goldLight">
              {t.nav.shop}
            </Link>
            <span className="text-luxora-muted/50">/</span>
            <span className="text-luxora-goldLight">{t.checkout.eyebrow}</span>
          </nav>

          <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="eyebrow">{t.checkout.eyebrow}</span>
              <h1 className="mt-3 text-[1.8rem] font-bold leading-[1.35] text-luxora-cream sm:text-4xl">
                {titleParts.head} <span className="gold-text">{titleParts.last}</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-luxora-muted">{t.checkout.text}</p>
            </div>
            <ol className="flex shrink-0 items-center gap-2 text-[11.5px] font-semibold" aria-label="Checkout steps">
              <li className="flex items-center gap-1.5 text-luxora-goldLight">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold-sheen text-[11px] font-extrabold text-luxora-black">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                {t.cart.title}
              </li>
              <li className="h-px w-6 bg-luxora-gold/40" aria-hidden="true" />
              <li className="flex items-center gap-1.5 text-luxora-cream">
                <span className="num flex h-6 w-6 items-center justify-center rounded-full border border-luxora-gold bg-luxora-gold/15 text-[11px] font-extrabold">
                  2
                </span>
                {t.checkout.eyebrow}
              </li>
              <li className="h-px w-6 bg-white/10" aria-hidden="true" />
              <li className="flex items-center gap-1.5 text-luxora-muted/60">
                <span className="num flex h-6 w-6 items-center justify-center rounded-full border border-white/15 text-[11px] font-extrabold">
                  3
                </span>
                {t.order.thanks.split('!')[0]}
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* Form + summary */}
      <section className="relative py-10 lg:py-14">
        <div className="container-x grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr] xl:gap-10">
          <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-5" data-testid="checkout-form">
            {/* Contact & address */}
            <div className="rounded-[1.8rem] border border-white/[0.08] bg-white/[0.025] p-5 shadow-modal sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-luxora-gold/30 bg-luxora-gold/10 text-luxora-goldLight">
                  <MapPin className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-luxora-cream sm:text-lg">{t.checkout.contactTitle}</h2>
                  <p className="mt-0.5 text-xs text-luxora-muted">{t.checkout.phoneHint}</p>
                </div>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {/* Full name */}
                <div className="sm:col-span-2">
                  <label htmlFor="fullName" className="field-label">
                    {t.checkout.fullName} <span className="text-luxora-gold">*</span>
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-luxora-gold/75" />
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      value={form.fullName}
                      onChange={(e) => setField('fullName', e.target.value)}
                      placeholder={t.checkout.fullNamePh}
                      className={clsx(fieldClass('fullName'), 'ps-11')}
                      aria-invalid={submitted && !!errors.fullName}
                      aria-describedby={submitted && errors.fullName ? 'err-fullName' : undefined}
                    />
                  </div>
                  {errorText('fullName')}
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="phone" className="field-label">
                    {t.checkout.phone} <span className="text-luxora-gold">*</span>
                  </label>
                  <div className="relative" dir="ltr">
                    <Phone className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-luxora-gold/75" />
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      dir="ltr"
                      value={form.phone}
                      onChange={(e) => setField('phone', e.target.value)}
                      placeholder={t.checkout.phonePh}
                      className={clsx(fieldClass('phone'), 'num ps-11 text-start')}
                      aria-invalid={submitted && !!errors.phone}
                      aria-describedby={submitted && errors.phone ? 'err-phone' : undefined}
                    />
                  </div>
                  {errorText('phone')}
                  {!(submitted && errors.phone) ? <p className="mt-1.5 text-[11.5px] text-luxora-muted/75">{t.checkout.phoneHint}</p> : null}
                </div>

                {/* Wilaya */}
                <div>
                  <label htmlFor="wilayaCode" className="field-label">
                    {t.checkout.wilaya} <span className="text-luxora-gold">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute start-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-luxora-gold/75" />
                    <select
                      id="wilayaCode"
                      name="wilayaCode"
                      value={form.wilayaCode}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, wilayaCode: e.target.value }))
                        if (submitted) setErrors((prev) => ({ ...prev, wilayaCode: undefined }))
                      }}
                      className={clsx(fieldClass('wilayaCode'), 'ps-11 !pe-10')}
                      aria-invalid={submitted && !!errors.wilayaCode}
                      aria-describedby={submitted && errors.wilayaCode ? 'err-wilayaCode' : undefined}
                    >
                      <option value="">{t.checkout.wilayaPh}</option>
                      {WILAYAS.map((w) => (
                        <option key={w.code} value={w.code}>
                          {wilayaLabel(w.code, lang)}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errorText('wilayaCode')}
                </div>

                {/* Commune */}
                <div>
                  <label htmlFor="commune" className="field-label">
                    {t.checkout.commune} <span className="text-luxora-gold">*</span>
                  </label>
                  <input
                    id="commune"
                    name="commune"
                    type="text"
                    autoComplete="address-level2"
                    value={form.commune}
                    onChange={(e) => setField('commune', e.target.value)}
                    placeholder={t.checkout.communePh}
                    className={fieldClass('commune')}
                    aria-invalid={submitted && !!errors.commune}
                    aria-describedby={submitted && errors.commune ? 'err-commune' : undefined}
                  />
                  {errorText('commune')}
                </div>

                {/* Address */}
                <div className="sm:col-span-2">
                  <label htmlFor="address" className="field-label">
                    {t.checkout.address} <span className="text-luxora-gold">*</span>
                  </label>
                  <textarea
                    id="address"
                    name="address"
                    rows={3}
                    autoComplete="street-address"
                    value={form.address}
                    onChange={(e) => setField('address', e.target.value)}
                    placeholder={t.checkout.addressPh}
                    className={clsx(fieldClass('address'), 'resize-none leading-7')}
                    aria-invalid={submitted && !!errors.address}
                    aria-describedby={submitted && errors.address ? 'err-address' : undefined}
                  />
                  {errorText('address')}
                </div>

                {/* Notes */}
                <div className="sm:col-span-2">
                  <label htmlFor="note" className="field-label">
                    {t.checkout.note}
                  </label>
                  <textarea
                    id="note"
                    name="note"
                    rows={2}
                    value={form.note}
                    onChange={(e) => setField('note', e.target.value)}
                    placeholder={t.checkout.notePh}
                    className="field resize-none leading-7"
                    maxLength={400}
                  />
                </div>
              </div>
            </div>

            {/* Delivery method */}
            <div className="rounded-[1.8rem] border border-white/[0.08] bg-white/[0.025] p-5 shadow-modal sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-luxora-gold/30 bg-luxora-gold/10 text-luxora-goldLight">
                  <Truck className="h-[18px] w-[18px]" />
                </span>
                <h2 className="text-base font-bold text-luxora-cream sm:text-lg">{t.checkout.deliveryTitle}</h2>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={t.checkout.deliveryTitle}>
                {(
                  [
                    { id: 'home', icon: Truck, title: t.checkout.home, desc: t.checkout.homeDesc },
                    { id: 'desk', icon: Building2, title: t.checkout.desk, desc: t.checkout.deskDesc }
                  ] as Array<{ id: DeliveryMethod; icon: typeof Truck; title: string; desc: string }>
                ).map((option) => {
                  const active = form.delivery === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setField('delivery', option.id)}
                      className={clsx(
                        'relative flex items-start gap-3 rounded-2xl border p-4 text-start transition-all duration-300',
                        active
                          ? 'border-luxora-gold bg-luxora-gold/[0.09] shadow-[0_0_0_1px_rgba(212,175,55,0.35)]'
                          : 'border-white/10 bg-white/[0.025] hover:border-luxora-gold/40'
                      )}
                    >
                      <span
                        className={clsx(
                          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors',
                          active ? 'bg-gold-sheen text-luxora-black' : 'bg-white/[0.05] text-luxora-goldLight'
                        )}
                      >
                        <option.icon className="h-[18px] w-[18px]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-luxora-cream">{option.title}</span>
                        <span className="mt-1 block text-[11.5px] leading-5 text-luxora-muted">{option.desc}</span>
                        <span className="num mt-2.5 inline-flex items-center gap-1 rounded-full border border-luxora-gold/25 bg-black/25 px-2.5 py-1 text-[11px] font-bold text-luxora-goldLight">
                          {wilayaCode ? (
                            <>
                              <Clock className="h-3 w-3" />
                              {estimate}
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-3 w-3" />
                              {t.checkout.pickWilaya}
                            </>
                          )}
                        </span>
                      </span>
                      <span
                        className={clsx(
                          'mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition',
                          active ? 'border-luxora-gold bg-luxora-gold text-luxora-black' : 'border-white/25'
                        )}
                        aria-hidden="true"
                      >
                        {active ? <Check className="h-3 w-3" strokeWidth={3.2} /> : null}
                      </span>
                    </button>
                  )
                })}
              </div>

              {wilayaCode ? (
                <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-luxora-gold/[0.07] px-3.5 py-2.5 text-xs text-luxora-goldLight">
                  <Truck className="h-4 w-4 shrink-0" />
                  <span className="font-semibold">{t.checkout.deliveryEstimate}:</span>
                  <span className="num font-bold">{estimate}</span>
                  <span className="text-luxora-muted">· {wilayaLabel(wilayaCode, lang)}</span>
                </p>
              ) : null}
            </div>

            {/* Payment */}
            <div className="rounded-[1.8rem] border border-white/[0.08] bg-white/[0.025] p-5 shadow-modal sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-luxora-gold/30 bg-luxora-gold/10 text-luxora-goldLight">
                  <Wallet className="h-[18px] w-[18px]" />
                </span>
                <h2 className="text-base font-bold text-luxora-cream sm:text-lg">{t.checkout.paymentTitle}</h2>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={t.checkout.paymentTitle}>
                {(
                  [
                    { id: 'cod', icon: Wallet, title: t.checkout.cod, desc: t.checkout.codDesc, badge: t.checkout.codBadge },
                    { id: 'ccp', icon: ShieldCheck, title: t.checkout.ccp, desc: t.checkout.ccpDesc }
                  ] as Array<{ id: PaymentMethod; icon: typeof Wallet; title: string; desc: string; badge?: string }>
                ).map((option) => {
                  const active = form.payment === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setField('payment', option.id)}
                      className={clsx(
                        'relative flex items-start gap-3 rounded-2xl border p-4 text-start transition-all duration-300',
                        active
                          ? 'border-luxora-gold bg-luxora-gold/[0.09] shadow-[0_0_0_1px_rgba(212,175,55,0.35)]'
                          : 'border-white/10 bg-white/[0.025] hover:border-luxora-gold/40'
                      )}
                    >
                      <span
                        className={clsx(
                          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors',
                          active ? 'bg-gold-sheen text-luxora-black' : 'bg-white/[0.05] text-luxora-goldLight'
                        )}
                      >
                        <option.icon className="h-[18px] w-[18px]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-luxora-cream">{option.title}</span>
                          {option.badge ? (
                            <span className="rounded-full bg-luxora-wine px-2 py-0.5 text-[9.5px] font-bold leading-none text-white">
                              {option.badge}
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-1 block text-[11.5px] leading-5 text-luxora-muted">{option.desc}</span>
                      </span>
                      <span
                        className={clsx(
                          'mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition',
                          active ? 'border-luxora-gold bg-luxora-gold text-luxora-black' : 'border-white/25'
                        )}
                        aria-hidden="true"
                      >
                        {active ? <Check className="h-3 w-3" strokeWidth={3.2} /> : null}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Agreement + submit (mobile) */}
            <div className="rounded-[1.8rem] border border-white/[0.08] bg-white/[0.025] p-5 sm:p-6 lg:hidden">
              <TermsCheckbox
                checked={form.terms}
                onChange={(checked) => setField('terms', checked)}
                error={submitted && errors.terms ? errors.terms : undefined}
                t={t}
              />
              <button type="submit" data-testid="place-order-mobile" disabled={submitting} className="btn-gold btn-shine btn-lg mt-5 w-full">
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    {t.checkout.placing}
                  </>
                ) : (
                  <>
                    {t.checkout.placeOrder}
                    <Arrow className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Summary */}
          <aside className="lg:sticky lg:top-[98px]">
            <div className="overflow-hidden rounded-[1.8rem] border border-luxora-gold/25 bg-[#0d0c10] shadow-modal">
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4 sm:px-6">
                <h2 className="text-base font-bold text-luxora-cream">{t.checkout.summaryTitle}</h2>
                <span className="num rounded-full bg-luxora-gold/15 px-2.5 py-1 text-[11px] font-bold text-luxora-goldLight">
                  {cartCount} {t.common.itemsLabel}
                </span>
              </div>

              {/* Items (editable quantities) */}
              <div className="px-5 pt-4 sm:px-6">
                <p className="text-[11.5px] leading-5 text-luxora-muted/80">{t.checkout.qtyEditHint}</p>
              </div>
              <ul className="max-h-[320px] space-y-2.5 overflow-y-auto px-5 py-3 sm:px-6" data-testid="checkout-items">
                {detailedCart.map((line) => {
                  const atMax = line.qty >= line.product.stock
                  return (
                    <li
                      key={`${line.productId}-${line.size ?? 'one'}`}
                      className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-2.5"
                    >
                      <div className="flex gap-3">
                        <Link
                          to={`/product/${line.productId}`}
                          className="relative h-[68px] w-[54px] shrink-0 overflow-hidden rounded-xl bg-[#e9dfcf]"
                        >
                          <img src={line.product.image} alt={line.product.name[lang]} className="h-full w-full object-cover" />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/product/${line.productId}`}
                              className="line-clamp-2 text-[13px] font-bold leading-snug text-luxora-cream transition hover:text-luxora-goldLight"
                            >
                              {line.product.name[lang]}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromCart(line.productId, line.size)}
                              aria-label={`${t.cart.remove} — ${line.product.name[lang]}`}
                              className="shrink-0 rounded-full p-1 text-luxora-muted/70 transition hover:bg-luxora-danger/10 hover:text-luxora-danger"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-[11px] text-luxora-muted">
                            {line.size ? `${t.cart.size}: ${line.size} · ` : ''}
                            <span className="num">{formatPrice(line.product.price, lang)}</span>
                          </p>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <div className="inline-flex h-8 items-center rounded-full border border-white/12 bg-white/[0.04]">
                              <button
                                type="button"
                                onClick={() => updateQty(line.productId, line.size, line.qty - 1)}
                                aria-label={t.cart.decrease}
                                className="flex h-8 w-8 items-center justify-center rounded-full text-luxora-cream transition hover:bg-luxora-gold/15 hover:text-luxora-goldLight"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span
                                className="num min-w-6 text-center text-[12.5px] font-bold text-luxora-cream"
                                data-testid={`summary-qty-${line.productId}`}
                              >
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
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="num text-[13px] font-extrabold text-luxora-goldLight">
                              {formatPrice(line.lineTotal, lang)}
                            </span>
                          </div>
                          {atMax ? (
                            <p className="mt-1 text-[10.5px] font-semibold text-luxora-gold/80">{t.cart.maxStock}</p>
                          ) : null}
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>

              {/* Totals */}
              <div className="space-y-2.5 border-t border-white/[0.07] px-5 py-4 text-sm sm:px-6">
                <div className="flex items-center justify-between text-luxora-muted">
                  <span>{t.checkout.subtotal}</span>
                  <span className="num font-semibold text-luxora-cream" data-testid="checkout-subtotal">{formatPrice(subtotal, lang)}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-luxora-muted">
                  <span>
                    {t.checkout.shipping}
                    <span className="ms-1.5 text-[11px] text-luxora-muted/70">({deliveryMethodLabel(form.delivery, lang)})</span>
                  </span>
                  <span className="text-xs font-semibold text-luxora-goldLight" data-testid="checkout-shipping">{t.checkout.shippingTbd}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-[11.5px] text-luxora-muted/80">
                  <span>{t.checkout.paymentTitle}</span>
                  <span className="font-semibold text-luxora-goldLight">{paymentMethodLabel(form.payment, lang)}</span>
                </div>
                <p className="border-t border-white/[0.06] pt-2.5 text-[11px] leading-5 text-luxora-muted/70">
                  {t.checkout.shippingNote}
                </p>
              </div>

              <div className="border-t border-luxora-gold/20 bg-white/[0.025] px-5 py-5 sm:px-6">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-bold text-luxora-cream">{t.checkout.total}</span>
                  <span className="num text-2xl font-extrabold text-luxora-goldLight" data-testid="checkout-total">{formatPrice(total, lang)}</span>
                </div>
                <p className="mt-1.5 text-[11px] text-luxora-muted/75">
                  {wilayaCode ? `${t.checkout.deliveryEstimate}: ${estimate}` : t.checkout.shippingTbd}
                </p>

                {/* Desktop submit */}
                <div className="hidden lg:block">
                  <div className="mt-4">
                    <TermsCheckbox
                      checked={form.terms}
                      onChange={(checked) => setField('terms', checked)}
                      error={submitted && errors.terms ? errors.terms : undefined}
                      t={t}
                    />
                  </div>
                  <button type="button" data-testid="place-order-desktop" onClick={() => formRef.current?.requestSubmit()} disabled={submitting} className="btn-gold btn-shine btn-lg mt-4 w-full">
                    {submitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        {t.checkout.placing}
                      </>
                    ) : (
                      <>
                        {t.checkout.placeOrder}
                        <Arrow className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-luxora-muted/80">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-luxora-gold" />
                  {t.checkout.secure}
                </p>
                <p className="mt-2 flex items-start gap-2 text-[11px] leading-5 text-luxora-muted/80">
                  {STORE_CONFIG.whatsappNumber ? (
                    <>
                      <MessageCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3fbf7f]" />
                      {t.checkout.whatsappNote}
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-luxora-gold" />
                      {t.checkout.localNote}
                    </>
                  )}
                </p>
                {waLink ? (
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-luxora-goldLight transition hover:text-luxora-cream"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    {t.footer.whatsapp}
                  </a>
                ) : null}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}

function TermsCheckbox({
  checked,
  onChange,
  error,
  t
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  error?: string
  t: ReturnType<typeof useStore>['t']
}) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 text-start">
        <input
          type="checkbox"
          name="terms"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
          aria-invalid={!!error}
        />
        <span
          className={clsx(
            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-luxora-gold/60',
            checked ? 'border-luxora-gold bg-gold-sheen text-luxora-black' : error ? 'border-luxora-danger bg-luxora-danger/10' : 'border-white/25 bg-white/[0.04]'
          )}
          aria-hidden="true"
        >
          {checked ? <Check className="h-3.5 w-3.5" strokeWidth={3.2} /> : null}
        </span>
        <span className="text-[12px] leading-6 text-luxora-muted">
          {t.checkout.terms}
        </span>
      </label>
      {error ? (
        <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-luxora-danger">
          <CircleAlert className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  )
}
