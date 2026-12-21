import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../context/StoreContext'

function nextDeadline(): Date {
  const now = new Date()
  const target = new Date(now)
  const daysUntilSunday = (7 - now.getDay()) % 7 || 7
  target.setDate(now.getDate() + daysUntilSunday)
  target.setHours(23, 59, 59, 999)
  return target
}

function diffParts(target: Date, now: Date): { days: number; hours: number; minutes: number; seconds: number } {
  const ms = Math.max(0, target.getTime() - now.getTime())
  return {
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor((ms / 3_600_000) % 24),
    minutes: Math.floor((ms / 60_000) % 60),
    seconds: Math.floor((ms / 1000) % 60)
  }
}

export function Countdown() {
  const { t } = useStore()
  const target = useMemo(() => nextDeadline(), [])
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const parts = diffParts(target, now)
  const cells = [
    { value: parts.days, label: t.offer.days },
    { value: parts.hours, label: t.offer.hours },
    { value: parts.minutes, label: t.offer.minutes },
    { value: parts.seconds, label: t.offer.seconds }
  ]

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-xs font-semibold text-luxora-cream/70">{t.offer.ends}</span>
      <div className="flex items-center gap-2" dir="ltr">
        {cells.map((cell, i) => (
          <div key={cell.label} className="flex items-center gap-2">
            <div className="flex h-[54px] w-[52px] flex-col items-center justify-center rounded-xl border border-luxora-gold/30 bg-black/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
              <span className="num text-lg font-extrabold leading-none text-luxora-goldLight">
                {String(cell.value).padStart(2, '0')}
              </span>
              <span className="mt-1 text-[10px] font-medium leading-none text-luxora-cream/60">{cell.label}</span>
            </div>
            {i < cells.length - 1 ? <span className="pb-4 text-lg font-bold text-luxora-gold/60">:</span> : null}
          </div>
        ))}
      </div>
    </div>
  )
}
