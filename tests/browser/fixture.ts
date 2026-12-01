import { test as base, expect, type Page } from '@playwright/test'

export const act = (p: Page, id: string) => p.locator('[data-act="' + id + '"]')
export const tap = (p: Page, id: string) =>
  act(p, id).first().tap({ force: true })

export async function openGame(page: Page) {
  await page.goto('./')
  await expect(act(page, 'start')).toBeEnabled({ timeout: 20000 })
}

export const test = base.extend<{ appPage: Page; game: Page }>({
  // Some tests install observers before the game starts. All tests use a fresh
  // context and load the same production build from its public subdirectory.
  appPage: async ({ page, baseURL }, use) => {
    const origin = new URL(baseURL!).origin
    await page.context().route(
      (url) => /^https?:$/.test(url.protocol) && url.origin !== origin,
      (route) => route.abort(),
    )
    await page.clock.install({ time: new Date('2026-12-01T10:00:00Z') })
    await page.clock.pauseAt(new Date('2026-12-01T10:00:01Z'))
    await use(page)
  },
  game: async ({ appPage }, use) => {
    await openGame(appPage)
    await use(appPage)
  },
})
export { expect }
