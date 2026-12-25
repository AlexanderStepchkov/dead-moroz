import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: './',
  // В public/ лежит оригинал образца. В dist попадают только импортированные ресурсы.
  publicDir: false,
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
})
