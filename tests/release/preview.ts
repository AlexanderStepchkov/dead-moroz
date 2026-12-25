import { test as base } from '@playwright/test'
import { preview } from 'vite'

export const test = base.extend<{ previewURL: string }>({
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
