import { createPortal } from 'react-dom'
import { CheckCircle2 } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export function ToastHost() {
  const { toast } = useStore()
  if (!toast) return null
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-[86px] z-[95] flex justify-center px-4 lg:bottom-8">
      <div
        key={toast.id}
        role="status"
        aria-live="polite"
        className="animate-pop flex items-center gap-2.5 rounded-full border border-luxora-gold/40 bg-[#17140f]/95 px-5 py-3 text-sm font-semibold text-luxora-cream shadow-gold backdrop-blur"
      >
        <CheckCircle2 className="h-4.5 w-4.5 h-[18px] w-[18px] shrink-0 text-luxora-goldLight" />
        {toast.message}
      </div>
    </div>,
    document.body
  )
}
