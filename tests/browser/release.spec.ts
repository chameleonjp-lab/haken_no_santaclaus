import { traceStops, act, expect, openGame, tap, test } from './fixture'

test('T02 T29 T38 a parcel reaches its house offline, and flight gaps require resume', async ({
  appPage: p,
  context,
  browserName,
}) => {
  // Delay the next screen presentation while ordinary input events and clocks continue.
  // This intercepts the browser scheduler only and never reads the game's state.
  await p.addInitScript(() => {
    let hold = false
    window.addEventListener('hold-test-frame', () => {
      hold = true
    })
    window.addEventListener('release-test-frame', () => {
      hold = false
    })
    const request = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (callback) => {
      const draw: FrameRequestCallback = (time) => {
        if (hold) request(draw)
        else callback(time)
      }
      return request(draw)
    }
  })
  await openGame(p)
  await context.setOffline(true)
  // A fresh local request must really fail before testing offline delivery.
  expect(
    await p.evaluate(async () => {
      try {
        await fetch('./index.html?offline-probe', { cache: 'no-store' })
        return true
      } catch {
        return false
      }
    }),
  ).toBe(false)
  await tap(p, 'start')
  await tap(p, 'accept')
  await tap(p, 'loadOrders')
  await expect(p.locator('[data-panel=route]')).toBeVisible()
  await traceStops(p)
  await tap(p, 'confirm')
  await p.clock.fastForward(1700)
  await p.clock.fastForward(2100)
  await p.clock.fastForward(200)
  await p.clock.fastForward(200)
  await expect(p.locator('.flight-nav')).toBeVisible()
  await expect(p.locator('#stick')).toBeHidden()
  await p.clock.fastForward(250)
  await expect(act(p, 'resume')).toHaveCount(0)
  await p.clock.fastForward(251)
  await expect(p.getByRole('dialog')).toContainText('画面の更新が途切れた')
  await expect(p.locator('[data-setting="low"]')).toBeVisible()
  await expect(act(p, 'resume')).toBeVisible()
  await tap(p, 'resume')
  // Preserve enough time to dodge the first reach after both pause checks.
  await p.clock.fastForward(200)
  const lastClock = await p.locator('[data-clock]').innerText()
  const lastOffers = await act(p, 'accept').evaluateAll((buttons) =>
    buttons.map((b) => b.getAttribute('data-order')),
  )
  const lastCargo = await p.locator('.cargo b').innerText()
  await p.evaluate(() => window.dispatchEvent(new Event('hold-test-frame')))
  await p.clock.fastForward(100)
  await tap(p, 'dispatch')
  await p.locator('#shell').focus()
  await p.keyboard.press('2')
  await p.keyboard.down('ArrowLeft')
  const origin = { x: 100, y: 330 }
  await p.mouse.move(origin.x, origin.y)
  await p.mouse.down()
  await expect(p.locator('#stick')).toBeVisible()
  const pad = (await p.locator('#stick').boundingBox())!
  expect(Math.abs(pad.x + pad.width / 2 - origin.x)).toBeLessThan(1)
  await p.mouse.move(origin.x + 25, origin.y)
  await expect(p.locator('.cargo b')).toHaveText(lastCargo)
  await p.evaluate(() => window.dispatchEvent(new Event('release-test-frame')))
  await p.clock.fastForward(201)
  await expect(act(p, 'resume')).toBeVisible()
  await p.mouse.up()
  await p.keyboard.up('ArrowLeft')
  await expect(p.locator('[data-clock]')).toHaveText(lastClock)
  await tap(p, 'resume')
  await expect(p.locator('.cargo b')).toHaveText(lastCargo)
  await expect(p.locator('[data-clock]')).toHaveText(lastClock)
  expect(
    await act(p, 'accept').evaluateAll((buttons) =>
      buttons.map((b) => b.getAttribute('data-order')),
    ),
  ).toEqual(lastOffers)
  expect(
    await p
      .locator('.stick i')
      .evaluate((el) => getComputedStyle(el).transform),
  ).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/)
  await p.locator('#shell').focus()
  await tap(p, 'dispatch')
  await expect(p.getByRole('dialog')).toHaveCount(0)
  await p.clock.fastForward(50)
  await expect(p.getByRole('dialog')).toBeVisible()
  await p.keyboard.press('3')
  await p.clock.fastForward(50)
  await expect(p.locator('.cargo b')).toContainText(/1.*1.*4/)
  await tap(p, 'refreshOffers')
  await p.clock.fastForward(20)
  await tap(p, 'close')
  await p.clock.fastForward(20)
  if (browserName === 'chromium') {
    const touch = await context.newCDPSession(p)
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ id: 1, ...origin }] })
    await expect(p.locator('#stick')).toBeVisible()
    await touch.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
    await p.clock.fastForward(16)
    await expect(p.locator('#stick')).toBeHidden()
    await touch.detach()
  }
  for (let i = 0; i < 250 && !(await act(p, 'skipReturn').count()); i++) {
    if (await p.locator('body.flight-danger').count()) await p.keyboard.down('ArrowUp')
    else await p.keyboard.up('ArrowUp')
    await p.clock.fastForward(200)
  }
  await p.keyboard.up('ArrowUp')
  await expect(p.locator('.hud')).toContainText('1 / 8')
  await expect(act(p, 'skipReturn')).toBeVisible()
  await p.locator('#shell').focus()
  await p.keyboard.press('Enter')
  await expect(act(p, 'skipReturn')).toBeVisible()
  await tap(p, 'sightsee')
  // A requested switch takes effect at the next route connection.
  for (let i = 0; i < 100 && !(await act(p, 'returnNormally').count()); i++)
    await p.clock.fastForward(200)
  await expect(act(p, 'returnNormally')).toBeVisible()
  await tap(p, 'route')
  await expect(p.locator('.map')).toBeVisible()
  await tap(p, 'close')
  await tap(p, 'returnNormally')
  for (let i = 0; i < 200 && !(await act(p, 'sightsee').count()); i++)
    await p.clock.fastForward(200)
  await expect(act(p, 'sightsee')).toBeVisible()
  await tap(p, 'skipReturn')
  await expect(act(p, 'skipReturn')).toHaveCount(0)
  await p.clock.fastForward(16)
  await expect(p.locator('[data-panel=dispatch] .accepted-list li')).toHaveCount(1)
  await tap(p, 'loadOrders')
  await expect(p.locator('[data-panel=route] .stops li')).toHaveCount(1)
})

test('自動召喚から離陸をまたぐ7秒の描画中断では荷物と勤務時間を保つ', async ({ game }) => {
  await tap(game, 'start')
  await act(game, 'accept').nth(2).tap({ force: true })
  await tap(game, 'loadOrders')
  await traceStops(game)
  await tap(game, 'confirm')
  await game.clock.fastForward(7000)
  await expect(game.getByRole('dialog')).toContainText('画面の更新が途切れた')
  await expect(game.locator('[data-clock]')).toHaveText('06:00')
  await expect(game.locator('.cargo b')).toContainText('運搬中 1')
  await tap(game, 'resume')
  for (let i = 0; i < 21; i++) await game.clock.fastForward(200)
  await expect(game.locator('.flight-nav')).toBeVisible()
  await expect(game.locator('body')).not.toHaveClass(/flight-danger/)
})
