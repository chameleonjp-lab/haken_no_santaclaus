import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4173/haken_no_santaclaus/'

export default defineConfig({
  testDir: './tests/browser',
  timeout: 90000,
  reporter: 'list',
  workers: 1,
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
      use: {
        browserName: 'chromium',
        launchOptions: { args: ['--enable-unsafe-swiftshader'] },
      },
    },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  forbidOnly: !!process.env.CI,
})
