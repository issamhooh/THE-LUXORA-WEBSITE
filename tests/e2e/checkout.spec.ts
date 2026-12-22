import { test, expect } from '@playwright/test'
import {
  addSetToCartAndOpenCheckout,
  expectNoHorizontalOverflow,
  fillCheckoutForm,
  ORDER,
  placeTestOrder,
  submitButton
} from './helpers'

const ERRORS = {
  fullName: 'يرجى إدخال الاسم الكامل (حرفان على الأقل)',
  phone: 'أدخلي رقم هاتف جزائري صحيح (10 أرقام يبدأ بـ 05 أو 06 أو 07)',
  wilaya: 'يرجى اختيار الولاية',
  commune: 'يرجى إدخال البلدية',
  address: 'يرجى إدخال عنوان واضح (10 أحرف على الأقل)',
  terms: 'يرجى الموافقة على الشروط للمتابعة'
} as const

test.describe('Checkout, confirmation & order tracking', () => {
  test('empty cart shows a friendly checkout empty state linking back to the shop', async ({ page }) => {
    await page.goto('/#/checkout')
    await expect(page.getByRole('heading', { name: 'سلتك فارغة' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'تسوّقي الآن' })).toHaveAttribute('href', '#/shop')
    await expect(page.getByTestId('checkout-form')).toHaveCount(0)
    await expectNoHorizontalOverflow(page)
    await page.getByRole('link', { name: 'تسوّقي الآن' }).click()
    await expect(page).toHaveURL(/\/shop$/)
  })

  test('checkout validates inputs, never shows delivery fees and creates a trackable order for a 69-wilaya selection', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await addSetToCartAndOpenCheckout(page)
    await expectNoHorizontalOverflow(page)

    // All 69 wilayas (+ placeholder) are selectable, including the newest ones.
    const wilayaSelect = page.locator('#wilayaCode')
    await expect(wilayaSelect.locator('option')).toHaveCount(70)
    await expect(wilayaSelect.locator('option[value="69"]')).toHaveText('69 - الأبيض سيدي الشيخ')
    await expect(wilayaSelect.locator('option[value="59"]')).toHaveText('59 - آفلو')

    // Before choosing a wilaya, delivery is "to be confirmed" and totals only the items.
    await expect(page.getByTestId('checkout-shipping')).toHaveText('يُحدد لاحقاً')
    await expect(page.getByTestId('checkout-total')).toHaveText('8,900 دج')
    await expect(page.getByTestId('checkout-subtotal')).toHaveText('8,900 دج')

    const submit = submitButton(page, test.info())

    // 1) Empty submit → all six validation messages.
    await submit.click()
    for (const message of Object.values(ERRORS)) {
      await expect(page.getByText(message, { exact: true }).filter({ visible: true })).toBeVisible()
    }
    await expect(page.locator('#fullName')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.locator('#fullName')).toBeFocused()

    // 2) Invalid phone + short address still block submission after the other fields are fixed.
    await page.locator('#fullName').fill(ORDER.fullName)
    await page.locator('#phone').fill('12345')
    await wilayaSelect.selectOption(ORDER.wilayaCode)
    await page.locator('#commune').fill(ORDER.commune)
    await page.locator('#address').fill('قصير')
    await page.locator('#note').fill(ORDER.note)
    await page.locator('label:has(input[name="terms"]):visible').click()

    await expect(page.getByText(ERRORS.fullName)).toHaveCount(0)
    await expect(page.getByText(ERRORS.wilaya)).toHaveCount(0)
    await expect(page.getByText(ERRORS.commune)).toHaveCount(0)

    // Selecting a wilaya reveals only the delivery estimate — no fee amount is ever added or shown.
    await expect(page.getByTestId('checkout-shipping')).toHaveText('يُحدد لاحقاً')
    await expect(page.getByTestId('checkout-total')).toHaveText('8,900 دج')
    await expect(page.getByText('24 – 48 ساعة').filter({ visible: true }).first()).toBeVisible()
    await expect(page.getByText('يُحدد لاحقاً').filter({ visible: true }).first()).toBeVisible()

    await submit.click()
    await expect(page.getByText(ERRORS.phone)).toBeVisible()
    await expect(page.getByText(ERRORS.address)).toBeVisible()
    await expect(page).toHaveURL(/\/checkout$/)

    // 3) Valid phone + address, then switch delivery to pickup desk and payment to CCP.
    await page.locator('#phone').fill(ORDER.phonePretty)
    await page.locator('#address').fill(ORDER.address)
    await expect(page.getByText(ERRORS.phone)).toHaveCount(0)
    await expect(page.getByText(ERRORS.address)).toHaveCount(0)

    await page.getByRole('radio', { name: /مكتب التوصيل/ }).click()
    await expect(page.getByRole('radio', { name: /مكتب التوصيل/ })).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByTestId('checkout-shipping')).toHaveText('يُحدد لاحقاً')
    await expect(page.getByTestId('checkout-total')).toHaveText('8,900 دج')

    await page.getByRole('radio', { name: /تحويل بريدي/ }).click()
    await expect(page.getByRole('radio', { name: /تحويل بريدي/ })).toHaveAttribute('aria-checked', 'true')

    // Remote wilaya (Tamanrasset 11) and the new wilaya 69 only change the delivery estimate.
    await wilayaSelect.selectOption('11')
    await expect(page.getByTestId('checkout-shipping')).toHaveText('يُحدد لاحقاً')
    await expect(page.getByTestId('checkout-total')).toHaveText('8,900 دج')
    await expect(page.getByText('3 – 5 أيام').filter({ visible: true }).first()).toBeVisible()

    await wilayaSelect.selectOption('69')
    await expect(wilayaSelect).toHaveValue('69')
    await expect(page.getByTestId('checkout-shipping')).toHaveText('يُحدد لاحقاً')
    await expect(page.getByTestId('checkout-total')).toHaveText('8,900 دج')
    await expect(page.getByText('69 - الأبيض سيدي الشيخ').filter({ visible: true }).first()).toBeVisible()
    const summaryText = await page.locator('aside').innerText()
    expect(summaryText).not.toContain('مجاني')
    expect(summaryText).not.toContain('400')
    expect(summaryText).not.toContain('250')

    // 4) Place order → WhatsApp confirmation popup + confirmation page.
    const popupPromise = context.waitForEvent('page', { timeout: 20_000 })
    await submit.click()
    await expect(page).toHaveURL(/\/order\/LX-\d{6}-\d{4}$/, { timeout: 20_000 })
    const popup = await popupPromise
    await popup.waitForURL(/213777230306/, { timeout: 20_000, waitUntil: 'commit' })
    expect(popup.url()).toMatch(/wa\.me|api\.whatsapp\.com/)
    await popup.close()

    const orderPage = page.getByTestId('order-page')
    await expect(orderPage).toBeVisible()
    const orderNumber = (await page.getByTestId('order-number').textContent())?.trim() ?? ''
    expect(orderNumber).toMatch(/^LX-\d{6}-\d{4}$/)
    await expect(page).toHaveTitle(new RegExp(orderNumber))
    await expect(page.getByTestId('order-total')).toHaveText('8,900 دج')
    await expect(page.getByTestId('order-shipping')).toHaveText('يُحدد لاحقاً')
    await expect(orderPage).toContainText(ORDER.fullName)
    await expect(orderPage).toContainText(ORDER.phone)
    await expect(orderPage).toContainText(ORDER.commune)
    await expect(orderPage).toContainText(ORDER.address)
    await expect(orderPage).toContainText(ORDER.note)
    await expect(orderPage).toContainText('الأبيض سيدي الشيخ')
    await expect(orderPage).toContainText('تحويل بريدي / بنكي')
    await expect(orderPage).toContainText('قيد التأكيد')
    for (const step of ['تم تسجيل الطلب', 'تأكيد هاتفي', 'التحضير والإرسال', 'الاستلام والدفع']) {
      await expect(orderPage).toContainText(step)
    }
    await expectNoHorizontalOverflow(page)

    // Order is persisted locally with zero delivery fees and the cart is emptied.
    await expect
      .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('luxora_store_v1_orders') || '[]').length))
      .toBe(1)
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('luxora_store_v1_orders') || '[]'))
    expect(stored[0].number).toBe(orderNumber)
    expect(stored[0].status).toBe('pending')
    expect(stored[0].paymentMethod).toBe('ccp')
    expect(stored[0].deliveryMethod).toBe('desk')
    expect(stored[0].subtotal).toBe(8900)
    expect(stored[0].shipping).toBe(0)
    expect(stored[0].total).toBe(8900)
    expect(stored[0].customer.phone).toBe(ORDER.phone)
    expect(stored[0].customer.wilayaCode).toBe(69)
    expect(stored[0].items).toHaveLength(1)
    expect(stored[0].items[0].productId).toBe('set-cercles-or')
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('luxora_store_v1_cart') || '[]'))).toEqual([])
    await expect(page.getByTestId('cart-open')).toHaveAttribute('data-cart-count', '0')

    // 5) Copy summary to clipboard + toast; reload keeps the order.
    await page.getByRole('button', { name: 'نسخ تفاصيل الطلب' }).click()
    await expect(page.getByRole('status')).toContainText('تم نسخ تفاصيل الطلب')
    const clipboard = await page.evaluate(() => navigator.clipboard.readText())
    expect(clipboard).toContain(orderNumber)
    expect(clipboard).toContain(ORDER.fullName)
    expect(clipboard).toContain('8,900 دج')
    expect(clipboard).toContain('التوصيل: يُحدد لاحقاً')
    expect(clipboard).not.toContain('مجاني')
    await page.reload()
    await expect(page.getByTestId('order-number')).toHaveText(orderNumber)

    // 6) Orders page: saved list + lookup by number (any case) + phone.
    await page.getByRole('link', { name: 'تتبع الطلب', exact: true }).first().click()
    await expect(page).toHaveURL(/\/orders$/)
    await expect(page.getByRole('link').filter({ hasText: orderNumber }).first()).toBeVisible()
    await expectNoHorizontalOverflow(page)

    await page.locator('#lookup-number').fill(orderNumber.toLowerCase())
    await page.locator('#lookup-phone').fill(ORDER.phone)
    await page.getByRole('button', { name: 'تتبع الطلب', exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`/order/${orderNumber}$`))
    await expect(page.getByTestId('order-number')).toHaveText(orderNumber)

    // Wrong phone → inline not-found message.
    await page.goto('/#/orders')
    await page.locator('#lookup-number').fill(orderNumber)
    await page.locator('#lookup-phone').fill('0660123456')
    await page.getByRole('button', { name: 'تتبع الطلب', exact: true }).click()
    await expect(page.getByText(/لم نجد طلباً مطابقاً على هذا الجهاز/)).toBeVisible()
    await expect(page).toHaveURL(/\/orders$/)
  })

  test('checkout summary edits quantities with stock caps, hides fees and formats totals in French', async ({ page }) => {
    await page.goto('/#/product/bracelet-noeud-dore')
    await page.getByRole('button', { name: 'plus', exact: true }).click()
    await page.getByRole('button', { name: '18 cm', exact: true }).click()
    await page.getByTestId('add-to-cart').click()

    // The cart drawer shows no delivery-fee amounts and no free-shipping progress.
    const drawer = page.getByTestId('cart-drawer')
    await expect(drawer).toBeVisible()
    await expect(drawer).toContainText('7,800 دج')
    await expect(drawer.getByRole('progressbar')).toHaveCount(0)
    expect(await drawer.innerText()).not.toContain('مجاني')

    await drawer.getByRole('link', { name: 'إتمام الطلب' }).click()
    await expect(page).toHaveURL(/\/checkout$/)
    await expect(page.getByTestId('checkout-form')).toBeVisible()

    // 2 × 3,900 = 7,800 DZD; delivery is "to be confirmed" regardless of wilaya.
    const items = page.getByTestId('checkout-items')
    const qty = page.getByTestId('summary-qty-bracelet-noeud-dore')
    await expect(qty).toHaveText('2')
    await expect(page.getByTestId('checkout-shipping')).toHaveText('يُحدد لاحقاً')
    await expect(page.getByTestId('checkout-total')).toHaveText('7,800 دج')

    await page.locator('#wilayaCode').selectOption('53')
    await expect(page.getByTestId('checkout-shipping')).toHaveText('يُحدد لاحقاً')
    await expect(page.getByTestId('checkout-total')).toHaveText('7,800 دج')
    await expect(page.getByText('3 – 5 أيام').filter({ visible: true }).first()).toBeVisible()
    const checkoutText = await page.locator('body').innerText()
    expect(checkoutText).not.toContain('مجاني')
    expect(checkoutText).not.toContain('Offerte')
    expect(checkoutText).not.toContain('4,200')

    // Editable summary: 7,800 → 11,700 → … → capped at the 9 available pieces (35,100).
    const increase = items.getByRole('button', { name: 'زيادة الكمية' })
    const decrease = items.getByRole('button', { name: 'إنقاص الكمية' })
    await increase.click()
    await expect(qty).toHaveText('3')
    await expect(page.getByTestId('checkout-total')).toHaveText('11,700 دج')
    for (let i = 0; i < 6; i += 1) {
      await increase.click()
    }
    await expect(qty).toHaveText('9')
    await expect(increase).toBeDisabled()
    await expect(items).toContainText('وصلت للكمية القصوى المتوفرة')
    await expect(page.getByTestId('checkout-total')).toHaveText('35,100 دج')
    await decrease.click()
    await expect(qty).toHaveText('8')
    await expect(increase).toBeEnabled()
    await expect(page.getByTestId('checkout-total')).toHaveText('31,200 دج')
    await expect(page.getByTestId('checkout-subtotal')).toHaveText('31,200 دج')

    // French checkout keeps the chosen wilaya and formats prices with "DA".
    await page.getByRole('button', { name: 'Passer en français' }).click()
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.locator('#wilayaCode')).toHaveValue('53')
    await expect(page.locator('#wilayaCode option[value="53"]')).toHaveText('53 - In Salah')
    await expect(page.getByTestId('checkout-total')).toHaveText('31,200 DA')
    await expect(page.getByTestId('checkout-subtotal')).toHaveText('31,200 DA')
    await expect(page.getByTestId('checkout-shipping')).toHaveText('À confirmer')
    await expect(page.getByText('3 – 5 jours').filter({ visible: true }).first()).toBeVisible()
    const frenchText = await page.locator('body').innerText()
    expect(frenchText).not.toContain('Offerte')
    expect(frenchText).not.toContain('Livraison gratuite')
    await expectNoHorizontalOverflow(page)
  })

  test('placed order persists after a full page reload and unknown order route is safe', async ({ page }, testInfo) => {
    const orderNumber = await placeTestOrder(page, testInfo)
    await expect(page.getByTestId('order-total')).toHaveText('8,900 دج')
    await expect(page.getByTestId('order-shipping')).toHaveText('يُحدد لاحقاً')
    await page.reload()
    await expect(page.getByTestId('order-number')).toHaveText(orderNumber)
    await expect(page.getByTestId('order-total')).toHaveText('8,900 دج')

    // Unknown order route shows the dedicated not-found block.
    await page.goto('/#/order/LX-000000-0000')
    await expect(page.getByRole('heading', { name: 'لم نجد هذا الطلب' })).toBeVisible()
    await page.getByRole('link', { name: 'العودة إلى طلباتي' }).click()
    await expect(page).toHaveURL(/\/orders$/)
    await expect(page.getByRole('link').filter({ hasText: orderNumber }).first()).toBeVisible()
  })
})
