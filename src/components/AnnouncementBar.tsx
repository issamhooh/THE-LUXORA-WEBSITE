import { useStore } from '../context/StoreContext'

export function AnnouncementBar() {
  const { t } = useStore()
  const items = [...t.announce, ...t.announce]

  return (
    <div className="relative z-40 flex h-9 items-center overflow-hidden bg-gold-sheen text-luxora-black">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-black/10" />
      <div className="flex w-max animate-marquee items-center whitespace-nowrap" dir="ltr">
        {[0, 1].map((group) => (
          <div key={group} className="flex shrink-0 items-center" aria-hidden={group === 1}>
            {items.map((item, index) => (
              <span key={`${group}-${index}`} className="flex items-center text-[11.5px] font-bold sm:text-xs">
                <span className="px-3 sm:px-5">{item}</span>
                <svg viewBox="0 0 16 16" className="h-2.5 w-2.5 shrink-0 opacity-70" fill="currentColor" aria-hidden="true">
                  <path d="M8 0l1.8 6.2L16 8l-6.2 1.8L8 16l-1.8-6.2L0 8l6.2-1.8L8 0z" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
