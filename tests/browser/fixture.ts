import { test as base, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { resolve, extname } from 'node:path'

const types: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.glb': 'model/gltf-binary',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
}
export const test = base.extend<{ game: Page }>({
  game: async ({ page }, use) => {
    const root = 'https://santa.test/haken_no_santaclaus/'
    await page.route('**/*', async (route) => {
      const url = route.request().url()
      if (!url.startsWith(root)) return route.abort()
      const file =
        new URL(url).pathname.slice(new URL(root).pathname.length) ||
        'index.html'
      try {
        await route.fulfill({
          body: await readFile(resolve('dist', file)),
          contentType: types[extname(file)],
        })
      } catch {
        await route.fulfill({ status: 404 })
      }
    })
    await page.clock.install({ time: new Date('2026-12-01T10:00:00Z') })
    await page.clock.pauseAt(new Date('2026-12-01T10:00:01Z'))
    await page.goto('./')
    await expect(act(page, 'start')).toBeEnabled({ timeout: 20000 })
    await use(page)
  },
})
export const act = (p: Page, id: string) => p.locator('[data-act="' + id + '"]')
export const tap = (p: Page, id: string) =>
  act(p, id).first().tap({ force: true })
export { expect }
