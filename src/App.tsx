import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnnouncementBar } from './components/AnnouncementBar'
import { CartDrawer } from './components/CartDrawer'
import { FloatingWhatsApp } from './components/FloatingWhatsApp'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { MobileNav } from './components/MobileNav'
import { SearchOverlay } from './components/SearchOverlay'
import { ToastHost } from './components/ToastHost'
import { useStore } from './context/StoreContext'
import { AdminPage } from './pages/AdminPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { OrderPage } from './pages/OrderPage'
import { OrdersPage } from './pages/OrdersPage'
import { ProductPage } from './pages/ProductPage'
import { ShopPage } from './pages/ShopPage'

const DEFAULT_TITLE_AR = 'THE LUXORA — مجوهرات وإكسسوارات ذهبية | توصيل 69 ولاية'
const DEFAULT_TITLE_FR = 'THE LUXORA — Bijoux & accessoires dorés | Livraison 69 wilayas'

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/')
}

function ScrollToTop() {
  const { pathname, search } = useLocation()
  useEffect(() => {
    // HomePage handles scrolling for `?section=` targets itself once mounted.
    // Only pathname changes may reset scroll — clearing `section` afterwards must
    // not interrupt the smooth scroll to the requested home section.
    if (new URLSearchParams(search).has('section')) return
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: search-only updates keep the current scroll.
  }, [pathname])
  return null
}

function PageChrome() {
  const { lang, t } = useStore()
  const { pathname } = useLocation()

  useEffect(() => {
    if (isAdminPath(pathname)) {
      document.title = `${t.admin.title} | THE LUXORA`
    } else if (pathname === '/') {
      document.title = lang === 'ar' ? DEFAULT_TITLE_AR : DEFAULT_TITLE_FR
    } else if (pathname === '/checkout') {
      document.title = `${t.checkout.eyebrow} | THE LUXORA`
    } else if (pathname === '/orders') {
      document.title = `${t.orders.title} | THE LUXORA`
    }
  }, [lang, pathname, t.admin.title, t.checkout.eyebrow, t.orders.title])

  return null
}

export default function App() {
  const { t } = useStore()
  const location = useLocation()

  if (isAdminPath(location.pathname)) {
    return (
      <div className="min-h-screen bg-luxora-black text-luxora-cream">
        <ScrollToTop />
        <PageChrome />
        <Routes>
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/*" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <ToastHost />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-luxora-black text-luxora-cream">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-luxora-gold focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-luxora-black"
      >
        {t.nav.shop}
      </a>

      <ScrollToTop />
      <PageChrome />

      <AnnouncementBar />
      <Header />

      <main id="main" className="flex-1 pb-[76px] lg:pb-0">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order/:number" element={<OrderPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />
      <MobileNav />
      <FloatingWhatsApp />
      <CartDrawer />
      <SearchOverlay />
      <ToastHost />
    </div>
  )
}
