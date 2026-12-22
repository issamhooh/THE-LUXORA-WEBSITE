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
import {
  buildCategories,
  PRODUCTS,
  type Category,
  type CategoryId,
  type Product
} from '../data/products'
import {
  applyContentOverrides,
  createDefaultCatalog,
  fetchPublishedCatalog,
  hydrateProduct,
  sanitizeCatalog,
  type CatalogData,
  type CatalogSource
} from '../lib/catalog'
import { STORAGE_KEYS, loadJSON, removeStored, saveJSON } from '../lib/storage'
import {
  buildOrder,
  forwardOrder,
  isValidStoredOrder,
  normalizeStoredOrder,
  ORDER_STATUSES,
  orderLineTotal,
  type CartLine,
  type Order,
  type OrderDraft,
  type OrderLine,
  type OrderStatus
} from '../lib/orders'

export interface DetailedCartLine extends CartLine {
  product: Product
  lineTotal: number
}

interface ToastState {
  id: number
  message: string
}

interface CatalogState {
  data: CatalogData
  source: CatalogSource
}

interface StoreContextValue {
  lang: Lang
  dir: 'rtl' | 'ltr'
  t: Copy
  setLang: (lang: Lang) => void
  toggleLang: () => void
  /** Active catalog (local admin changes > published catalog.json > built-in catalog). */
  catalog: CatalogData
  catalogSource: CatalogSource
  products: Product[]
  categories: Category[]
  saveCatalog: (next: CatalogData) => boolean
  resetCatalog: () => void
  refreshCatalog: () => Promise<void>
  getProductById: (id: string | undefined) => Product | undefined
  getCategoryById: (id: CategoryId) => Category
  getRelated: (product: Product, limit?: number) => Product[]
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
  updateOrderStatus: (number: string, status: OrderStatus) => void
  removeOrder: (number: string) => void
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  searchOpen: boolean
  setSearchOpen: (open: boolean) => void
  toast: ToastState | null
  notify: (message: string) => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

function builtinCatalog(): CatalogData {
  return createDefaultCatalog()
}

function hydrateCatalog(data: CatalogData): { data: CatalogData; products: Product[] } {
  const products = data.products.map(hydrateProduct).filter((p) => p.stock >= 0)
  return { data, products }
}

function loadInitialCatalog(): CatalogState {
  const stored = sanitizeCatalog(loadJSON<unknown>(STORAGE_KEYS.catalog, null))
  if (stored && stored.products.length > 0) return { data: stored, source: 'local' }
  return { data: builtinCatalog(), source: 'builtin' }
}

function sanitizeCartLines(raw: unknown, products: Product[]): CartLine[] {
  if (!Array.isArray(raw)) return []
  const result: CartLine[] = []
  const seen = new Set<string>()
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const line = item as Partial<CartLine>
    if (typeof line.productId !== 'string') continue
    const product = products.find((p) => p.id === line.productId)
    if (!product || product.stock <= 0) continue
    const size =
      typeof line.size === 'string' && product.sizes?.includes(line.size) ? line.size : undefined
    // A product that requires a size cannot be restored without one.
    if (product.sizes && product.sizes.length > 0 && !size) continue
    const key = `${product.id}::${size ?? ''}`
    if (seen.has(key)) continue
    seen.add(key)
    const qty = Math.max(1, Math.min(product.stock, Math.floor(Number(line.qty) || 1)))
    const clean: CartLine = { productId: product.id, qty }
    if (size) clean.size = size
    result.push(clean)
  }
  return result
}

