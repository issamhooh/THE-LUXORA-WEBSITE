import { MessageCircle } from 'lucide-react'
import { whatsappUrl } from '../config'
import { useStore } from '../context/StoreContext'

export function FloatingWhatsApp() {
  const { lang } = useStore()
  const link = whatsappUrl(
    lang === 'ar'
      ? 'مرحباً THE LUXORA ✨ أريد الاستفسار عن إكسسواراتكم.'
      : 'Bonjour THE LUXORA ✨ Je souhaite des informations sur vos accessoires.'
  )
  if (!link) return null
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp"
      className="fixed bottom-[86px] end-4 z-30 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#20a35f] text-white shadow-[0_14px_35px_-8px_rgba(32,163,95,0.75)] transition-transform duration-300 hover:scale-105 active:scale-95 lg:bottom-6 lg:end-6"
    >
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#20a35f]/40" />
      <MessageCircle className="h-6 w-6" strokeWidth={2.2} />
    </a>
  )
}
