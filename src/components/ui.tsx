import clsx from 'clsx'
import { Minus, Plus, Star } from 'lucide-react'
import type { ReactNode } from 'react'
import { discountPercent, formatPrice } from '../lib/format'
import type { Lang } from '../i18n'
import { StarOrnament } from './Logo'
import { Reveal } from './Reveal'

export function Stars({
  rating,
  size = 14,
  className
}: {
  rating: number
  size?: number
  className?: string
}) {
  const clamped = Math.max(0, Math.min(5, rating))
  return (
    <span
      className={clsx('relative inline-flex shrink-0 items-center gap-[2px]', className)}
      role="img"
      aria-label={`${rating.toFixed(1)} / 5`}
    >
      <span className="flex items-center gap-[2px] text-white/15">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} style={{ width: size, height: size }} fill="currentColor" strokeWidth={0} />
        ))}
      </span>
      <span
        className="absolute inset-y-0 start-0 flex items-center gap-[2px] overflow-hidden text-luxora-gold"
        style={{ width: `${(clamped / 5) * 100}%` }}
        aria-hidden="true"
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} style={{ width: size, height: size }} fill="currentColor" strokeWidth={0} className="shrink-0" />
        ))}
      </span>
    </span>
  )
}

export function Price({
  price,
  compareAt,
  lang,
  size = 'md',
  tone = 'dark',
  showDiscount = false,
  className
}: {
  price: number
  compareAt?: number
  lang: Lang
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** tone describes the surface: "dark" surface => light text; "light" surface => ink text */
  tone?: 'dark' | 'light'
  showDiscount?: boolean
  className?: string
}) {
  const discount = discountPercent(price, compareAt)
  const sizes = {
    sm: 'text-[15px]',
    md: 'text-lg',
    lg: 'text-2xl',
    xl: 'text-3xl sm:text-4xl'
  }[size]
  return (
    <span className={clsx('inline-flex flex-wrap items-baseline gap-x-2 gap-y-1', className)}>
      <span
        data-testid="price"
        className={clsx(
          'num font-extrabold leading-none',
          sizes,
          tone === 'dark' ? 'text-luxora-goldLight' : 'text-luxora-black'
        )}
      >
        {formatPrice(price, lang)}
      </span>
      {compareAt && compareAt > price ? (
        <span
          className={clsx(
            'num text-[13px] font-medium line-through decoration-luxora-danger/60',
            tone === 'dark' ? 'text-luxora-muted/75' : 'text-luxora-black/45'
          )}
        >
          {formatPrice(compareAt, lang)}
        </span>
      ) : null}
      {showDiscount && discount > 0 ? (
        <span className="num inline-flex items-center rounded-full bg-luxora-wine px-2 py-0.5 text-[11px] font-bold leading-none text-white">
          -{discount}%
        </span>
      ) : null}
    </span>
  )
}

export function QtyControl({
  value,
  onChange,
  min = 1,
  max = 99,
  tone = 'dark',
  className
}: {
  value: number
  onChange: (next: number) => void
  min?: number
  max?: number
  tone?: 'dark' | 'light'
  className?: string
}) {
  const btn =
    tone === 'dark'
      ? 'text-luxora-cream hover:bg-luxora-gold/15 hover:text-luxora-goldLight'
      : 'text-luxora-black hover:bg-luxora-black/10'
  const wrap =
    tone === 'dark'
      ? 'border-white/12 bg-white/[0.04] text-luxora-cream'
      : 'border-luxora-black/10 bg-white text-luxora-black'
  return (
    <div className={clsx('inline-flex h-11 items-center rounded-full border', wrap, className)}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="minus"
        className={clsx('flex h-full w-10 items-center justify-center rounded-full transition disabled:opacity-30', btn)}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="num min-w-8 text-center text-sm font-bold">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="plus"
        className={clsx('flex h-full w-10 items-center justify-center rounded-full transition disabled:opacity-30', btn)}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  text,
  align = 'center',
  tone = 'dark',
  className
}: {
  eyebrow: string
  title: ReactNode
  text?: string
  align?: 'center' | 'start'
  /** "dark" = dark background */
  tone?: 'dark' | 'light'
  className?: string
}) {
  const isCenter = align === 'center'
  return (
    <Reveal
      className={clsx(
        'flex flex-col',
        isCenter ? 'items-center text-center' : 'items-start text-start',
        className
      )}
    >
      <span className={clsx('eyebrow', tone === 'light' && 'eyebrow-dark', isCenter && 'eyebrow-center')}>
        {eyebrow}
      </span>
      <h2
        className={clsx(
          'mt-4 max-w-3xl text-[1.75rem] font-bold leading-[1.3] sm:text-4xl lg:text-[2.65rem]',
          tone === 'dark' ? 'text-luxora-cream' : 'text-luxora-black'
        )}
      >
        {title}
      </h2>
      {text ? (
        <p
          className={clsx(
            'mt-4 max-w-2xl text-[15px] leading-7',
            tone === 'dark' ? 'text-luxora-muted' : 'text-luxora-black/60'
          )}
        >
          {text}
        </p>
      ) : null}
    </Reveal>
  )
}

export function Ornament({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  return (
    <div className={clsx('flex items-center justify-center gap-3', className)} aria-hidden="true">
      <span className={clsx('h-px w-12 sm:w-20', tone === 'dark' ? 'bg-gradient-to-l from-luxora-gold/60 to-transparent' : 'bg-gradient-to-l from-luxora-goldDark/50 to-transparent')} />
      <StarOrnament className={clsx('h-4 w-4', tone === 'light' && 'text-luxora-goldDark')} />
      <span className={clsx('h-px w-12 sm:w-20', tone === 'dark' ? 'bg-gradient-to-r from-luxora-gold/60 to-transparent' : 'bg-gradient-to-r from-luxora-goldDark/50 to-transparent')} />
    </div>
  )
}
