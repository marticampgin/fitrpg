import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  expect: { timeout: 4000 },
  timeout: 45000,
  workers: 1,
  use: {
    actionTimeout: 8000,
    baseURL: 'http://127.0.0.1:5182',
    ...(process.env.CHROME ? { channel: 'chrome' } : {}),
    viewport: { width: 402, height: 874 },
  },
  webServer: {
    command: 'node server.mjs --prod',
    port: 5182,
    env: { DATABASE: ':memory:', PORT: '5182' },
    reuseExistingServer: false,
  },
})
