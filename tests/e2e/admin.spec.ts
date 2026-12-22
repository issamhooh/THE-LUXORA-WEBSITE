import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from '@playwright/test'
import {
  ORDER,
  expectNoHorizontalOverflow,
  placeTestOrder,
  scrollThrough,
  waitForImages
} from './helpers'

const PRODUCT_ROWS = '[data-testid^="admin-product-row-"]'
const GALLERY_ITEMS = '[data-testid^="gallery-item-"]'
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64'
)

async function waitForAdminReady(page: Page): Promise<void> {
  await expect(page.getByTestId('admin-page')).toBeVisible()
  await expect(page.getByTestId('admin-stat-products')).toContainText('19')
  await expect(page.getByTestId('admin-source-badge')).toContainText('catalog.json')
}

async function createQuickProduct(page: Page): Promise<void> {
  await page.getByTestId('admin-add-product').click()
  await expect(page.getByTestId('product-modal')).toBeVisible()
  await page.getByTestId('product-name-fr').fill('Set Test Modifiable')
  await page.getByTestId('product-name-ar').fill('طقم قابل للتعديل')
  await page.getByTestId('product-price').fill('5000')
  await page.getByTestId('product-stock').fill('6')
  await page.getByTestId('product-pick-primary').click()
  await page.getByTestId('picker-library-item-model-knot').click()
  await expect(page.getByTestId('product-primary-preview').locator('img')).toHaveAttribute('src', /model-knot/)
  await page.getByTestId('product-save').click()
  await expect(page.getByTestId('product-modal')).toHaveCount(0)
  await expect(page.getByTestId('admin-product-row-set-test-modifiable')).toBeVisible()
}

