import { expectXPost } from './x-share'
import type { Camera, Object3D, Scene } from 'three'
import { act, expect, openGame, tap, test, traceStops } from './fixture'

declare global {
  interface Window {
    firstEnemyPixel?: { x: number; y: number }
    deerPixelY?: number
    riderChestPitch?: number
    riderChestYaw?: number
    maxVisibleEnemies?: number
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
          const chest = scene.getObjectByName('DeliveryCourier')?.getObjectByName('Chest')
          if (chest) {
            window.riderChestPitch = chest.rotation.x
            window.riderChestYaw = chest.rotation.y
          }
          let enemies = 0
          scene.traverseVisible((o: Object3D) => {
            if (o.name !== 'GrabSocket_R' && o.name !== 'ShoulderL' && o.name !== 'ForeShoulderL') return
            const point = o.getWorldPosition(o.position.clone()).project(camera)
            const y = box.top + (1 - point.y) * box.height / 2
            if (o.name === 'GrabSocket_R') {
              enemies++
              window.firstEnemyPixel ??= { x: box.left + (point.x + 1) * box.width / 2, y }
            } else window.deerPixelY = y
          })
          window.maxVisibleEnemies = Math.max(window.maxVisibleEnemies ?? 0, enemies)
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
    await page.clock.fastForward(200)
    await page.clock.fastForward(100)
    const readAngle = () => page.evaluate(which => which === 'accident' ? window.riderChestPitch! : window.riderChestYaw!, event)
    const riding = await readAngle()
    const notice = page.locator('#toast.visible[data-event="' + event + '"]')
    for (let i = 0; i < 100 && !await notice.count(); i++) {
      if (event === 'accident' && await page.locator('body.flight-danger').count()) await page.keyboard.down('ArrowUp')
      else await page.keyboard.up('ArrowUp')
      await page.clock.fastForward(100)
    }
    await expect(notice).toContainText(event === 'stolen' ? '−70' : '−50')
    await page.clock.fastForward(100)
    expect(Math.abs(await readAngle() - riding)).toBeGreaterThan(.17)
    const actual = (await notice.boundingBox())!, viewport = page.viewportSize()!
    expect(Math.abs(actual.x + actual.width / 2 - viewport.width / 2)).toBeLessThan(1)
    const shoulder = await page.evaluate(() => window.deerPixelY)
    expect(Math.abs(actual.y + actual.height / 2 - shoulder!)).toBeLessThan(2)
    if (event === 'stolen') {
      const edges = await notice.evaluate(el => {
        const css = getComputedStyle(el)
        return [css.borderTop, css.borderRight, css.borderBottom, css.borderLeft]
      })
      expect(edges).toEqual(Array(4).fill('3px solid rgb(182, 47, 57)'))
      await expect(page.locator('body')).not.toHaveClass(/flight-danger/)
      expect(await page.evaluate(() => window.maxVisibleEnemies)).toBe(2)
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

test.describe('最初のクランプス', () => {
  test.use({ introduced: false })
  test('敵が現れた瞬間で時計を止め、再開後と再読込後は同じ案内を繰り返さない', async ({ game }) => {
    for (const first of [true, false]) {
      await tap(game, 'start')
      const intro = game.locator('[data-panel=krampus]')
      if (first) {
        // Before the introduction, the whole first sortie is for steering and delivering.
        await act(game, 'accept').nth(2).tap({ force: true })
        await tap(game, 'loadOrders')
        await traceStops(game)
        await tap(game, 'confirm')
        await game.clock.fastForward(3800)
        for (let i = 0; i < 250 && !await act(game, 'skipReturn').count(); i++) {
          await expect(game.locator('body')).not.toHaveClass(/flight-danger/)
          await game.clock.fastForward(200)
        }
        await expect(intro).toHaveCount(0)
        await tap(game, 'skipReturn')
        await expect(game.locator('[data-panel=dispatch]')).toBeVisible()
      }
      await act(game, 'accept').nth(2).tap({ force: true })
      await tap(game, 'loadOrders')
      await traceStops(game)
      await tap(game, 'confirm')
      await game.clock.fastForward(first ? 1800 : 3800)
      for (let i = 0; i < 23; i++) await game.clock.fastForward(200)
      if (!first) {
        await expect(game.locator('.drive-help')).toHaveCount(0)
        await expect(intro).toBeHidden()
        await expect(game.locator('body')).toHaveClass(/flight-danger/)
        break
      }
      await expect(intro).toContainText('クランプス襲来！')
      await expect(intro).toContainText('ぶつかると荷物を1つ盗まれる。')
      await expect(intro.locator('.krampus-portrait')).toBeVisible()
      const clock = game.locator('[data-clock]')
      const frozen = await clock.innerText()
      await game.keyboard.press('Escape')
      await game.clock.fastForward(40000)
      await expect(intro).toBeVisible()
      await expect(clock).toHaveText(frozen)
      await tap(game, 'resume')
      await game.clock.fastForward(100)
      await expect(intro).toBeHidden()
      await expect(game.locator('body')).toHaveClass(/flight-danger/)
      await expect(game.locator('[data-guide] .destination')).toContainText(/[A-H][0-9]{2}/)
      await openGame(game)
    }
  })
})

test('初回勤務の2個目を届けた瞬間から、その便の残りの操縦案内を消す', async ({ game }) => {
  await tap(game, 'start')
  // Make two short straight deliveries. Keep another parcel on board at the second stop.
  for (const delivered of [1, 2]) {
    const nearby = game.locator('.dispatch-card').filter({ has: game.locator('.request-trip', { hasText: /^[1-6]\d m · / }) }).first()
    // Refresh waits three seconds between presses.
    for (let i = 0; i < 67 && !await nearby.count(); i++) {
      await game.clock.fastForward(3000)
      await tap(game, 'refreshOffers')
    }
    const house = (await nearby.innerText()).match(/[A-H]\d{2}/)![0]
    await nearby.locator('[data-act=accept]').tap({ force: true })
    if (delivered === 2) await tap(game, 'accept')
    await tap(game, 'loadOrders')
    await game.locator(`[data-act=traceHouse][data-house="${house}"]`).tap({ force: true })
    const remaining = game.locator('[data-act=traceHouse][aria-pressed=false]')
    if (await remaining.count()) await remaining.first().tap({ force: true })
    await tap(game, 'confirm')
    // Summoning and boarding take four seconds for the first flight and two for the next.
    await game.clock.fastForward(delivered === 1 ? 3800 : 1800)
    await game.clock.fastForward(200)
    const hint = game.locator('.drive-help')
    await expect(hint).toBeVisible()
    const quota = game.locator(`.hud .quota-chips[aria-label="${delivered} / 8"]`)
    for (let i = 0; i < 35 && !await quota.count(); i++) await game.clock.fastForward(200)
    await expect(quota).toBeVisible()
    if (delivered === 1) {
      await tap(game, 'skipReturn')
      await expect(game.locator('[data-panel=dispatch]')).toBeVisible()
    } else {
      await expect(game.locator('.flight-nav')).toBeVisible()
      await expect(hint).toHaveCount(0)
      await tap(game, 'route')
      await game.clock.fastForward(16)
      await tap(game, 'close')
      await game.clock.fastForward(16)
      await expect(hint).toHaveCount(0)
    }
  }
  await test.step('2件を配達した結果の点数・件数・トナカイをXの投稿文に入れる', async () => {
    await tap(game, 'pause')
    await tap(game, 'retire')
    await tap(game, 'retireNow')
    await game.clock.fastForward(1200)
    const score = Number(await game.locator('[data-score-count]').innerText())
    expect(score).toBeGreaterThan(0)
    await expectXPost(game, 'Xにシェア', `派遣のサンタクロース\n評価点 ${score} · 配達済み 2 · 中型`)
  })
})
