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

  test('checkout validates inputs, computes zone delivery fees and creates a trackable order', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await addSetToCartAndOpenCheckout(page)
    await expectNoHorizontalOverflow(page)

    // Before choosing a wilaya, shipping is shown as pending and only the subtotal counts.
    await expect(page.getByTestId('checkout-shipping')).toHaveText('يُحسب حسب الولاية')
    await expect(page.getByTestId('checkout-total')).toHaveText('8,900 دج')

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
    await page.locator('#wilayaCode').selectOption(ORDER.wilayaCode)
    await page.locator('#commune').fill(ORDER.commune)
    await page.locator('#address').fill('قصير')
    await page.locator('#note').fill(ORDER.note)
    await page.locator('label:has(input[name="terms"]):visible').click()

    await expect(page.getByText(ERRORS.fullName)).toHaveCount(0)
    await expect(page.getByText(ERRORS.wilaya)).toHaveCount(0)
    await expect(page.getByText(ERRORS.commune)).toHaveCount(0)

    // Alger (16, zone 0): home = 400 DZD → 9,300 DZD.
    await expect(page.getByTestId('checkout-shipping')).toHaveText('400 دج')
    await expect(page.getByTestId('checkout-total')).toHaveText('9,300 دج')

    await submit.click()
    await expect(page.getByText(ERRORS.phone)).toBeVisible()
    await expect(page.getByText(ERRORS.address)).toBeVisible()
    await expect(page).toHaveURL(/\/checkout$/)

    // 3) Valid phone + address, then switch delivery to pickup desk (250 DZD) and payment to CCP.
    await page.locator('#phone').fill(ORDER.phonePretty)
    await page.locator('#address').fill(ORDER.address)
    await expect(page.getByText(ERRORS.phone)).toHaveCount(0)
    await expect(page.getByText(ERRORS.address)).toHaveCount(0)

    await page.getByRole('radio', { name: /مكتب التوصيل/ }).click()
    await expect(page.getByRole('radio', { name: /مكتب التوصيل/ })).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByTestId('checkout-shipping')).toHaveText('250 دج')
    await expect(page.getByTestId('checkout-total')).toHaveText('9,150 دج')

    await page.getByRole('radio', { name: /تحويل بريدي/ }).click()
    await expect(page.getByRole('radio', { name: /تحويل بريدي/ })).toHaveAttribute('aria-checked', 'true')

    // Remote wilaya (Tamanrasset 11, zone 4): desk = 600 DZD → 9,500 DZD, estimate 3–5 days.
    await page.locator('#wilayaCode').selectOption('11')
    await expect(page.getByTestId('checkout-shipping')).toHaveText('600 دج')
    await expect(page.getByTestId('checkout-total')).toHaveText('9,500 دج')
    await expect(page.getByText('3 – 5 أيام').filter({ visible: true }).first()).toBeVisible()

    await page.locator('#wilayaCode').selectOption('16')
    await expect(page.getByTestId('checkout-shipping')).toHaveText('250 دج')
    await expect(page.getByTestId('checkout-total')).toHaveText('9,150 دج')

    // 4) Place order → confirmation page.
    await submit.click()
    await expect(page).toHaveURL(/\/order\/LX-\d{6}-\d{4}$/)
    const orderPage = page.getByTestId('order-page')
    await expect(orderPage).toBeVisible()
    const orderNumber = (await page.getByTestId('order-number').textContent())?.trim() ?? ''
    expect(orderNumber).toMatch(/^LX-\d{6}-\d{4}$/)
    await expect(page).toHaveTitle(new RegExp(orderNumber))
    await expect(page.getByTestId('order-total')).toHaveText('9,150 دج')
    await expect(orderPage).toContainText(ORDER.fullName)
    await expect(orderPage).toContainText(ORDER.phone)
    await expect(orderPage).toContainText(ORDER.commune)
    await expect(orderPage).toContainText(ORDER.address)
    await expect(orderPage).toContainText(ORDER.note)
    await expect(orderPage).toContainText('تحويل بريدي / بنكي')
    await expect(orderPage).toContainText('قيد التأكيد')
    for (const step of ['تم تسجيل الطلب', 'تأكيد هاتفي', 'التحضير والإرسال', 'الاستلام والدفع']) {
      await expect(orderPage).toContainText(step)
    }
    await expectNoHorizontalOverflow(page)

    // Order is persisted locally and the cart is emptied.
    await expect
      .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('luxora_store_v1_orders') || '[]').length))
      .toBe(1)
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('luxora_store_v1_orders') || '[]'))
    expect(stored[0].number).toBe(orderNumber)
    expect(stored[0].status).toBe('pending')
    expect(stored[0].paymentMethod).toBe('ccp')
    expect(stored[0].deliveryMethod).toBe('desk')
    expect(stored[0].subtotal).toBe(8900)
    expect(stored[0].shipping).toBe(250)
    expect(stored[0].total).toBe(9150)
    expect(stored[0].customer.phone).toBe(ORDER.phone)
    expect(stored[0].customer.wilayaCode).toBe(16)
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
    expect(clipboard).toContain('9,150 دج')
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

  test('free shipping applies from 12,000 DZD whatever the delivery method or wilaya', async ({ page }) => {
    await page.goto('/#/product/set-cercles-or')
    await page.getByRole('button', { name: 'plus', exact: true }).click()
    await page.getByTestId('add-to-cart').click()
    await page.getByTestId('cart-drawer').getByRole('link', { name: 'إتمام الطلب' }).click()
    await expect(page.getByTestId('checkout-form')).toBeVisible()

    // 2 × 8,900 = 17,800 DZD.
    await expect(page.getByTestId('checkout-total')).toHaveText('17,800 دج')
    await expect(page.getByTestId('checkout-shipping')).toHaveText('يُحسب حسب الولاية')

    // In Guezzam (53) is in the Grand Sud zone (usually 1,000 / 600 DZD) — free above threshold.
    await page.locator('#wilayaCode').selectOption('53')
    await expect(page.getByTestId('checkout-shipping')).toHaveText('مجاني')
    await expect(page.getByTestId('checkout-total')).toHaveText('17,800 دج')
    await expect(page.getByText('مبروك! التوصيل مجاني لطلبك').first()).toBeVisible()

    await page.getByRole('radio', { name: /مكتب التوصيل/ }).click()
    await expect(page.getByTestId('checkout-shipping')).toHaveText('مجاني')
    await expect(page.getByTestId('checkout-total')).toHaveText('17,800 دج')

    // French checkout formats prices with "DA".
    await page.getByRole('button', { name: 'Passer en français' }).click()
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.locator('#wilayaCode')).toHaveValue('53')
    await expect(page.getByTestId('checkout-total')).toHaveText('17,800 DA')
    await expect(page.getByTestId('checkout-shipping')).toHaveText('Offerte')
    await expectNoHorizontalOverflow(page)
  })

  test('order without WhatsApp still persists after a full page reload and empty cart flow is safe', async ({ page }, testInfo) => {
    const orderNumber = await placeTestOrder(page, testInfo)
    await page.reload()
    await expect(page.getByTestId('order-number')).toHaveText(orderNumber)
    await expect(page.getByTestId('order-total')).toHaveText('9,300 دج')

    // Unknown order route shows the dedicated not-found block.
    await page.goto('/#/order/LX-000000-0000')
    await expect(page.getByRole('heading', { name: 'لم نجد هذا الطلب' })).toBeVisible()
    await page.getByRole('link', { name: 'العودة إلى طلباتي' }).click()
    await expect(page).toHaveURL(/\/orders$/)
    await expect(page.getByRole('link').filter({ hasText: orderNumber }).first()).toBeVisible()
  })
})
