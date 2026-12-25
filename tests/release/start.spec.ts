import { hash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { expect, test as base } from '@playwright/test'
import { preview } from 'vite'

const test = base.extend<{ previewURL: string }>({
  previewURL: async ({}, use) => {
    const server = await preview({
      base: '/dead-moroz/',
      preview: { host: '127.0.0.1', port: 0 },
    })
    try {
      const url = server.resolvedUrls?.local[0]
      if (!url) throw new Error('Vite не вернул локальный адрес preview')
      await use(url)
    } finally {
      await server.close()
    }
  },
})

test('стартовая страница и все её ресурсы загружаются из подпапки', async ({
  page, previewURL, browser,
}, testInfo) => {
  const errors: string[] = []
  const resources: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('requestfailed', request => {
    errors.push(`${request.url()} ${request.failure()?.errorText}`)
  })
  page.on('response', response => {
    const entry = `${response.status()} ${response.url()}`
    resources.push(entry)
    if (!response.ok() || !response.url().startsWith(previewURL)) errors.push(entry)
  })

  await page.goto(previewURL)
  if (await page.evaluate(() => document.styleSheets.length === 0)) {
    errors.push('Не загружены стили стартовой страницы')
  }
  // В собранном HTML имена CSS и JS уже содержат хеши их содержимого.
  const buildId = hash('sha256', await readFile('dist/index.html'))
  await testInfo.attach('Загрузка', {
    body: [
      `Сборка (SHA-256 index.html) — ${buildId}`,
      `Chromium ${browser.version()}`,
      ...resources,
      `Ошибок — ${errors.length}`,
      ...errors,
    ].join('\n'),
    contentType: 'text/plain',
  })
  await expect(page).toHaveURL(/\/dead-moroz\/$/)
  await expect(page.getByRole('heading', { name: 'DEAD MOROZ' })).toBeVisible()
  await expect(page.getByLabel('Начало забега')).toHaveText('23:57:30')
  await expect(page.getByText('Доживи до полуночи. Игрушки превращают ёлку в оружие.')).toBeVisible()
  expect(await page.evaluate(() => '__GAME_DEBUG__' in window)).toBe(false)
  expect(errors).toEqual([])
})

test('флаг ручного режима не открывает диагностику и не останавливает часы в production', async ({
  page, previewURL,
}) => {
  await page.clock.install()
  await page.goto(previewURL + '?debug=manual')
  await page.getByRole('button', { name: 'Играть' }).click()
  const clock = page.getByLabel('Игровые часы')
  await expect(clock).toBeVisible()
  await expect(clock).not.toHaveText('23:57:30')
  expect(await page.evaluate(() => '__GAME_DEBUG__' in window)).toBe(false)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Продолжить' })).toBeVisible()
  const paused = await clock.textContent()
  await page.clock.runFor(2000)
  await expect(clock).toHaveText(paused!)
  await page.getByRole('button', { name: 'Продолжить' }).click()
  await page.clock.runFor(1100)
  await expect(clock).not.toHaveText(paused!)

  for (const name of await readdir('dist/assets')) {
    if (name.endsWith('.js')) {
      expect(await readFile('dist/assets/' + name, 'utf8')).not.toMatch(/__GAME_DEBUG__|Unknown glade scenario|debug=manual/)
    }
  }
})
