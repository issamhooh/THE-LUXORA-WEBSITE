import clsx from 'clsx'

interface LogoProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
  stacked?: boolean
  light?: boolean
}

const ICON_SIZES: Record<NonNullable<LogoProps['size']>, string> = {
  sm: 'h-10 w-10',
  md: 'h-[52px] w-[52px]',
  lg: 'h-[68px] w-[68px]'
}

const WORD_SIZES: Record<NonNullable<LogoProps['size']>, { top: string; main: string; tag: string }> = {
  sm: { top: 'text-[6.5px] tracking-[0.42em]', main: 'text-[17px] tracking-[0.2em]', tag: 'text-[8.5px]' },
  md: { top: 'text-[7.5px] tracking-[0.48em]', main: 'text-[21px] tracking-[0.2em]', tag: 'text-[9.5px]' },
  lg: { top: 'text-[9px] tracking-[0.52em]', main: 'text-[28px] tracking-[0.2em]', tag: 'text-[11px]' }
}

export function Logo({ className, size = 'md', stacked = true, light = true }: LogoProps) {
  const icon = ICON_SIZES[size]
  const word = WORD_SIZES[size]
  return (
    <span className={clsx('inline-flex items-center gap-2.5 select-none', className)} aria-label="THE LUXORA">
      <svg viewBox="0 0 64 64" className={clsx('shrink-0 drop-shadow-[0_0_14px_rgba(212,175,55,0.25)]', icon)} role="img" aria-hidden="true">
        <defs>
          <linearGradient id="lux-logo-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fbf0c6" />
            <stop offset="45%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#9c7a22" />
          </linearGradient>
          <radialGradient id="lux-logo-bg" cx="50%" cy="35%" r="75%">
            <stop offset="0%" stopColor="#1d1a12" />
            <stop offset="100%" stopColor="#08080a" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="30.2" fill="url(#lux-logo-bg)" stroke="url(#lux-logo-gold)" strokeWidth="1.7" />
        <circle cx="32" cy="32" r="26.6" fill="none" stroke="url(#lux-logo-gold)" strokeWidth="0.65" strokeOpacity="0.65" />
        <circle cx="32" cy="32" r="24.4" fill="none" stroke="url(#lux-logo-gold)" strokeWidth="0.35" strokeDasharray="1.2 2.4" strokeOpacity="0.55" />
        {/* Crown */}
        <path d="M22.6 19.3 25 12.6l4.3 3.6L32 9.8l2.7 6.4 4.3-3.6 2.4 6.7Z" fill="url(#lux-logo-gold)" />
        <circle cx="25" cy="12.1" r="0.9" fill="#fbf0c6" />
        <circle cx="32" cy="9.3" r="1" fill="#fbf0c6" />
        <circle cx="39" cy="12.1" r="0.9" fill="#fbf0c6" />
        <rect x="22.6" y="19.3" width="18.8" height="1.15" rx="0.5" fill="#fbf0c6" fillOpacity="0.85" />
        {/* Letter L */}
        <text
          x="32.6"
          y="45.6"
          textAnchor="middle"
          fontFamily="'Playfair Display', Georgia, 'Times New Roman', serif"
          fontSize="25"
          fontWeight="700"
          fill="url(#lux-logo-gold)"
        >
          L
        </text>
        {/* Sparkles */}
        <path d="M16.8 34.8c.25 1.35.8 1.9 2.15 2.15-1.35.25-1.9.8-2.15 2.15-.25-1.35-.8-1.9-2.15-2.15 1.35-.25 1.9-.8 2.15-2.15Z" fill="#f6e4a6" />
        <path d="M47.4 27.4c.22 1.15.7 1.63 1.85 1.85-1.15.22-1.63.7-1.85 1.85-.22-1.15-.7-1.63-1.85-1.85 1.15-.22 1.63-.7 1.85-1.85Z" fill="#f6e4a6" />
      </svg>
      <span className={clsx('flex flex-col', stacked ? 'items-center' : 'items-start')}>
        <span className={clsx('font-sans font-semibold leading-none text-luxora-goldLight/90', word.top)} style={{ marginInlineEnd: `-${size === 'lg' ? '0.52em' : '0.48em'}` }}>
          THE
        </span>
        <span className={clsx('gold-text font-display font-bold leading-[1.08]', word.main)} style={{ marginInlineEnd: '-0.2em' }}>
          LUXORA
        </span>
        <span className={clsx('mt-0.5 font-sans font-medium leading-none', word.tag, light ? 'text-luxora-cream/55' : 'text-luxora-black/55')}>
          {size === 'sm' ? 'JEWELRY' : 'JEWELRY & ACCESSORIES'}
        </span>
      </span>
    </span>
  )
}

/** Decorative eight-point star used as a section ornament. */
export function StarOrnament({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={clsx('h-5 w-5 text-luxora-gold', className)} aria-hidden="true" fill="none">
      <path d="M24 3l5.3 10.7L40 8.5l-5.2 10.7L45.5 24l-10.7 4.8L40 39.5l-10.7-5.2L24 45l-5.3-10.7L8 39.5l5.2-10.7L2.5 24l10.7-4.8L8 8.5l10.7 5.2L24 3Z" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="24" cy="24" r="3.2" fill="currentColor" />
    </svg>
  )
}
