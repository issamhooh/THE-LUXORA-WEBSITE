import { expect, type Locator, type Page, type TestInfo } from '@playwright/test'

export function isMobileProject(testInfo: TestInfo): boolean {
  return testInfo.project.name === 'mobile'
}

export function submitButton(page: Page, testInfo: TestInfo): Locator {
  return page.getByTestId(isMobileProject(testInfo) ? 'place-order-mobile' : 'place-order-desktop')
}

/** Every storefront page must stay inside the viewport width on both layouts. */
export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  )
  expect(overflow, 'page should not scroll horizontally').toBeLessThanOrEqual(1)
}

/** Scrolls through the page so lazy images and scroll-reveal blocks are mounted. */
export async function scrollThrough(page: Page): Promise<void> {
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  const viewport = page.viewportSize()?.height ?? 800
  for (let y = 0; y < height; y += Math.max(240, Math.floor(viewport * 0.7))) {
    await page.evaluate((top) => window.scrollTo(0, top), y)
    await page.waitForTimeout(60)
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(80)
}

export async function waitForImages(page: Page): Promise<void> {
  await page.waitForFunction(() =>
    Array.from(document.images).every((img) => img.complete && img.naturalWidth > 0)
  )
  await page.evaluate(() => document.fonts?.ready)
}

export const ORDER = {
  fullName: 'أمينة بن علي',
  phone: '0550123456',
  phonePretty: '0550 12 34 56',
  wilayaCode: '16',
  commune: 'باب الزوار',
  address: 'حي 5 جويلية، شارع الاستقلال، عمارة 12',
  note: 'يرجى تغليف الطلب كهدية'
} as const

/** Fills the checkout form using the section that is visible on the current layout. */
export async function fillCheckoutForm(
  page: Page,
  overrides: Partial<Record<keyof typeof ORDER, string>> = {}
): Promise<void> {
  const data = { ...ORDER, ...overrides }
  await page.locator('#fullName').fill(data.fullName)
  await page.locator('#phone').fill(data.phonePretty)
  await page.locator('#wilayaCode').selectOption(data.wilayaCode)
  await page.locator('#commune').fill(data.commune)
  await page.locator('#address').fill(data.address)
  await page.locator('#note').fill(data.note)
  await page.locator('label:has(input[name="terms"]):visible').click()
}

/** Adds the 8,900 DZD "Set Cercles d'Or" from its product page through the real cart drawer. */
export async function addSetToCartAndOpenCheckout(page: Page): Promise<void> {
  await page.goto('/#/product/set-cercles-or')
  await page.getByTestId('add-to-cart').click()
  const drawer = page.getByTestId('cart-drawer')
  await expect(drawer).toBeVisible()
  await drawer.getByRole('link', { name: 'إتمام الطلب' }).click()
  await expect(page).toHaveURL(/\/checkout$/)
  await expect(page.getByTestId('checkout-form')).toBeVisible()
}

export async function placeTestOrder(page: Page, testInfo: TestInfo): Promise<string> {
  await addSetToCartAndOpenCheckout(page)
  await fillCheckoutForm(page)
  await submitButton(page, testInfo).click()
  await expect(page).toHaveURL(/\/order\/LX-\d{6}-\d{4}$/)
  const number = (await page.getByTestId('order-number').textContent())?.trim() ?? ''
  expect(number).toMatch(/^LX-\d{6}-\d{4}$/)
  return number
}
