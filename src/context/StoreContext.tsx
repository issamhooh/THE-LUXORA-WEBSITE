import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from 'react'
import { STORE_CONFIG } from '../config'
import { dictionaries, isLang, type Copy, type Lang } from '../i18n'
import { getProduct, type Product } from '../data/products'
import { STORAGE_KEYS, loadJSON, saveJSON } from '../lib/storage'
import {
  buildOrder,
  forwardOrder,
  isValidStoredOrder,
  orderLineTotal,
  type CartLine,
  type Order,
  type OrderDraft,
  type OrderLine
} from '../lib/orders'

export interface DetailedCartLine extends CartLine {
  product: Product
  lineTotal: number
}

interface ToastState {
  id: number
  message: string
}

interface StoreContextValue {
  lang: Lang
  dir: 'rtl' | 'ltr'
  t: Copy
  setLang: (lang: Lang) => void
  toggleLang: () => void
  cart: CartLine[]
  detailedCart: DetailedCartLine[]
  cartCount: number
  subtotal: number
  addToCart: (productId: string, size?: string, qty?: number) => boolean
  updateQty: (productId: string, size: string | undefined, qty: number) => void
  removeFromCart: (productId: string, size?: string) => void
  clearCart: () => void
  wishlist: string[]
  toggleWishlist: (productId: string) => void
  isWishlisted: (productId: string) => boolean
  orders: Order[]
  placeOrder: (draft: OrderDraft) => Order
  findOrder: (number: string) => Order | undefined
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  searchOpen: boolean
  setSearchOpen: (open: boolean) => void
  toast: ToastState | null
  notify: (message: string) => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

function sanitizeCart(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return []
  const lines: CartLine[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const line = item as Partial<CartLine>
    if (typeof line.productId !== 'string') continue
    const product = getProduct(line.productId)
    if (!product) continue
    const qty = Math.max(1, Math.min(product.stock, Math.floor(Number(line.qty) || 1)))
    const size = typeof line.size === 'string' && product.sizes?.includes(line.size) ? line.size : undefined
    lines.push({ productId: product.id, size, qty })
  }
  return lines
}

function sanitizeOrders(raw: unknown): Order[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(isValidStoredOrder).slice(0, 60)
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = loadJSON<unknown>(STORAGE_KEYS.lang, null)
    return isLang(stored) ? stored : 'ar'
  })
  const [cart, setCart] = useState<CartLine[]>(() => sanitizeCart(loadJSON<unknown>(STORAGE_KEYS.cart, [])))
  const [wishlist, setWishlist] = useState<string[]>(() => {
    const raw = loadJSON<unknown>(STORAGE_KEYS.wishlist, [])
    return Array.isArray(raw) ? raw.filter((id): id is string => typeof id === 'string' && !!getProduct(id)) : []
  })
  const [orders, setOrders] = useState<Order[]>(() => sanitizeOrders(loadJSON<unknown>(STORAGE_KEYS.orders, [])))
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [toast, setToast] = useState<ToastState | null>(null)
  const toastTimer = useRef<number | null>(null)
  const toastId = useRef(0)

  const t = dictionaries[lang]
  const dir: 'rtl' | 'ltr' = lang === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    saveJSON(STORAGE_KEYS.lang, lang)
  }, [lang, dir])

  useEffect(() => {
    saveJSON(STORAGE_KEYS.cart, cart)
  }, [cart])

  useEffect(() => {
    saveJSON(STORAGE_KEYS.wishlist, wishlist)
  }, [wishlist])

  useEffect(() => {
    saveJSON(STORAGE_KEYS.orders, orders)
  }, [orders])

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
  }, [])

  const notify = useCallback((message: string) => {
    toastId.current += 1
    setToast({ id: toastId.current, message })
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2800)
  }, [])

  const setLang = useCallback((next: Lang) => {
    if (isLang(next)) setLangState(next)
  }, [])

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'ar' ? 'fr' : 'ar'))
  }, [])

  const addToCart = useCallback(
    (productId: string, size?: string, qty = 1): boolean => {
      const product = getProduct(productId)
      if (!product || product.stock <= 0) return false
      if (product.sizes && product.sizes.length > 0 && (!size || !product.sizes.includes(size))) return false
      const resolvedSize = product.sizes && product.sizes.length > 0 ? size : undefined
      const amount = Math.max(1, Math.floor(qty))
      setCart((prev) => {
        const idx = prev.findIndex((line) => line.productId === productId && line.size === resolvedSize)
        if (idx >= 0) {
          const next = [...prev]
          const merged = Math.min(product.stock, next[idx].qty + amount)
          next[idx] = { ...next[idx], qty: merged }
          return next
        }
        return [...prev, { productId, size: resolvedSize, qty: Math.min(product.stock, amount) }]
      })
      notify(t.featured.added)
      return true
    },
    [notify, t.featured.added]
  )

  const updateQty = useCallback((productId: string, size: string | undefined, qty: number) => {
    setCart((prev) => {
      const product = getProduct(productId)
      const max = product?.stock ?? 99
      if (qty <= 0) return prev.filter((line) => !(line.productId === productId && line.size === size))
      return prev.map((line) =>
        line.productId === productId && line.size === size ? { ...line, qty: Math.min(max, Math.max(1, Math.floor(qty))) } : line
      )
    })
  }, [])

  const removeFromCart = useCallback((productId: string, size?: string) => {
    setCart((prev) => prev.filter((line) => !(line.productId === productId && line.size === size)))
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const toggleWishlist = useCallback((productId: string) => {
    if (!getProduct(productId)) return
    setWishlist((prev) => (prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]))
  }, [])

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist])

  const detailedCart = useMemo<DetailedCartLine[]>(() => {
    return cart.flatMap((line) => {
      const product = getProduct(line.productId)
      if (!product) return []
      return [{ ...line, product, lineTotal: product.price * line.qty }]
    })
  }, [cart])

  const cartCount = useMemo(() => cart.reduce((sum, line) => sum + line.qty, 0), [cart])
  const subtotal = useMemo(() => detailedCart.reduce((sum, line) => sum + line.lineTotal, 0), [detailedCart])

  const placeOrder = useCallback(
    (draft: OrderDraft): Order => {
      const existing = orders.map((o) => o.number)
      const order = buildOrder(draft, existing)
      setOrders((prev) => [order, ...prev])
      setCart([])
      if (STORE_CONFIG.orderWebhookUrl) {
        void forwardOrder(order).then((ok) => {
          if (!ok) return
          setOrders((prev) => prev.map((o) => (o.number === order.number ? { ...o, remoteForwarded: true } : o)))
        })
      }
      return order
    },
    [orders]
  )

  const findOrder = useCallback((number: string) => orders.find((o) => o.number === number.trim()), [orders])

  const value = useMemo<StoreContextValue>(
    () => ({
      lang,
      dir,
      t,
      setLang,
      toggleLang,
      cart,
      detailedCart,
      cartCount,
      subtotal,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      wishlist,
      toggleWishlist,
      isWishlisted,
      orders,
      placeOrder,
      findOrder,
      cartOpen,
      setCartOpen,
      searchOpen,
      setSearchOpen,
      toast,
      notify
    }),
    [
      lang,
      dir,
      t,
      setLang,
      toggleLang,
      cart,
      detailedCart,
      cartCount,
      subtotal,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      wishlist,
      toggleWishlist,
      isWishlisted,
      orders,
      placeOrder,
      findOrder,
      cartOpen,
      searchOpen,
      toast,
      notify
    ]
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

export type { OrderLine, Order, OrderDraft, CartLine }
export { orderLineTotal }
