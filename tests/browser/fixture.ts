import { test as base, expect, type Page } from '@playwright/test'

export const act = (p: Page, id: string) => p.locator('[data-act="' + id + '"]')
export const tap = (p: Page, id: string) =>
  act(p, id).first().tap({ force: true })

export async function openGame(page: Page) {
  await page.goto('./')
  await act(page, 'chooseRental').click({force: true})
  await expect(act(page, 'start')).toBeEnabled({ timeout: 20000 })
}

export const test = base.extend<{ appPage: Page; game: Page; introduced: boolean }>({
  introduced: [true, { option: true }],
  // Some tests install observers before the game starts. All tests use a fresh
  // context and load the same production build from its public subdirectory.
  appPage: async ({ page, baseURL, introduced }, use) => {
    const origin = new URL(baseURL!).origin
    await page.context().route(
      (url) => /^https?:$/.test(url.protocol) && url.origin !== origin,
      (route) => route.abort(),
    )
    // Repeat the same near and far roofs in the geometry and timed flight scenarios.
    await page.addInitScript(() => {
      const uuid = crypto.randomUUID.bind(crypto)
      crypto.randomUUID = () => {
        const [, b, c, d, e] = uuid().split('-')
        return `00e00b66-${b}-${c}-${d}-${e}`
      }
    })
    if (introduced) await page.addInitScript(() => localStorage.setItem('haken-no-santaclaus:krampus-introduction', '1'))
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

// Use the actual route drawing surface, including its viewport transform in landscape.
export async function traceStops(page: Page, reverse = false) {
  const board = page.locator('[data-trace-board]')
  await board.scrollIntoViewIfNeeded()
  const points = await board.evaluate((el: SVGSVGElement, backwards) => {
    const matrix = el.getScreenCTM()!
    const stops = [...el.querySelectorAll<SVGCircleElement>('[data-map-house] circle')]
      .map(c => new DOMPoint(c.cx.baseVal.value, c.cy.baseVal.value))
    if (backwards) stops.reverse()
    return [new DOMPoint(0, 18), ...stops].map(p => {
      const pos = p.matrixTransform(matrix)
      return { x: pos.x, y: pos.y }
    })
  }, reverse)
  await page.mouse.move(points[0].x, points[0].y)
  await page.mouse.down()
  for (const p of points.slice(1)) await page.mouse.move(p.x, p.y)
  await page.mouse.up()
  await expect(act(page, 'confirm')).toBeEnabled()
}
