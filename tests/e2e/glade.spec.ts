import { expect, test as base } from '@playwright/test'
import { createServer } from 'vite'
import type { GameDebug } from '../../src/debug'

declare global {
  interface Window { __GAME_DEBUG__: GameDebug }
}

const test = base.extend<{ devURL: string }>({
  devURL: async ({}, use) => {
    const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
    try {
      await server.listen()
      await use(server.resolvedUrls!.local[0])
    } finally {
      await server.close()
    }
  },
})

test('поляна, физические клавиши, пауза и повтор маршрута', async ({ page, devURL }) => {
  await page.goto(devURL)
  const play = page.getByRole('button', { name: 'Играть' })
  await play.click()
  await expect(page.locator('canvas')).toBeVisible()
  expect(await page.evaluate(() => '__GAME_DEBUG__' in window)).toBe(false)

  await page.goto(devURL + '?debug=manual')
  await play.click()
  const state = () => page.evaluate(() => window.__GAME_DEBUG__.getState())
  const step = () => page.evaluate(() => window.__GAME_DEBUG__.step(60))
  const restart = () => page.evaluate(() => window.__GAME_DEBUG__.restart(42, 'start'))
  for (const [code, key, arrow] of [
    ['KeyW', 'ц', 'ArrowUp'], ['KeyA', 'ф', 'ArrowLeft'],
    ['KeyS', 'ы', 'ArrowDown'], ['KeyD', 'в', 'ArrowRight'],
  ]) {
    await restart()
    await page.dispatchEvent('body', 'keydown', { code, key })
    await step()
    const letter = await state()
    expect(letter.hero).not.toEqual({ x: 640, y: 392 })
    await restart()
    await page.keyboard.down(arrow)
    await step()
    await page.keyboard.up(arrow)
    expect(await state()).toEqual(letter)
  }
  await restart()
  expect(await page.evaluate(() => window.__GAME_DEBUG__.step(60, { x: 1, y: 0 }))).toBe(60)
  const moved = await state()
  expect(moved.hero.x).toBe(820)
  await restart()
  await page.keyboard.down('ArrowRight')
  await step()
  expect(await state()).toEqual(moved)
  await page.keyboard.press('Escape')
  expect(await step()).toBe(0)
  await expect(page.locator('header time')).toHaveText('23:57:31')
  const resume = page.getByRole('button', { name: 'Продолжить' })
  await resume.click()
  await page.dispatchEvent('body', 'keydown', { code: 'Escape', repeat: true })
  expect((await state()).pauseReason).toBeNull()
  await page.keyboard.down('ArrowUp')
  await page.evaluate(() => {
    window.dispatchEvent(new Event('blur'))
    window.dispatchEvent(new Event('focus'))
  })
  expect((await state()).pauseReason).toBe('blur')
  expect(await step()).toBe(0)
  await resume.click()
  await step()
  expect((await state()).hero).toEqual(moved.hero)
  for (const [width, height] of [[1280, 720], [960, 540], [960, 720]]) {
    await page.setViewportSize({ width, height })
    const box = await page.locator('canvas').boundingBox()
    expect(box).toEqual({ x: 0, y: (height - width * 9 / 16) / 2, width, height: width * 9 / 16 })
    if (height === width * 9 / 16) {
      await page.screenshot({ path: `artifacts/T05-${width}.png` })
    }
  }
  expect((await state()).tick).toBe(120)
})
