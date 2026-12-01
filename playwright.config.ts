import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4173/haken_no_santaclaus/'

export default defineConfig({
  testDir: './tests/browser',
  timeout: 90000,
  reporter: 'list',
  workers: process.env.CI ? 2 : 1,
  webServer: {
    command:
      'npm exec -- vite preview --host 127.0.0.1 --port 4173 --strictPort --base /haken_no_santaclaus/',
    url: baseURL,
  },
  use: {
    baseURL,
    viewport: { width: 402, height: 700 },
    locale: 'ja-JP',
    hasTouch: true,
  },
  projects: [
    {
      name: 'chromium',
      workers: 1,
      use: {
        browserName: 'chromium',
        launchOptions: { args: ['--enable-unsafe-swiftshader'] },
      },
    },
    { name: 'webkit', workers: 1, use: { browserName: 'webkit' } },
  ],
})
