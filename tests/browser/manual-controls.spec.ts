import messages from '../../src/i18n/messages.json' with { type: 'json' }
import type { Locator, Page } from '@playwright/test'
import { act, expect, test, traceStops } from './fixture'

const press = (page: Page, action: string) => act(page, action).first().click({ force: true })

async function collectParcel(page: Page, slot = 0) {
  if (!await page.locator('[data-panel="dispatch"]').count()) await page.locator('[data-act=dispatch]:visible').last().click({ force: true })
  await act(page, 'accept').nth(slot).click({ force: true })
  await press(page, 'loadOrders')
  await expect(page.locator('[data-panel=route]')).toBeVisible()
}

async function depart(page: Page) {
  await press(page, 'confirm')
  await page.clock.fastForward(1700)
  await page.clock.fastForward(2100)
  await page.clock.fastForward(200)
  await page.clock.fastForward(200)
  await expect(page.locator('.flight-nav')).toBeVisible()
}

async function fits(node: Locator, width: number, height: number) {
  const box = (await node.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(width + 0.1)
  expect(box.y + box.height).toBeLessThanOrEqual(height + 0.1)
  return box
}

for (const [width, height] of [[568, 320], [700, 402]]) {
  for (const locale of ['ja', 'ru', 'th']) {
    test.describe(`横画面 ${width}×${height} ${locale}`, () => {
      test.use({ viewport: { width, height }, locale })

      test('地図全体と確定ボタンが並び、飛行操作の場所が残る', async ({ game }) => {
        await expect(game.locator('html')).toHaveAttribute('lang', locale)
        await press(game, 'start')
        await collectParcel(game, 2)
        const board = game.locator('[data-trace-board]')
        const map = await fits(board, width, height)
        expect(map.width).toBeGreaterThan(height * 0.69)
        expect(Math.abs(map.width - map.height)).toBeLessThan(1)
        expect(await board.evaluate((el) => {
          const r = el.getBoundingClientRect()
          return [r.left + 4, r.right - 4].every(x => [r.top + 4, r.bottom - 4].every(y =>
            el.contains(document.elementFromPoint(x, y))))
        })).toBe(true)
        for (const action of ['clearTrace', 'confirm']) {
          const b = await fits(act(game, action), width, height)
          expect(b.x).toBeGreaterThanOrEqual(map.x + map.width)
          expect(b.height).toBeGreaterThanOrEqual(44)
        }
        await traceStops(game)
        await depart(game)
        for (const node of [game.locator('.hud'), act(game, 'pause'), act(game, 'dispatch'),
          game.locator('.flight-nav .mini'), game.locator('[data-guide]'), game.locator('.drive-help'),
          game.locator('.cargo'), act(game, 'route')]) await fits(node, width, height)
        const mini = await game.locator('.mini').boundingBox()
        expect(mini!.width).toBeGreaterThanOrEqual(68)
        expect((await game.locator('[data-guide]').boundingBox())!.width).toBeGreaterThanOrEqual(80)
        expect(await game.locator('[data-guide]').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
        const nav = (await game.locator('.flight-nav').boundingBox())!
        const cargo = (await game.locator('.cargo').boundingBox())!
        expect(nav.x).toBeLessThan(20)
        expect(cargo.x + cargo.width).toBeGreaterThan(width - 20)
        expect(nav.y).toBe(cargo.y)
        expect(nav.x + nav.width).toBeLessThan(cargo.x)
        const offers = (await game.locator('.hud').boundingBox())!
        expect(nav.y - (offers.y + offers.height)).toBeLessThan(10)
        const dock = (await game.locator('.work-bottom').boundingBox())!
        const openTop = offers.y + offers.height
        expect(dock.y - openTop).toBeGreaterThan(55)
        await game.mouse.move(width / 2, (openTop + dock.y) / 2)
        await game.mouse.down()
        await expect(game.locator('#stick')).toBeVisible()
        await game.mouse.up()
        for (let i = 0; i < 20; i++) await game.clock.fastForward(200)
        await expect(game.locator('body')).toHaveClass(/flight-danger/)
        await press(game, 'route')
        await game.clock.fastForward(20)
        await expect(game.getByRole('dialog')).toBeVisible()
      })
    })
  }
}

test.describe('キーボード操縦', () => {
  test.use({ hasTouch: false })
  test('地図を閉じた後のボタンで矢印・変更キー・Enterを使い分ける', async ({ game }) => {
    await press(game, 'settings')
    await act(game, 'bind').filter({ hasText: 'ArrowUp' }).click({ force: true })
    await game.keyboard.press('w')
    await press(game, 'close')
    await press(game, 'help')
    await expect(game.locator('.help-steps')).toContainText('W / ↓')
    await expect(game.locator('.help-steps')).not.toContainText('指を置き')
    await press(game, 'close')
    await press(game, 'start')
    await collectParcel(game, 2)
    await traceStops(game)
    await depart(game)

    await expect(game.locator('.drive-help')).toContainText('W / ↓')
    const map = act(game, 'route')
    await map.focus()
    await game.keyboard.press('Enter')
    await game.clock.fastForward(50)
    await expect(game.getByRole('button', { name: '閉じる', exact: true })).toBeFocused()
    const altitude = game.locator('.flight-nav [data-altitude]')
    await game.keyboard.down('w')
    await game.clock.fastForward(200)
    await game.keyboard.up('w')
    await expect(altitude).toHaveText('12.0 m')
    await game.keyboard.press('Escape')
    await expect(map).toBeFocused()
    const pilot = game.locator('.mini .map-pilot')
    const heading = () => pilot.evaluate(el => Number(el.getAttribute('transform')!.match(/rotate\((.*?)\)/)![1]))
    const initialHeading = await heading()
    await game.keyboard.down('ArrowRight')
    await game.clock.fastForward(200)
    await game.keyboard.up('ArrowRight')
    await game.keyboard.down('w')
    await game.clock.fastForward(200)
    await game.keyboard.up('w')
    await game.clock.fastForward(50)
    const heldHeading = await heading(), heldAltitude = await altitude.textContent()
    expect(Math.abs(heldHeading - initialHeading)).toBeGreaterThan(10)
    expect(parseFloat(heldAltitude!)).toBeGreaterThan(12)
    await game.clock.fastForward(200)
    expect(await heading()).toBeCloseTo(heldHeading, 6)
    await expect(altitude).toHaveText(heldAltitude!)
    await expect(map).toBeFocused()
    await game.keyboard.press('Enter')
    await game.clock.fastForward(50)
    await expect(game.getByRole('button', { name: '閉じる', exact: true })).toBeFocused()
  })
})

test('倉庫で引き終えた線を回転と地図の開き直し後も使える', async ({ game }) => {
  await press(game, 'start')
  await collectParcel(game)
  const board = game.locator('[data-trace-board]'), line = board.locator('.planned-line')
  await board.scrollIntoViewIfNeeded()
  async function location(x: number, z: number) {
    return board.evaluate((el: SVGSVGElement, [x, z]) => {
      const point = new DOMPoint(x, z).matrixTransform(el.getScreenCTM()!)
      return { x: point.x, y: point.y }
    }, [x, z])
  }
  const focusedView = await board.getAttribute('viewBox')
  await press(game, 'toggleMap')
  await expect(board).toHaveAttribute('viewBox', '-240 -240 480 480')
  await press(game, 'toggleMap')
  expect(focusedView).not.toBe('-240 -240 480 480')
  await expect(board).toHaveAttribute('viewBox', focusedView!)
  const first = await location(0, 50), second = await location(18, 70)
  await game.mouse.click(first.x, first.y)
  const completed = (await line.getAttribute('points'))!
  expect(completed.split(' ')).toHaveLength(2)
  await press(game, 'close')
  await press(game, 'route')
  await expect(line).toHaveAttribute('points', completed)

  // Read the real pointer ID granted by the browser and revoke its actual capture.
  await game.evaluate(() => {
    document.addEventListener('gotpointercapture', event => {
      document.querySelector('#layer')!.setAttribute('data-test-capture', String(event.pointerId))
    }, { once: true })
  })
  await game.mouse.move(first.x, first.y)
  await game.mouse.down()
  await game.mouse.move(second.x, second.y)
  await expect(line).not.toHaveAttribute('points', completed)
  await game.locator('#layer').evaluate(layer => {
    const id = Number(layer.getAttribute('data-test-capture'))
    if (!layer.hasPointerCapture(id)) throw Error('描画面で指の入力を取得できませんでした')
    layer.releasePointerCapture(id)
  })
  await game.mouse.move(second.x + 2, second.y)
  await game.mouse.up()
  await expect(line).toHaveAttribute('points', completed)

  await game.mouse.move(first.x, first.y)
  await game.mouse.down()
  await game.mouse.move(second.x, second.y)
  await game.setViewportSize({ width: 700, height: 402 })
  await game.clock.fastForward(50)
  await expect(act(game, 'resume')).toBeVisible()
  await game.mouse.up()
  await press(game, 'resume')
  await expect(line).toHaveAttribute('points', completed)
  await expect(act(game, 'confirm')).toBeDisabled()
  // Background-tab visibility is emulated; drawing and pointer capture use the browser.
  await game.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
    Reflect.deleteProperty(document, 'hidden')
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(act(game, 'resume')).toBeVisible()
  await press(game, 'resume')
  await expect(line).toHaveAttribute('points', completed)
  const lastPoint = await location(0, 50)
  const [houseX, houseZ] = await board.locator('[data-map-house] circle').first()
    .evaluate((el: SVGCircleElement) => [el.cx.baseVal.value, el.cy.baseVal.value])
  const end = await location(houseX, houseZ)
  await game.mouse.move(lastPoint.x, lastPoint.y)
  await game.mouse.down()
  await game.mouse.move(end.x, end.y)
  await game.mouse.up()
  await expect(act(game, 'confirm')).toBeEnabled()
  await expect(line).toHaveAttribute('points', new RegExp('^' + completed + ' '))
  const firstRoute = (await line.getAttribute('points'))!
  await press(game, 'close')
  await collectParcel(game)
  await expect(line).toHaveAttribute('points', firstRoute)
  await expect(act(game, 'confirm')).toBeDisabled()
  await press(game, 'clearTrace')
  await expect(line).toHaveAttribute('points', '0,18')
  await act(game, 'traceHouse').first().click()
  await expect(line).not.toHaveAttribute('points', '0,18')
  await press(game, 'close')
  await press(game, 'pause')
  await press(game, 'retire')
  await press(game, 'retireNow')
  await press(game, 'again')
  await expect(act(game, 'start')).toBeEnabled()
  await press(game, 'start')
  await collectParcel(game)
  await collectParcel(game)
  await expect(line).toHaveAttribute('points', '0,18')
})

test.describe('横画面の荷物一覧', () => {
  test.use({ viewport: { width: 568, height: 320 }, locale: 'ru' })
  test('6件の一覧をスクロールしても地図と確定ボタンの位置を保つ', async ({ game }) => {
    await act(game, 'rental').last().click()
    await expect(act(game, 'start')).toBeEnabled()
    await press(game, 'start')
    for (let i = 0; i < 6; i++) await press(game, 'accept')
    await expect(game.locator('[data-panel=route]')).toBeVisible()
    const board = game.locator('[data-trace-board]')
    const before = await board.boundingBox()
    const confirm = await act(game, 'confirm').boundingBox()
    await act(game, 'traceHouse').last().scrollIntoViewIfNeeded()
    expect(await game.locator('.manifest-details').evaluate(el => el.scrollTop)).toBeGreaterThan(0)
    expect(await board.boundingBox()).toEqual(before)
    expect(await act(game, 'confirm').boundingBox()).toEqual(confirm)
    await traceStops(game)
    await press(game, 'confirm')
    await game.clock.fastForward(1600)
    await expect(game.locator('.work-actions')).toContainText(messages.ru.boarding)
  })
})