function sanitizeOrders(raw: unknown): Order[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(isValidStoredOrder)
    .map(normalizeStoredOrder)
    .slice(0, 80)
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = loadJSON<unknown>(STORAGE_KEYS.lang, null)
    return isLang(stored) ? stored : 'ar'
  })
  const initialCatalog = useMemo(loadInitialCatalog, [])
  const initialProducts = useMemo(
    () => hydrateCatalog(initialCatalog.data).products,
    [initialCatalog]
  )
  const [catalogState, setCatalogState] = useState<CatalogState>(initialCatalog)
  const [cart, setCart] = useState<CartLine[]>(() =>
    sanitizeCartLines(loadJSON<unknown>(STORAGE_KEYS.cart, []), initialProducts)
  )
  const [wishlist, setWishlist] = useState<string[]>(() => {
    const raw = loadJSON<unknown>(STORAGE_KEYS.wishlist, [])
    return Array.isArray(raw)
      ? raw.filter(
          (id): id is string =>
            typeof id === 'string' && initialProducts.some((p) => p.id === id)
        )
      : []
  })
  const [orders, setOrders] = useState<Order[]>(() => sanitizeOrders(loadJSON<unknown>(STORAGE_KEYS.orders, [])))
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [toast, setToast] = useState<ToastState | null>(null)
  const toastTimer = useRef<number | null>(null)
  const toastId = useRef(0)
  const hasLocalOverride = useRef(initialCatalog.source === 'local')
  const publishedRef = useRef<CatalogData | null>(null)

  const hydrated = useMemo(() => hydrateCatalog(catalogState.data), [catalogState.data])
  const products = hydrated.products
  const categories = useMemo(() => buildCategories(products), [products])
  const productsRef = useRef(products)
  productsRef.current = products
  const cartRef = useRef(cart)
  cartRef.current = cart

  const t = useMemo(
    () => applyContentOverrides(dictionaries[lang], catalogState.data.content, lang),
    [lang, catalogState.data.content]
  )
  const dir: 'rtl' | 'ltr' = lang === 'ar' ? 'rtl' : 'ltr'

  // Load the published catalog (public/catalog.json) when the storefront boots.
  useEffect(() => {
    let alive = true
    void fetchPublishedCatalog().then((published) => {
      if (!alive || !published) return
      publishedRef.current = published
      if (!hasLocalOverride.current) {
        setCatalogState({ data: published, source: 'published' })
      }
    })
    return () => {
      alive = false
    }
  }, [])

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

  const getProductById = useCallback(
    (id: string | undefined) => (id ? productsRef.current.find((p) => p.id === id) : undefined),
    []
  )

  const getCategoryById = useCallback(
    (id: CategoryId) => categories.find((c) => c.id === id) ?? categories[0],
    [categories]
  )

  const getRelated = useCallback(
    (product: Product, limit = 4): Product[] => {
      const list = productsRef.current
      const same = list
        .filter((p) => p.id !== product.id && p.category === product.category)
        .sort((a, b) => b.popularity - a.popularity)
      const others = list
        .filter((p) => p.id !== product.id && p.category !== product.category)
        .sort((a, b) => b.popularity - a.popularity)
      return [...same, ...others].slice(0, limit)
    },
    []
  )

  const saveCatalog = useCallback((next: CatalogData): boolean => {
    const clean = sanitizeCatalog(next)
    if (!clean) return false
    const stamped: CatalogData = {
      ...clean,
      version: 1,
      updatedAt: new Date().toISOString()
    }
    hasLocalOverride.current = true
    setCatalogState({ data: stamped, source: 'local' })
    saveJSON(STORAGE_KEYS.catalog, stamped)
    // Re-validate cart/wishlist against the edited catalog.
    const active = hydrateCatalog(stamped).products
    setCart((prev) => sanitizeCartLines(prev, active))
    setWishlist((prev) => prev.filter((id) => active.some((p) => p.id === id)))
    return true
  }, [])

  const resetCatalog = useCallback(() => {
    hasLocalOverride.current = false
    removeStored(STORAGE_KEYS.catalog)
    const published = publishedRef.current
    setCatalogState(
      published
        ? { data: published, source: 'published' }
        : { data: builtinCatalog(), source: 'builtin' }
    )
    const active = hydrateCatalog(published ?? builtinCatalog()).products
    setCart((prev) => sanitizeCartLines(prev, active))
    setWishlist((prev) => prev.filter((id) => active.some((p) => p.id === id)))
  }, [])

  const refreshCatalog = useCallback(async () => {
    const published = await fetchPublishedCatalog()
    if (published) publishedRef.current = published
    if (hasLocalOverride.current) return
    setCatalogState(
      published
        ? { data: published, source: 'published' }
        : { data: builtinCatalog(), source: 'builtin' }
    )
  }, [])

  const addToCart = useCallback(
    (productId: string, size?: string, qty = 1): boolean => {
      const product = productsRef.current.find((p) => p.id === productId)
      if (!product || product.stock <= 0) return false
      const needsSize = !!product.sizes && product.sizes.length > 0
      if (needsSize && (!size || !product.sizes!.includes(size))) return false
      const resolvedSize = needsSize ? size : undefined
      const requested = Math.max(1, Math.floor(Number(qty) || 1))
      const key = `${productId}::${resolvedSize ?? ''}`
      const existing = cartRef.current.find(
        (line) => line.productId === productId && (line.size ?? '') === (resolvedSize ?? '')
      )
      const current = existing?.qty ?? 0
      const room = Math.max(0, product.stock - current)
      const added = Math.min(room, requested)
      const merged = current + added

      setCart((prev) => {
        const idx = prev.findIndex((line) => `${line.productId}::${line.size ?? ''}` === key)
        if (idx >= 0) {
          if (merged === prev[idx].qty) return prev
          const next = [...prev]
          next[idx] = { ...next[idx], qty: merged }
          return next
        }
        if (added <= 0) return prev
        const line: CartLine = { productId, qty: added }
        if (resolvedSize) line.size = resolvedSize
        return [...prev, line]
      })

      if (added <= 0) {
        notify(t.product.maxStockInCart)
      } else if (added < requested) {
        notify(t.product.stockLimited)
      } else {
        notify(t.featured.added)
      }
      return true
    },
    [notify, t.featured.added, t.product.maxStockInCart, t.product.stockLimited]
  )

  const updateQty = useCallback((productId: string, size: string | undefined, qty: number) => {
    const product = productsRef.current.find((p) => p.id === productId)
    const max = product?.stock ?? 99
    setCart((prev) => {
      if (qty <= 0) {
        return prev.filter((line) => !(line.productId === productId && (line.size ?? '') === (size ?? '')))
      }
      return prev.map((line) =>
        line.productId === productId && (line.size ?? '') === (size ?? '')
          ? { ...line, qty: Math.min(max, Math.max(1, Math.floor(qty))) }
          : line
      )
    })
  }, [])

  const removeFromCart = useCallback((productId: string, size?: string) => {
    setCart((prev) =>
      prev.filter((line) => !(line.productId === productId && (line.size ?? '') === (size ?? '')))
    )
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const toggleWishlist = useCallback((productId: string) => {
    if (!productsRef.current.some((p) => p.id === productId)) return
    setWishlist((prev) => (prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]))
  }, [])

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist])

  const detailedCart = useMemo<DetailedCartLine[]>(() => {
    return cart.flatMap((line) => {
      const product = products.find((p) => p.id === line.productId)
      if (!product || product.stock <= 0) return []
      if (product.sizes && product.sizes.length > 0 && (!line.size || !product.sizes.includes(line.size))) {
        return []
      }
      const qty = Math.max(1, Math.min(product.stock, line.qty))
      return [{ ...line, qty, product, lineTotal: product.price * qty }]
    })
  }, [cart, products])

  const cartCount = useMemo(() => detailedCart.reduce((sum, line) => sum + line.qty, 0), [detailedCart])
  const subtotal = useMemo(() => detailedCart.reduce((sum, line) => sum + line.lineTotal, 0), [detailedCart])

  const placeOrder = useCallback(
    (draft: OrderDraft): Order => {
      const existing = orders.map((o) => o.number)
      const order = buildOrder(draft, existing, productsRef.current)
      setOrders((prev) => [order, ...prev])
      setCart([])
      if (STORE_CONFIG.orderWebhookUrl) {
        void forwardOrder(order).then((ok) => {
          if (!ok) return
          setOrders((prev) =>
            prev.map((o) => (o.number === order.number ? { ...o, remoteForwarded: true } : o))
          )
        })
      }
      return order
    },
    [orders]
  )

  const findOrder = useCallback((number: string) => orders.find((o) => o.number === number.trim()), [orders])

  const updateOrderStatus = useCallback((number: string, status: OrderStatus) => {
    if (!ORDER_STATUSES.includes(status)) return
    setOrders((prev) =>
      prev.map((order) =>
        order.number === number ? { ...order, status, updatedAt: new Date().toISOString() } : order
      )
    )
  }, [])

  const removeOrder = useCallback((number: string) => {
    setOrders((prev) => prev.filter((order) => order.number !== number))
  }, [])

  const value = useMemo<StoreContextValue>(
    () => ({
      lang,
      dir,
      t,
      setLang,
      toggleLang,
      catalog: catalogState.data,
      catalogSource: catalogState.source,
      products,
      categories,
      saveCatalog,
      resetCatalog,
      refreshCatalog,
      getProductById,
      getCategoryById,
      getRelated,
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
      updateOrderStatus,
      removeOrder,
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
      catalogState.data,
      catalogState.source,
      products,
      categories,
      saveCatalog,
      resetCatalog,
      refreshCatalog,
      getProductById,
      getCategoryById,
      getRelated,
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
      updateOrderStatus,
      removeOrder,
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

export type { OrderLine, Order, OrderDraft, CartLine, OrderStatus }
export { orderLineTotal }
export { PRODUCTS }
