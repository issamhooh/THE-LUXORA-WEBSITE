import { test, expect } from '@playwright/test'
import { expectNoHorizontalOverflow, isMobileProject } from './helpers'

test.describe('Storefront — home, shop, product & search', () => {
  test('homepage tells the brand story and switches between Arabic RTL and French LTR', async ({ page }) => {
    await page.goto('/#/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('فخامة تشبهك')
    await expect(page).toHaveTitle(/THE LUXORA/)

    // The supplied black-velvet jewelry-stand photos drive the hero and lookbook.
    const heroImage = page.locator('section').first().locator('img[alt*="حامل مخملي"]').first()
    await expect(heroImage).toBeVisible()
    await expect(heroImage).toHaveAttribute('src', /model-square/)
    const lookbook = page.locator('#lookbook')
    await expect(lookbook.locator('img')).toHaveCount(6)
    for (const key of [
      'model-square',
      'model-oval',
      'model-triangle',
      'model-knot',
      'model-circle',
      'model-s-prestige'
    ]) {
      await expect(lookbook.locator(`img[src*="${key}"]`)).toHaveCount(1)
    }
    await expect(page.locator('img[src*="model-s-prestige"]').first()).toBeVisible()

    // Delivery reaches all 69 wilayas and no delivery fee amount is advertised.
    await expect(page.locator('body')).toContainText('69 ولاية')
    await expect(page.locator('body')).not.toContainText('توصيل مجاني')
    await expect(page.locator('body')).not.toContainText('12,000')

    // The full landing narrative is rendered: categories, featured pieces, offer, story, lookbook, reviews, FAQ.
    for (const id of ['categories', 'featured', 'story', 'reviews', 'faq']) {
      await expect(page.locator(`#${id}`)).toBeVisible()
    }
    await expect(page.locator('#featured [data-testid="product-card"]')).toHaveCount(8)

    // Featured tabs switch the product grid in place.
    const featured = page.locator('#featured')
    await featured.getByRole('button', { name: 'أطقم كاملة', exact: true }).click()
    await expect(featured.locator('[data-testid="product-card"]')).toHaveCount(7)
    await featured.getByRole('button', { name: 'الكل', exact: true }).click()
    await expect(featured.locator('[data-testid="product-card"]')).toHaveCount(8)

    // FAQ accordion opens/closes independently.
    const faq = page.locator('#faq')
    const secondQuestion = faq.getByRole('button', { name: /هل الدفع عند الاستلام متوفر/ })
    await expect(secondQuestion).toHaveAttribute('aria-expanded', 'false')
    await secondQuestion.click()
    await expect(secondQuestion).toHaveAttribute('aria-expanded', 'true')

    // The hero "best sellers" CTA scrolls to the featured section.
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.getByRole('button', { name: 'اكتشفي الأكثر مبيعاً' }).click()
    await expect(featured).toBeInViewport()

    await expectNoHorizontalOverflow(page)

    // Language toggle updates document language/direction and persists.
    await page.getByRole('button', { name: 'Passer en français' }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Un luxe qui')
    await expect(page.getByRole('button', { name: 'التبديل إلى العربية' })).toBeVisible()
    expect(await page.evaluate(() => localStorage.getItem('luxora_store_v1_lang'))).toBe('"fr"')

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Un luxe qui')
    await expectNoHorizontalOverflow(page)

    await page.getByRole('button', { name: 'التبديل إلى العربية' }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  })

  test('shop filters by category, searches, sorts and handles empty states', async ({ page }) => {
    await page.goto('/#/shop')
    const cards = page.locator('[data-testid="product-card"]')
    await expect(cards).toHaveCount(19)
    await expect(page).toHaveTitle(/المتجر|LUXORA/)

    // Category filter updates URL + grid.
    await page.getByTestId('cat-sets').click()
    await expect(cards).toHaveCount(7)
    await expect(page).toHaveURL(/category=sets/)
    await expect(page.getByTestId('cat-sets')).toHaveAttribute('aria-pressed', 'true')

    // Price sorting inside "أطقم كاملة": ascending starts at 7,600, descending at 10,900.
    await page.getByTestId('shop-sort').selectOption('priceAsc')
    await expect(page).toHaveURL(/sort=priceAsc/)
    await expect(cards.first().getByTestId('price')).toContainText('7,600')
    await page.getByTestId('shop-sort').selectOption('priceDesc')
    await expect(cards.first().getByTestId('price')).toContainText('10,900')
    await page.getByTestId('shop-sort').selectOption('newest')
    await expect(cards).toHaveCount(7)

    // Search across all categories (Arabic normalization included).
    await page.getByTestId('cat-all').click()
    await page.getByTestId('shop-sort').selectOption('popular')
    await page.getByTestId('shop-search').fill('عقد')
    await expect(page).toHaveURL(/q=/)
    const matchCount = await cards.count()
    expect(matchCount).toBeGreaterThan(0)
    expect(matchCount).toBeLessThan(19)
    await expect(cards.first()).toBeVisible()

    // No-results state + reset.
    await page.getByTestId('shop-search').fill('قطعة-غير-موجودة')
    await expect(cards).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'لا توجد نتائج مطابقة' })).toBeVisible()
    await expectNoHorizontalOverflow(page)
    await page.getByRole('button', { name: 'إعادة تعيين الفلاتر' }).last().click()
    await expect(cards).toHaveCount(19)
    await expect(page.getByTestId('shop-search')).toHaveValue('')

    // Deep links restore filters directly.
    await page.goto('/#/shop?category=rings&sort=priceAsc')
    await expect(cards).toHaveCount(3)
    await expect(page.getByTestId('cat-rings')).toHaveAttribute('aria-pressed', 'true')
    const ringPrice = await cards.first().getByTestId('price').innerText()
    expect(ringPrice.replace(/[^\d]/g, '')).toBe('2700')
    await expectNoHorizontalOverflow(page)
  })

  test('product page validates size, switches gallery, manages wishlist and drives the cart drawer', async ({ page }) => {
    await page.goto('/#/product/bracelet-noeud-dore')
    await expect(page).toHaveTitle(/أسورة العقدة الذهبية/)
    await expect(page.getByTestId('product-title')).toHaveText('أسورة العقدة الذهبية')

    // Gallery: three thumbnails, selection changes main image.
    const thumbs = page.locator('button[aria-label^="أسورة العقدة الذهبية "]')
    await expect(thumbs).toHaveCount(3)
    await expect(thumbs.nth(0)).toHaveAttribute('aria-pressed', 'true')
    await thumbs.nth(1).click()
    await expect(thumbs.nth(1)).toHaveAttribute('aria-pressed', 'true')
    await expect(thumbs.nth(0)).toHaveAttribute('aria-pressed', 'false')

    // Adding without a size shows the inline validation and does not open the drawer.
    await page.getByTestId('add-to-cart').click()
    await expect(page.getByTestId('size-error')).toBeVisible()
    await expect(page.getByTestId('size-error')).toHaveText('يرجى اختيار المقاس أولاً')
    await expect(page.getByTestId('cart-drawer')).toHaveCount(0)
    await expect(page.getByTestId('cart-open')).toHaveAttribute('data-cart-count', '0')

    // Quantity 2 + size 18 cm, then wishlist.
    await page.getByRole('button', { name: 'plus', exact: true }).click()
    await page.getByRole('button', { name: '18 cm', exact: true }).click()
    await expect(page.getByTestId('size-error')).toHaveCount(0)
    await page.getByRole('button', { name: 'أضيفي إلى المفضلة', exact: true }).first().click()
    await expect(page.getByRole('button', { name: 'إزالة من المفضلة', exact: true }).first()).toBeVisible()
    expect(await page.evaluate(() => localStorage.getItem('luxora_store_v1_wishlist'))).toContain('bracelet-noeud-dore')

    // Add to cart → drawer opens with the chosen size and 2 × 3,900 = 7,800 DZD.
    await page.getByTestId('add-to-cart').click()
    const drawer = page.getByTestId('cart-drawer')
    await expect(drawer).toBeVisible()
    await expect(drawer).toContainText('أسورة العقدة الذهبية')
    await expect(drawer).toContainText('المقاس: 18 cm')
    await expect(drawer).toContainText('7,800 دج')
    await expect(page.getByTestId('cart-open')).toHaveAttribute('data-cart-count', '2')
    // No delivery-fee amounts or free-shipping progress are shown anywhere in the cart.
    await expect(drawer.getByRole('progressbar')).toHaveCount(0)
    await expect(drawer).not.toContainText('مجاني')
    await expect(drawer).not.toContainText('4,200')

    // Quantity controls: 7,800 → 11,700 → 15,600, capped at the 9 available pieces.
    await drawer.getByRole('button', { name: 'زيادة الكمية' }).click()
    await expect(drawer).toContainText('11,700 دج')
    await drawer.getByRole('button', { name: 'زيادة الكمية' }).click()
    await expect(drawer).toContainText('15,600 دج')
    for (let i = 0; i < 5; i += 1) {
      await drawer.getByRole('button', { name: 'زيادة الكمية' }).click()
    }
    await expect(drawer.getByTestId('cart-qty-bracelet-noeud-dore')).toHaveText('9')
    await expect(drawer.getByRole('button', { name: 'زيادة الكمية' })).toBeDisabled()
    await expect(drawer).toContainText('وصلت للكمية القصوى المتوفرة')
    await expect(drawer).toContainText('35,100 دج')
    await drawer.getByRole('button', { name: 'إنقاص الكمية' }).click()
    await expect(drawer.getByTestId('cart-qty-bracelet-noeud-dore')).toHaveText('8')
    await expect(drawer).toContainText('31,200 دج')

    // Remove the line → empty state + zero badge; Escape closes the drawer.
    await drawer.getByRole('button', { name: 'حذف' }).click()
    await expect(drawer).toContainText('سلتك فارغة حالياً')
    await expect(page.getByTestId('cart-open')).toHaveAttribute('data-cart-count', '0')
    await page.keyboard.press('Escape')
    await expect(drawer).toHaveCount(0)

    // Wishlist page lists exactly the saved product.
    await page.goto('/#/shop?wishlist=1')
    await expect(page.getByRole('heading', { name: 'مفضلتي', exact: true })).toBeVisible()
    await expect(page.locator('[data-testid="product-card"]')).toHaveCount(1)
    await expect(page.locator('[data-testid="product-card"]')).toContainText('أسورة العقدة الذهبية')
    await expectNoHorizontalOverflow(page)

    // A non-existent product shows the in-page not-found block.
    await page.goto('/#/product/does-not-exist')
    await expect(page.getByRole('heading', { name: 'الصفحة غير موجودة' })).toBeVisible()
  })

  test('search overlay finds products, shows an empty state and navigates to the shop', async ({ page }) => {
    await page.goto('/#/')
    await page.getByTestId('search-open').click()
    const overlay = page.getByTestId('search-overlay')
    await expect(overlay).toBeVisible()
    const input = overlay.locator('input')
    await expect(input).toBeFocused()

    // Trending chips are present; first 4 popular products are suggested before typing.
    await expect(overlay.getByRole('button', { name: 'طقم', exact: true })).toBeVisible()
    const links = overlay.locator('a[href^="#/product/"]')
    await expect(links).toHaveCount(4)

    // No results.
    await input.fill('zzzzzz')
    await expect(overlay).toContainText('لم نجد قطعة بهذا الاسم')
    await expect(links).toHaveCount(0)

    // View all results navigates to the shop with q=.
    await overlay.getByRole('button', { name: 'عرض كل النتائج' }).click()
    await expect(page).toHaveURL(/\/shop\?q=zzzzzz/)
    await expect(page.getByTestId('shop-search')).toHaveValue('zzzzzz')

    // Reopen: a real query lists products, and clicking one opens its page.
    await page.getByTestId('search-open').click()
    await expect(overlay).toBeVisible()
    await overlay.locator('input').fill('لؤلؤة')
    const pearl = overlay.getByRole('link').filter({ hasText: 'لؤلؤة' }).first()
    await expect(pearl).toBeVisible()
    await expect(overlay.locator('a[href^="#/product/"]').first()).toBeVisible()
    await pearl.click()
    await expect(page).toHaveURL(/\/product\//)
    await expect(overlay).toHaveCount(0)
    await expect(page.getByTestId('product-title')).toContainText('لؤلؤة')

    // Empty query → category chips navigate to filtered shop.
    await page.getByTestId('search-open').click()
    await overlay.getByRole('button', { name: 'خواتم', exact: true }).click()
    await expect(page).toHaveURL(/\/shop\?category=rings/)
    await expect(page.locator('[data-testid="product-card"]')).toHaveCount(3)
  })

  test('orders page handles empty state, invalid lookups and the 404 route', async ({ page }) => {
    await page.goto('/#/orders')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('طلباتي وتتبع الطلب')
    await expect(page.getByText('لا توجد طلبات بعد')).toBeVisible()

    // Empty lookup triggers the inline validation message.
    await page.getByRole('button', { name: 'تتبع الطلب', exact: true }).click()
    await expect(page.getByText('أدخلي رقم الطلب ورقم الهاتف معاً')).toBeVisible()

    // Well-formed but unknown order.
    await page.locator('#lookup-number').fill('LX-000000-0000')
    await page.locator('#lookup-phone').fill('0550123456')
    await page.getByRole('button', { name: 'تتبع الطلب', exact: true }).click()
    await expect(page.getByText('لم نجد طلباً مطابقاً على هذا الجهاز.')).toBeVisible()
    await expectNoHorizontalOverflow(page)

    // Unknown route → 404 page → back home.
    await page.goto('/#/this-route-does-not-exist')
    await expect(page.getByRole('heading', { name: 'الصفحة غير موجودة' })).toBeVisible()
    await page.getByRole('link', { name: 'العودة إلى الرئيسية' }).click()
    await expect(page).toHaveURL(/#\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('فخامة تشبهك')
  })

  test('responsive navigation switches between the header menu and the mobile bottom bar', async ({ page }, testInfo) => {
    const mobile = isMobileProject(testInfo)
    await page.goto('/#/')

    if (mobile) {
      const mobileNav = page.getByRole('navigation', { name: 'Mobile navigation' })
      await expect(mobileNav).toBeVisible()
      await expect(page.locator('header').getByRole('navigation', { name: 'Main navigation' })).toBeHidden()
      await expectNoHorizontalOverflow(page)

      await mobileNav.getByRole('link', { name: 'المتجر', exact: true }).click()
      await expect(page).toHaveURL(/\/shop/)
      await expect(mobileNav.getByRole('link', { name: 'المتجر', exact: true })).toHaveAttribute('aria-current', 'page')

      // Raised centre cart button opens the drawer.
      await page.getByTestId('mobile-cart-open').click()
      const drawer = page.getByTestId('cart-drawer')
      await expect(drawer).toBeVisible()
      await expect(drawer).toContainText('سلتك فارغة حالياً')
      await page.keyboard.press('Escape')
      await expect(drawer).toHaveCount(0)

      // Wishlist tab + orders tab active states.
      await mobileNav.getByRole('link', { name: 'مفضلتي', exact: true }).click()
      await expect(page).toHaveURL(/\/shop\?wishlist=1/)
      await expect(mobileNav.getByRole('link', { name: 'مفضلتي', exact: true })).toHaveAttribute('aria-current', 'page')
      await expect(page.getByText('لم تضيفي أي قطعة إلى مفضلتك بعد.')).toBeVisible()
      await mobileNav.getByRole('link', { name: 'طلباتي', exact: true }).click()
      await expect(page).toHaveURL(/\/orders$/)
      await expect(mobileNav.getByRole('link', { name: 'طلباتي', exact: true })).toHaveAttribute('aria-current', 'page')
    } else {
      const nav = page.locator('header').getByRole('navigation', { name: 'Main navigation' })
      await expect(nav).toBeVisible()
      await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeHidden()
      await expectNoHorizontalOverflow(page)

      await nav.getByRole('link', { name: 'المتجر', exact: true }).click()
      await expect(page).toHaveURL(/\/shop/)

      // Section links from another route return to the home page and scroll to that section.
      await nav.getByRole('button', { name: 'قصتنا', exact: true }).click()
      await expect(page).toHaveURL(/#\/$/)
      await expect(page.locator('#story')).toBeInViewport()
    }
  })
})