test.describe('Admin back office', () => {
  test('admin shell renders isolated chrome, published catalog stats, filters, tabs and language toggle', async ({ page }) => {
    await page.goto('/#/admin')
    await waitForAdminReady(page)
    const admin = page.getByTestId('admin-page')
    await expect(page).toHaveTitle(/إدارة متجر LUXORA/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('إدارة متجر')

    // Storefront chrome is not mounted on the admin route.
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toHaveCount(0)
    await expect(page.locator('footer')).toHaveCount(0)
    await expect(page.getByTestId('footer-admin-link')).toHaveCount(0)

    // Stats reflect the published default catalog (19 products, 1 low stock, no orders).
    await expect(page.getByTestId('admin-stat-orders')).toContainText('0')
    await expect(page.getByTestId('admin-stat-low-stock')).toContainText('1')
    await expect(page.getByTestId('admin-stat-out-of-stock')).toContainText('0')
    const rows = page.locator(PRODUCT_ROWS)
    await expect(rows).toHaveCount(19)
    await expect(page.getByTestId('admin-product-count')).toHaveText('19')
    await expectNoHorizontalOverflow(page)

    // Search & category filters narrow the list; empty state + clear filters reset it.
    await page.getByTestId('admin-product-search').fill('عقد')
    const matched = await rows.count()
    expect(matched).toBeGreaterThan(0)
    expect(matched).toBeLessThan(19)
    await page.getByTestId('admin-product-search').fill('')
    await page.getByTestId('admin-product-category-filter').selectOption('rings')
    await expect(rows).toHaveCount(3)
    await page.getByTestId('admin-product-category-filter').selectOption('sets')
    await expect(rows).toHaveCount(7)
    await page.getByTestId('admin-product-search').fill('does-not-exist-xyz')
    await expect(page.getByTestId('admin-products-empty')).toBeVisible()
    await page.getByTestId('admin-products-clear-filters').click()
    await expect(rows).toHaveCount(19)

    // Every tab renders without horizontal overflow.
    const panelByTab = {
      products: 'admin-products-panel',
      orders: 'admin-orders-panel',
      content: 'admin-content-panel',
      data: 'admin-data-panel'
    } as const
    for (const tab of ['orders', 'content', 'data', 'products'] as const) {
      await page.getByTestId(`admin-tab-${tab}`).click()
      await expect(page.getByTestId(`admin-tab-${tab}`)).toHaveAttribute('aria-selected', 'true')
      await expect(page.getByTestId(panelByTab[tab])).toBeVisible()
      await expectNoHorizontalOverflow(page)
    }
    await expect(rows).toHaveCount(19)

    // Language toggle flips the whole admin shell (RTL ↔ LTR) and persists.
    await page.getByTestId('admin-lang-toggle').click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(admin).toHaveAttribute('dir', 'ltr')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Gestion de la boutique')
    await expect(page.getByTestId('admin-source-badge')).toContainText('catalog.json publié')
    await expectNoHorizontalOverflow(page)
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Gestion de la boutique')
    await page.getByTestId('admin-lang-toggle').click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(admin).toHaveAttribute('dir', 'rtl')

    // Back to storefront + footer admin entry point.
    await page.getByTestId('admin-back-store').click()
    await expect(page).toHaveURL(/#\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('فخامة تشبهك')
    await expect(page.getByTestId('footer-admin-link')).toHaveAttribute('href', '#/admin')
    await expectNoHorizontalOverflow(page)
  })

  test('admin creates a product with validation, auto ID, image library/URL/upload, gallery controls and storefront reflection', async ({ page }) => {
    await page.goto('/#/admin')
    await waitForAdminReady(page)
    await page.getByTestId('admin-add-product').click()
    const modal = page.getByTestId('product-modal')
    await expect(modal).toBeVisible()
    await expect(modal).toContainText('إضافة منتج جديد')

    // Empty submit highlights required fields and keeps the modal open.
    await page.getByTestId('product-stock').fill('')
    await page.getByTestId('product-save').click()
    for (const field of ['product-name-ar', 'product-name-fr', 'product-id', 'product-price', 'product-stock']) {
      await expect(page.getByTestId(field)).toHaveAttribute('aria-invalid', 'true')
    }
    await expect(modal).toContainText('يرجى إدخال اسم المنتج بالعربية')
    await expect(modal).toContainText('يرجى إدخال اسم المنتج بالفرنسية')
    await expect(modal).toContainText('أدخلي سعراً صحيحاً أكبر من صفر')
    await expect(modal).toContainText('يرجى اختيار صورة أساسية')
    await expect(modal).toBeVisible()
    await expectNoHorizontalOverflow(page)

    // Fill identity: the ID is suggested automatically from the French name.
    await page.getByTestId('product-name-fr').fill('Set Test Élégance')
    await expect(page.getByTestId('product-id')).toHaveValue('set-test-elegance')
    await page.getByTestId('product-name-ar').fill('طقم اختبار الأناقة')
    await page.getByTestId('product-price').fill('12300')
    await page.getByTestId('product-compare-at').fill('13500')
    await page.getByTestId('product-stock').fill('2')
    await page.getByTestId('product-badge').selectOption('luxe')
    await page.getByTestId('product-featured').check()
    await page.getByTestId('product-sizes').fill('52, 54, 56, 58')
    await page.getByTestId('product-short-ar').fill('طقم اختبار بلمسة ذهبية')
    await page.getByTestId('product-short-fr').fill('Parure de test dorée')
    await page.getByTestId('product-desc-ar').fill('وصف تجريبي لطقم اختبار الأناقة.')
    await page.getByTestId('product-desc-fr').fill('Description de test pour la parure.')
    await page.getByTestId('product-details-ar').fill('طلاء ذهبي 18 قيراط\nمقاوم للماء')
    await page.getByTestId('product-details-fr').fill('Finition dorée 18 carats\nRésiste à l’eau')

    // Primary image: choose the supplied stand photo from the library.
    await page.getByTestId('product-pick-primary').click()
    const picker = page.getByTestId('image-picker')
    await expect(picker).toBeVisible()
    for (const tab of ['library', 'url', 'upload']) {
      await expect(page.getByTestId(`picker-tab-${tab}`)).toBeVisible()
    }
    await expect(picker.locator('[data-testid^="picker-library-item-"]')).toHaveCount(24)
    await page.getByTestId('picker-library-item-model-s-prestige').click()
    await expect(picker).toHaveCount(0)
    await expect(page.getByTestId('product-primary-preview').locator('img')).toHaveAttribute('src', /model-s-prestige/)

    // Gallery: URL validation, then add a URL image and a library image.
    await page.getByTestId('product-add-gallery').click()
    await expect(picker).toBeVisible()
    await page.getByTestId('picker-tab-url').click()
    await page.getByTestId('picker-url-input').fill('not-a-url')
    await page.getByTestId('picker-url-add').click()
    await expect(page.getByTestId('picker-url-error')).toContainText('أدخلي رابط صورة صحيحاً')
    await page.getByTestId('picker-url-input').fill('https://example.com/luxora-test.jpg')
    await page.getByTestId('picker-url-add').click()
    await expect(picker).toHaveCount(0)
    await expect(page.locator(GALLERY_ITEMS)).toHaveCount(1)
    await expect(page.getByTestId('gallery-item-0').locator('img')).toHaveAttribute('src', 'https://example.com/luxora-test.jpg')

    await page.getByTestId('product-add-gallery').click()
    await page.getByTestId('picker-library-item-model-oval').click()
    await expect(page.locator(GALLERY_ITEMS)).toHaveCount(2)

    // Set a gallery image as primary (swaps with the previous primary), then restore.
    await page.getByTestId('gallery-primary-1').click()
    await expect(page.getByTestId('product-primary-preview').locator('img')).toHaveAttribute('src', /model-oval/)
    await expect(page.getByTestId('gallery-item-1').locator('img')).toHaveAttribute('src', /model-s-prestige/)
    await page.getByTestId('gallery-primary-1').click()
    await expect(page.getByTestId('product-primary-preview').locator('img')).toHaveAttribute('src', /model-s-prestige/)
    await expect(page.getByTestId('gallery-item-1').locator('img')).toHaveAttribute('src', /model-oval/)

    // Remove the URL image, then upload a small local image and remove it after verifying it came in as data URL.
    await page.getByTestId('gallery-remove-0').click()
    await expect(page.locator(GALLERY_ITEMS)).toHaveCount(1)
    await expect(page.getByTestId('gallery-item-0').locator('img')).toHaveAttribute('src', /model-oval/)
    await page.getByTestId('product-add-gallery').click()
    await page.getByTestId('picker-tab-upload').click()
    await page.getByTestId('picker-upload-input').setInputFiles({
      name: 'tiny.png',
      mimeType: 'image/png',
      buffer: TINY_PNG
    })
    await expect(picker).toHaveCount(0)
    await expect(page.locator(GALLERY_ITEMS)).toHaveCount(2)
    await expect(page.getByTestId('gallery-item-1').locator('img')).toHaveAttribute('src', /^data:image\//)
    await page.getByTestId('gallery-remove-1').click()
    await expect(page.locator(GALLERY_ITEMS)).toHaveCount(1)

    // Save → product appears with updated stats, badges and local catalog source.
    await page.getByTestId('product-save').click()
    await expect(modal).toHaveCount(0)
    await expect(page.getByRole('status')).toContainText('تمت إضافة المنتج إلى المتجر')
    await expect(page.getByTestId('admin-stat-products')).toContainText('20')
    await expect(page.getByTestId('admin-stat-low-stock')).toContainText('2')
    await expect(page.getByTestId('admin-product-count')).toHaveText('20')
    await expect(page.getByTestId('admin-source-badge')).toContainText('تعديلات هذا المتصفح')
    const row = page.getByTestId('admin-product-row-set-test-elegance')
    await expect(row).toBeVisible()
    await expect(row).toContainText('طقم اختبار الأناقة')
    await expect(row).toContainText('12,300 دج')
    await expect(row).toContainText('13,500 دج')
    await expect(row).toContainText('إصدار فاخر')
    await expect(row).toContainText('مميز')
    await expect(row).toContainText('(2)')
    await expect(row).toContainText('52 · 54 · 56 · 58')
    await expectNoHorizontalOverflow(page)

    // Persisted across reload.
    await page.reload()
    await expect(page.getByTestId('admin-product-row-set-test-elegance')).toContainText('12,300 دج')
    await expect(page.getByTestId('admin-stat-products')).toContainText('20')

    // Storefront product page reflects the new item, its gallery and its sizes & price.
    await page.goto('/#/product/set-test-elegance')
    await expect(page.getByTestId('product-title')).toHaveText('طقم اختبار الأناقة')
    await expect(page.locator('body')).toContainText('12,300 دج')
    await scrollThrough(page)
    await waitForImages(page)
    const thumbs = page.locator('button[aria-label^="طقم اختبار الأناقة "]')
    await expect(thumbs).toHaveCount(2)
    await page.getByTestId('add-to-cart').click()
    await expect(page.getByTestId('size-error')).toBeVisible()
    await page.getByRole('button', { name: '56', exact: true }).click()
    await page.getByTestId('add-to-cart').click()
    const drawer = page.getByTestId('cart-drawer')
    await expect(drawer).toBeVisible()
    await expect(drawer).toContainText('طقم اختبار الأناقة')
    await expect(drawer).toContainText('المقاس: 56')
    await expect(drawer).toContainText('12,300 دج')
    await expect(drawer).not.toContainText('مجاني')
    await expectNoHorizontalOverflow(page)

    // It also shows up in the shop grid (8 sets now).
    await page.goto('/#/shop?category=sets')
    await expect(page.locator('[data-testid="product-card"]')).toHaveCount(8)
    await expect(page.locator('[data-testid="product-card"]').filter({ hasText: 'طقم اختبار الأناقة' })).toHaveCount(1)
  })

  test('admin edits pricing and stock with validation, duplicates and deletes products', async ({ page }) => {
    await page.goto('/#/admin')
    await waitForAdminReady(page)
    await createQuickProduct(page)
    await expect(page.getByTestId('admin-stat-products')).toContainText('20')
    await expect(page.getByTestId('admin-product-count')).toHaveText('20')

    // Edit: ID is locked; compare-at must be greater than the price.
    await page.getByTestId('admin-edit-set-test-modifiable').click()
    const modal = page.getByTestId('product-modal')
    await expect(modal).toBeVisible()
    await expect(modal).toContainText('تعديل المنتج')
    await expect(page.getByTestId('product-id')).toBeDisabled()
    await expect(page.getByTestId('product-name-ar')).toHaveValue('طقم قابل للتعديل')
    await page.getByTestId('product-price').fill('5900')
    await page.getByTestId('product-compare-at').fill('5500')
    await page.getByTestId('product-save').click()
    await expect(modal).toContainText('سعر ما قبل التخفيض يجب أن يكون أكبر من السعر الحالي')
    await expect(page.getByTestId('product-compare-at')).toHaveAttribute('aria-invalid', 'true')
    await expect(modal).toBeVisible()
    await page.getByTestId('product-compare-at').fill('6800')
    await page.getByTestId('product-stock').fill('4')
    await page.getByTestId('product-save').click()
    await expect(modal).toHaveCount(0)
    await expect(page.getByRole('status')).toContainText('تم حفظ تعديلات المنتج')

    const row = page.getByTestId('admin-product-row-set-test-modifiable')
    await expect(row).toContainText('5,900 دج')
    await expect(row).toContainText('6,800 دج')
    await expect(row).toContainText('(4)')
    await expect(page.getByTestId('admin-stat-low-stock')).toContainText('1')

    // Storefront shows the updated price.
    await page.goto('/#/product/set-test-modifiable')
    await expect(page.getByTestId('product-title')).toHaveText('طقم قابل للتعديل')
    await expect(page.locator('body')).toContainText('5,900 دج')
    await expect(page.locator('body')).toContainText('6,800 دج')

    // Duplicate creates a copy with a derived ID.
    await page.goto('/#/admin')
    await page.getByTestId('admin-product-row-set-test-modifiable').waitFor()
    await page.getByTestId('admin-duplicate-set-test-modifiable').click()
    await expect(page.getByRole('status')).toContainText('تم إنشاء نسخة من المنتج')
    const copyRow = page.getByTestId('admin-product-row-set-test-modifiable-copie')
    await expect(copyRow).toBeVisible()
    await expect(copyRow).toContainText('5,900 دج')
    await expect(page.getByTestId('admin-stat-products')).toContainText('21')
    await expect(page.getByTestId('admin-product-count')).toHaveText('21')

    // Delete copy: cancel keeps it, confirm removes it.
    await page.getByTestId('admin-delete-set-test-modifiable-copie').click()
    const confirm = page.getByTestId('confirm-dialog')
    await expect(confirm).toBeVisible()
    await expect(confirm).toContainText('حذف')
    await page.getByTestId('confirm-cancel').click()
    await expect(confirm).toHaveCount(0)
    await expect(copyRow).toBeVisible()

    await page.getByTestId('admin-delete-set-test-modifiable-copie').click()
    await page.getByTestId('confirm-ok').click()
    await expect(confirm).toHaveCount(0)
    await expect(page.getByRole('status')).toContainText('تم حذف المنتج')
    await expect(copyRow).toHaveCount(0)
    await expect(page.getByTestId('admin-stat-products')).toContainText('20')

    // Delete original → back to the 19 published products.
    await page.getByTestId('admin-delete-set-test-modifiable').click()
    await page.getByTestId('confirm-ok').click()
    await expect(row).toHaveCount(0)
    await expect(page.getByTestId('admin-stat-products')).toContainText('19')
    await expect(page.getByTestId('admin-product-count')).toHaveText('19')
    await expect(page.getByTestId('admin-product-row-set-cercles-or')).toBeVisible()

    // Deleted product no longer resolves on the storefront.
    await page.goto('/#/product/set-test-modifiable')
    await expect(page.getByRole('heading', { name: 'الصفحة غير موجودة' })).toBeVisible()
  })

  test('admin manages orders: details, status, filters, WhatsApp link, opening and deletion', async ({ page }, testInfo) => {
    const orderNumber = await placeTestOrder(page, testInfo)
    await page.goto('/#/admin')
    await expect(page.getByTestId('admin-stat-orders')).toContainText('1')
    await page.getByTestId('admin-tab-orders').click()
    await expect(page.getByTestId('admin-orders-panel')).toBeVisible()

    const row = page.getByTestId(`admin-order-row-${orderNumber}`)
    await expect(row).toBeVisible()
    await expect(row).toContainText(orderNumber)
    await expect(row).toContainText(ORDER.fullName)
    await expect(row).toContainText(ORDER.phone)
    await expect(row).toContainText('16 - الجزائر')
    await expect(row).toContainText(ORDER.commune)
    await expect(row).toContainText('8,900 دج')
    await expectNoHorizontalOverflow(page)

    // Status update persists locally.
    const statusSelect = page.getByTestId(`order-status-${orderNumber}`)
    await expect(statusSelect).toHaveValue('pending')
    await statusSelect.selectOption('confirmed')
    await expect(page.getByRole('status')).toContainText('تم تحديث حالة الطلب')
    await expect(statusSelect).toHaveValue('confirmed')
    await expect
      .poll(() =>
        page.evaluate(
          () => JSON.parse(localStorage.getItem('luxora_store_v1_orders') || '[]')[0]?.status
        )
      )
      .toBe('confirmed')

    // Filter by status: no match → clear filter; matching status → visible.
    await page.getByTestId('admin-order-filter').selectOption('delivered')
    await expect(page.getByTestId('admin-orders-no-match')).toBeVisible()
    await expect(row).toHaveCount(0)
    await page.getByTestId('admin-orders-clear-filter').click()
    await expect(row).toBeVisible()
    await page.getByTestId('admin-order-filter').selectOption('confirmed')
    await expect(row).toBeVisible()
    await page.getByTestId('admin-order-filter').selectOption('all')

    // Expand details: full customer info, items and items-only total (no fee).
    await page.getByTestId(`order-details-${orderNumber}`).click()
    const details = page.getByTestId(`admin-order-details-panel-${orderNumber}`)
    await expect(details).toBeVisible()
    await expect(details).toContainText(ORDER.address)
    await expect(details).toContainText(ORDER.note)
    await expect(details).toContainText('الدفع عند الاستلام')
    await expect(details).toContainText('توصيل إلى المنزل')
    await expect(details).toContainText('8,900 دج')
    await expect(details).toContainText('طقم دوائر النور')
    expect(await details.innerText()).not.toContain('مجاني')
    await page.getByTestId(`order-details-${orderNumber}`).click()
    await expect(details).toHaveCount(0)

    // WhatsApp link points to the configured store number with items-only totals.
    const waHref = await page.getByTestId(`order-wa-${orderNumber}`).getAttribute('href')
    expect(waHref).toContain('https://wa.me/213777230306?text=')
    const waText = decodeURIComponent(waHref!.split('text=')[1])
    expect(waText).toContain(orderNumber)
    expect(waText).toContain(ORDER.fullName)
    expect(waText).toContain('8,900 دج')
    expect(waText).toContain('التوصيل: يُحدد لاحقاً')
    expect(waText).not.toContain('مجاني')

    // Open the order page from the admin list.
    await expect(page.getByTestId(`order-open-${orderNumber}`)).toHaveAttribute(
      'href',
      `#/order/${orderNumber}`
    )
    await page.getByTestId(`order-open-${orderNumber}`).click()
    await expect(page).toHaveURL(new RegExp(`#/order/${orderNumber}$`))
    await expect(page.getByTestId('order-number')).toHaveText(orderNumber)
    await expect(page.getByTestId('order-total')).toHaveText('8,900 دج')

    // Delete order: cancel keeps it, confirm deletes it.
    await page.goto('/#/admin')
    await page.getByTestId('admin-tab-orders').click()
    await page.getByTestId(`order-delete-${orderNumber}`).click()
    const confirm = page.getByTestId('confirm-dialog')
    await expect(confirm).toBeVisible()
    await expect(confirm).toContainText(orderNumber)
    await page.getByTestId('confirm-cancel').click()
    await expect(row).toBeVisible()
    await page.getByTestId(`order-delete-${orderNumber}`).click()
    await page.getByTestId('confirm-ok').click()
    await expect(confirm).toHaveCount(0)
    await expect(page.getByTestId('admin-orders-empty')).toBeVisible()
    await expect(page.getByTestId('admin-stat-orders')).toContainText('0')
    await expect
      .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('luxora_store_v1_orders') || '[]').length))
      .toBe(0)
  })

  test('admin overrides announcement and offer copy in Arabic and French, and resets them', async ({ page }) => {
    await page.goto('/#/admin')
    await waitForAdminReady(page)
    await page.getByTestId('admin-tab-content').click()
    await expect(page.getByTestId('admin-content-panel')).toBeVisible()
    await expect(page.getByTestId('content-reset')).toBeDisabled()

    await page.getByTestId('content-announce-ar').fill('إعلان تجريبي للمتجر\nتوصيل إلى 69 ولاية')
    await page.getByTestId('content-announce-fr').fill('Annonce de test de la boutique\nLivraison dans 69 wilayas')
    await page.getByTestId('content-offer-ar-title').fill('عرض تجريبي')
    await page.getByTestId('content-offer-ar-text').fill('نص تجريبي للعرض')
    await page.getByTestId('content-offer-fr-title').fill('Offre de test')
    await page.getByTestId('content-offer-fr-text').fill('Texte de test de l’offre')
    await page.getByTestId('content-save').click()
    await expect(page.getByRole('status')).toContainText('تم حفظ نصوص الواجهة')
    await expect(page.getByTestId('content-reset')).toBeEnabled()
    await expect(page.getByTestId('admin-source-badge')).toContainText('تعديلات هذا المتصفح')

    // Values persist across reload.
    await page.reload()
    await page.getByTestId('admin-tab-content').click()
    await expect(page.getByTestId('content-announce-ar')).toHaveValue('إعلان تجريبي للمتجر\nتوصيل إلى 69 ولاية')
    await expect(page.getByTestId('content-offer-fr-title')).toHaveValue('Offre de test')

    // Storefront (Arabic) shows the overridden ticker and offer banner.
    await page.goto('/#/')
    await expect(page.locator('body')).toContainText('إعلان تجريبي للمتجر')
    await expect(page.locator('body')).toContainText('عرض تجريبي')
    await expect(page.locator('body')).toContainText('نص تجريبي للعرض')
    await expectNoHorizontalOverflow(page)

    // French storefront shows the French overrides instead.
    await page.getByRole('button', { name: 'Passer en français' }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
    await expect(page.locator('body')).toContainText('Annonce de test de la boutique')
    await expect(page.locator('body')).toContainText('Offre de test')
    await expect(page.locator('body')).toContainText('Texte de test de l’offre')
    await expect(page.locator('body')).not.toContainText('إعلان تجريبي للمتجر')
    await expect(page.locator('body')).not.toContainText('عرض تجريبي')
    await page.getByRole('button', { name: 'التبديل إلى العربية' }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar')

    // Reset restores default copy (ticker/offer fields empty with defaults as placeholders).
    await page.goto('/#/admin')
    await page.getByTestId('admin-tab-content').click()
    await page.getByTestId('content-reset').click()
    const confirm = page.getByTestId('confirm-dialog')
    await expect(confirm).toBeVisible()
    await expect(confirm).toContainText('استعادة كل نصوص الشريط والعرض')
    await page.getByTestId('confirm-ok').click()
    await expect(page.getByRole('status')).toContainText('تمت استعادة النصوص الأصلية')
    await expect(page.getByTestId('content-announce-ar')).toHaveValue('')
    await expect(page.getByTestId('content-offer-fr-title')).toHaveValue('')
    await expect(page.getByTestId('content-reset')).toBeDisabled()
    await page.goto('/#/')
    await expect(page.locator('body')).not.toContainText('إعلان تجريبي للمتجر')
    await expect(page.locator('body')).not.toContainText('عرض تجريبي')
    await expect(page.locator('body')).toContainText('69 ولاية')
  })

  test('admin exports, imports (paste + file), rejects invalid catalog data and resets to the published version', async ({ page, context }, testInfo) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/#/admin')
    await waitForAdminReady(page)

    // Make a local change: edit a price.
    await page.getByTestId('admin-edit-set-cercles-or').click()
    const modal = page.getByTestId('product-modal')
    await expect(modal).toBeVisible()
    await page.getByTestId('product-price').fill('9100')
    await page.getByTestId('product-save').click()
    await expect(modal).toHaveCount(0)
    await expect(page.getByTestId('admin-product-row-set-cercles-or')).toContainText('9,100 دج')
    await expect(page.getByTestId('admin-source-badge')).toContainText('تعديلات هذا المتصفح')

    // Data tab reflects local source.
    await page.getByTestId('admin-tab-data').click()
    await expect(page.getByTestId('admin-data-panel')).toBeVisible()
    await expect(page.getByTestId('data-source')).toContainText('تعديلات هذا المتصفح')
    await expect(page.getByTestId('data-reset')).toBeEnabled()
    await expect(page.getByTestId('data-publish-steps').locator('li')).toHaveCount(3)
    await expect(page.getByTestId('data-publish-steps')).toContainText('public/catalog.json')
    await expectNoHorizontalOverflow(page)

    // Copy JSON to clipboard and verify the exported structure.
    await page.getByTestId('data-copy').click()
    await expect(page.getByRole('status')).toContainText('تم نسخ الكتالوج إلى الحافظة')
    const exportedJson = await page.evaluate(() => navigator.clipboard.readText())
    const exported = JSON.parse(exportedJson)
    expect(exported.version).toBe(1)
    expect(exported.products).toHaveLength(19)
    const exportedTarget = exported.products.find((product: { id: string }) => product.id === 'set-cercles-or')
    expect(exportedTarget.price).toBe(9100)

    // Download catalog.json and verify the file content matches.
    const downloadPromise = page.waitForEvent('download')
    await page.getByTestId('data-download').click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toBe('catalog.json')
    const downloadedPath = await download.path()
    expect(downloadedPath).toBeTruthy()
    const downloaded = JSON.parse(fs.readFileSync(downloadedPath!, 'utf8'))
    expect(downloaded.products).toHaveLength(19)
    expect(downloaded.products.find((product: { id: string }) => product.id === 'set-cercles-or').price).toBe(9100)
    await expect(page.getByRole('status')).toContainText('تم تنزيل ملف catalog.json')

    // Invalid pasted payloads show an inline error and change nothing.
    await page.getByTestId('data-import-text').fill('{not valid json')
    await page.getByTestId('data-import-action').click()
    await expect(page.getByTestId('import-error')).toContainText('الملف غير صالح')
    await page.getByTestId('data-import-text').fill('{"products": []}')
    await page.getByTestId('data-import-action').click()
    await expect(page.getByTestId('import-error')).toContainText('الملف غير صالح')
    await expect(page.getByTestId('admin-stat-products')).toContainText('19')

    // Valid paste import: set price to 7,777 and confirm it persists after reload.
    const pastePayload = JSON.parse(exportedJson)
    pastePayload.updatedAt = new Date().toISOString()
    pastePayload.products.find((product: { id: string }) => product.id === 'set-cercles-or').price = 7777
    await page.getByTestId('data-import-text').fill(JSON.stringify(pastePayload))
    await expect(page.getByTestId('import-error')).toHaveCount(0)
    await page.getByTestId('data-import-action').click()
    await expect(page.getByRole('status')).toContainText('تم استيراد الكتالوج وتفعيله على هذا المتصفح')
    await expect(page.getByTestId('data-import-text')).toHaveValue('')
    await page.reload()
    await page.getByTestId('admin-tab-products').click()
    await expect(page.getByTestId('admin-product-row-set-cercles-or')).toContainText('7,777 دج')
    await expect(page.getByTestId('admin-source-badge')).toContainText('تعديلات هذا المتصفح')

    // File import: write a catalog file with price 8,888 and import it.
    const filePayload = JSON.parse(exportedJson)
    filePayload.updatedAt = new Date().toISOString()
    filePayload.products.find((product: { id: string }) => product.id === 'set-cercles-or').price = 8888
    fs.mkdirSync(testInfo.outputDir, { recursive: true })
    const validFile = path.join(testInfo.outputDir, 'catalog-import.json')
    fs.writeFileSync(validFile, JSON.stringify(filePayload, null, 2), 'utf8')
    await page.getByTestId('admin-tab-data').click()
    await page.getByTestId('data-import-file').setInputFiles(validFile)
    await expect(page.getByTestId('data-import-file-name')).toHaveText('catalog-import.json')
    await expect(page.getByRole('status')).toContainText('تم استيراد الكتالوج وتفعيله على هذا المتصفح')
    await page.getByTestId('admin-tab-products').click()
    await expect(page.getByTestId('admin-product-row-set-cercles-or')).toContainText('8,888 دج')

    // Invalid file is rejected with the same inline error.
    const invalidFile = path.join(testInfo.outputDir, 'catalog-invalid.json')
    fs.writeFileSync(invalidFile, 'this is not json', 'utf8')
    await page.getByTestId('admin-tab-data').click()
    await page.getByTestId('data-import-file').setInputFiles(invalidFile)
    await expect(page.getByTestId('import-error')).toContainText('الملف غير صالح')
    await expect(page.getByTestId('data-import-file-name')).toHaveText('catalog-invalid.json')

    // Reset local overrides → returns to the published 19-product catalog.
    await page.getByTestId('data-reset').click()
    const confirm = page.getByTestId('confirm-dialog')
    await expect(confirm).toBeVisible()
    await expect(confirm).toContainText('استعادة النسخة المنشورة')
    await page.getByTestId('confirm-ok').click()
    await expect(page.getByRole('status')).toContainText('تمت استعادة النسخة المنشورة')
    await expect(page.getByTestId('data-source')).toContainText('ملف catalog.json المنشور')
    await expect(page.getByTestId('data-reset')).toBeDisabled()
    await expect(page.getByTestId('admin-source-badge')).toContainText('catalog.json المنشور')
    await page.getByTestId('admin-tab-products').click()
    const restoredRow = page.getByTestId('admin-product-row-set-cercles-or')
    await expect(restoredRow).toContainText('8,900 دج')
    await expect(restoredRow).not.toContainText('8,888 دج')
    await expect(page.locator(PRODUCT_ROWS)).toHaveCount(19)
    await expect(page.getByTestId('admin-stat-products')).toContainText('19')
    await expectNoHorizontalOverflow(page)
  })
})
