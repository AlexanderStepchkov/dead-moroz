import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/release',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    viewport: { width: 1280, height: 720 },
    screenshot: 'on',
    trace: 'retain-on-failure',
  },
})
