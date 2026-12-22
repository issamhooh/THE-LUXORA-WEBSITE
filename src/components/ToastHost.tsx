import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import clsx from 'clsx'
import { CheckCircle2 } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export function ToastHost() {
  const { toast } = useStore()
  const { pathname } = useLocation()
  if (!toast) return null
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/')
  return createPortal(
    <div
      className={clsx(
        'pointer-events-none fixed inset-x-0 z-[95] flex justify-center px-4 lg:bottom-8',
        isAdmin ? 'bottom-6' : 'bottom-[86px]'
      )}
    >
      <div
        key={toast.id}
        role="status"
        aria-live="polite"
        className="animate-pop flex max-w-full items-center gap-2.5 rounded-full border border-luxora-gold/40 bg-[#17140f]/95 px-5 py-3 text-sm font-semibold text-luxora-cream shadow-gold backdrop-blur"
      >
        <CheckCircle2 className="h-[18px] w-[18px] shrink-0 text-luxora-goldLight" />
        {toast.message}
      </div>
    </div>,
    document.body
  )
}
