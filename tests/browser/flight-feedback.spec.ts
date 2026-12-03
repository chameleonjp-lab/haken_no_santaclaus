import type { Camera, Object3D, Scene } from 'three'
import { act, expect, openGame, tap, test, traceStops } from './fixture'

declare global {
  interface Window {
    firstEnemyPixel?: { x: number; y: number }
    deerPixelY?: number
  }
}

for (const event of ['stolen', 'accident'] as const) {
  test(event === 'stolen' ? '最後の荷物を盗まれた位置と帰還案内を別々に表示する' :
    '塔との事故を横画面でトナカイと同じ高さに表示する', async ({ appPage: page }) => {
    if (event === 'accident') await page.setViewportSize({ width: 700, height: 402 })
    await page.addInitScript(() => {
      window.__THREE_DEVTOOLS__ = new EventTarget()
      window.__THREE_DEVTOOLS__.addEventListener('observe', event => {
        const scene = (event as CustomEvent).detail as Scene
        if (!scene.isScene) return
        scene.onBeforeRender = (_renderer, _scene, camera: Camera) => {
          const box = document.querySelector('canvas')!.getBoundingClientRect()
          scene.traverseVisible((o: Object3D) => {
            if (o.name !== 'GrabSocket_R' && o.name !== 'ShoulderL' && o.name !== 'ForeShoulderL') return
            const point = o.getWorldPosition(o.position.clone()).project(camera)
            const y = box.top + (1 - point.y) * box.height / 2
            if (o.name === 'GrabSocket_R')
              window.firstEnemyPixel ??= { x: box.left + (point.x + 1) * box.width / 2, y }
            else window.deerPixelY = y
          })
        }
      })
    })
    await openGame(page)
    if (event === 'accident') {
      await page.locator('[data-act=rental][data-value=small]').tap({ force: true })
      await expect(act(page, 'start')).toBeEnabled()
    }
    await tap(page, 'start')
    await act(page, 'accept').nth(2).tap({ force: true })
    await tap(page, 'loadOrders')
    if (event === 'accident') {
      await tap(page, 'toggleMap')
      const pixels = await page.locator('[data-trace-board]').evaluate((svg: SVGSVGElement) =>
        [18, -110].map(z => {
          const p = new DOMPoint(0, z).matrixTransform(svg.getScreenCTM()!)
          return { x: p.x, y: p.y }
        }))
      await page.mouse.move(pixels[0].x, pixels[0].y)
      await page.mouse.down()
      await page.mouse.move(pixels[1].x, pixels[1].y)
      await page.mouse.up()
      await tap(page, 'traceHouse')
    } else await traceStops(page)
    await tap(page, 'confirm')
    await page.clock.fastForward(3800)
    const notice = page.locator('#toast.visible[data-event="' + event + '"]')
    for (let i = 0; i < 100 && !await notice.count(); i++) {
      if (event === 'accident' && await page.locator('.warning').count()) await page.keyboard.down('ArrowUp')
      else await page.keyboard.up('ArrowUp')
      await page.clock.fastForward(100)
    }
    await expect(notice).toContainText(event === 'stolen' ? '−70' : '−50')
    const actual = (await notice.boundingBox())!, viewport = page.viewportSize()!
    expect(Math.abs(actual.x + actual.width / 2 - viewport.width / 2)).toBeLessThan(1)
    const shoulder = await page.evaluate(() => window.deerPixelY)
    expect(Math.abs(actual.y + actual.height / 2 - shoulder!)).toBeLessThan(2)
    if (event === 'stolen') {
      const first = await page.evaluate(() => window.firstEnemyPixel!)
      expect(first.x).toBeGreaterThan(0)
      expect(first.x).toBeLessThan(viewport.width)
      expect(first.y).toBeGreaterThan(0)
      expect(first.y).toBeLessThan(viewport.height)
      await expect(page.locator('[data-delivery-notice]')).not.toBeEmpty()
      await tap(page, 'skipReturn')
      await expect(page.locator('[data-panel=dispatch]')).toBeVisible()
      await expect(notice).toBeHidden()
    }
  })
}
