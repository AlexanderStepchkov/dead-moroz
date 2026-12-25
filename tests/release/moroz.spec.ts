import { expect } from '@playwright/test'
import { test } from './preview'

test('Дед Мороз загружается из подпапки и стоит на одной опоре на обоих фонах', async ({
  page, previewURL,
}, testInfo) => {
  await page.goto(previewURL)
  const hero = page.getByRole('img', { name: 'Дед Мороз' })
  await expect(hero).toBeVisible()
  const image = await hero.evaluate(async (img: HTMLImageElement) => {
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(img, 0, 0)
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    const xs: number[] = []
    const ys: number[] = []
    for (let i = 3; i < pixels.length; i += 4) {
      if (!pixels[i]) continue
      xs.push(Math.floor(i / 4) % canvas.width)
      ys.push(Math.floor(i / 4 / canvas.width))
    }
    return {
      url: img.currentSrc,
      size: [canvas.width, canvas.height],
      bounds: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
    }
  })
  expect(image.url.startsWith(previewURL)).toBe(true)
  expect(image.size).toEqual([128, 152])
  expect(image.bounds).toEqual([4, 4, 123, 147])

  const box = (await hero.boundingBox())!
  expect(box.width).toBe(64)
  expect(box.height).toBe(76)
  const foot = { x: Math.round(box.x + 24), y: Math.round(box.y + 74) }
  expect(foot.x).toBe(page.viewportSize()!.width / 2)
  const clip = { x: foot.x - 64, y: foot.y - 90, width: 128, height: 108 }
  for (const [name, color] of [['snow', '#edf6fb'], ['night', '#13283e']]) {
    await hero.evaluate((img, color) => {
      img.style.backgroundColor = color
      img.style.outline = `48px solid ${color}`
    }, color)
    await expect(hero).toBeInViewport({ ratio: 1 })
    expect(await hero.boundingBox()).toEqual(box)
    const path = testInfo.outputPath(`${name}.png`)
    await page.screenshot({ path, clip })
    await testInfo.attach(name, { path, contentType: 'image/png' })
  }
})
