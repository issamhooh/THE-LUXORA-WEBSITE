import fs from 'node:fs'
import path from 'node:path'
import { test, expect } from '@playwright/test'
import {
  addSetToCartAndOpenCheckout,
  fillCheckoutForm,
  scrollThrough,
  submitButton,
  waitForImages
} from './helpers'

/**
 * These tests double as the visual documentation pipeline: every run refreshes
 * the screenshots used in README.md under docs/screenshots/.
 */
test.describe('Documentation screenshots', () => {
  test('storefront pages render without clipping and are saved for the README', async ({ page }, testInfo) => {
    const project = testInfo.project.name
    const dir = path.resolve(process.cwd(), 'docs', 'screenshots')
    fs.mkdirSync(dir, { recursive: true })
    const save = async (name: string, fullPage = true) => {
      await page.screenshot({
        path: path.join(dir, `${name}-${project}.jpg`),
        type: 'jpeg',
        quality: 86,
        scale: 'css',
        fullPage
      })
    }

    // Home
    await page.goto('/#/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('فخامة تشبهك')
    await scrollThrough(page)
    await waitForImages(page)
    await save('home')

    // Search overlay with live results
    await page.getByTestId('search-open').click()
    const overlay = page.getByTestId('search-overlay')
    await expect(overlay).toBeVisible()
    await overlay.locator('input').fill('عقد')
    await expect(overlay.locator('a[href^="#/product/"]').first()).toBeVisible()
    await page.waitForTimeout(250)
    await save('search', false)
    await page.keyboard.press('Escape')
    await expect(overlay).toHaveCount(0)

    // Shop
    await page.goto('/#/shop')
    await expect(page.locator('[data-testid="product-card"]')).toHaveCount(19)
    await scrollThrough(page)
    await waitForImages(page)
    await save('shop')

    // Product detail + cart drawer
    await page.goto('/#/product/bracelet-noeud-dore')
    await expect(page.getByTestId('product-title')).toBeVisible()
    await scrollThrough(page)
    await waitForImages(page)
    await save('product')
    await page.getByRole('button', { name: '18 cm', exact: true }).click()
    await page.getByTestId('add-to-cart').click()
    const drawer = page.getByTestId('cart-drawer')
    await expect(drawer).toBeVisible()
    await expect(drawer).toContainText('أسورة العقدة الذهبية')
    await page.waitForTimeout(350)
    await save('cart', false)
  })

  test('checkout and order confirmation are saved for the README', async ({ page }, testInfo) => {
    const project = testInfo.project.name
    const dir = path.resolve(process.cwd(), 'docs', 'screenshots')
    fs.mkdirSync(dir, { recursive: true })

    const photo = (name: string) =>
      page.screenshot({
        path: path.join(dir, `${name}-${project}.jpg`),
        type: 'jpeg',
        quality: 86,
        scale: 'css',
        fullPage: true
      })

    await addSetToCartAndOpenCheckout(page)
    await scrollThrough(page)
    await waitForImages(page)
    await page.evaluate(() => window.scrollTo(0, 0))
    await photo('checkout')

    await fillCheckoutForm(page)
    await submitButton(page, testInfo).click()
    await expect(page).toHaveURL(/\/order\/LX-\d{6}-\d{4}$/)
    await expect(page.getByTestId('order-page')).toBeVisible()
    await scrollThrough(page)
    await waitForImages(page)
    await page.evaluate(() => window.scrollTo(0, 0))
    await photo('order')
  })
})
