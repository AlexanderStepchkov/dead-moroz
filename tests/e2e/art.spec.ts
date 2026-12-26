import { expect } from '@playwright/test'
import { test } from './dev'

test('T15 · примерка на поляне с панелью показателей', async ({ page, devURL }) => {
  let quiet = ''
  for (const scene of ['quiet', 'crowd']) {
    await page.goto(devURL + '?debug=art&scene=' + scene)
    await expect(page.getByLabel('Здоровье')).toBeVisible({ timeout: 2000 })
    await expect(page.getByLabel('Игровые часы')).toHaveText('23:58:55')
    await expect(page.getByText('Игрушки · 12 с')).toBeVisible()
    const frame = await page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
    if (scene === 'quiet') quiet = frame
    else expect(frame === quiet).toBe(false)
    for (const width of [1280, 960]) {
      const height = width * 9 / 16
      await page.setViewportSize({ width, height })
      expect(await page.locator('header').boundingBox()).toEqual({ x: 0, y: 0, width, height: width / 20 })
      expect(await page.locator('header').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
      await page.screenshot({ path: `artifacts/T15-${scene}-${width}.png` })
    }
    if (scene === 'crowd') {
      await page.addStyleTag({ content: 'section { filter: grayscale(1) }' })
      await page.screenshot({ path: 'artifacts/T15-gray.png' })
    }
  }
})

test('T15 · при доставке срок второй игрушки продолжается, ранг растёт', async ({ page, devURL }) => {
  for (const [scene, seconds, rank] of [['carry', '9', 'I'], ['pulse', '6', 'II']]) {
    await page.goto(devURL + '?debug=art&scene=' + scene)
    await expect(page.getByText('Игрушки · ' + seconds + ' с')).toBeVisible({ timeout: 2000 })
    await expect(page.locator('header')).toContainText('Шар ' + rank)
    await page.screenshot({ path: 'artifacts/T15-' + scene + '.png' })
  }
})
