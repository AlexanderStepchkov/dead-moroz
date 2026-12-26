import { expect, test as base } from '@playwright/test'
import { createServer } from 'vite'
import type { GameDebug } from '../../src/debug'

declare global {
  interface Window { __GAME_DEBUG__: GameDebug }
}

export const test = base.extend<{ devURL: string }>({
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
export { expect }
