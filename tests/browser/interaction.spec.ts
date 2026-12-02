import { traceStops, act, expect, tap, test } from './fixture'

test('受取画面を操作中は背後の注文を受けない', async ({ game }) => {
  await tap(game, 'start')
  await tap(game, 'accept')
  await tap(game, 'pickup')
  const cargo = game.locator('.cargo b')
  const before = await cargo.innerText()
  const offers = await act(game, 'accept').evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute('data-order')),
  )
  // A tap on text, or a browser clearing focus, can leave the body focused.
  await game.locator('.match-target').tap()
  await game.evaluate(() => (document.activeElement as HTMLElement)?.blur())
  await game.keyboard.press('2')
  await expect(cargo).toHaveText(before)
  expect(await act(game, 'accept').evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute('data-order')),
  )).toEqual(offers)
  await game.keyboard.press('Tab')
  await expect(act(game, 'box').first()).toBeVisible()
  await expect(game.locator('.map')).toHaveCount(0)
})

test('注文の更新中も選択位置を保ち、閉じたら操作元に戻る', async ({ game }) => {
  await tap(game, 'settings')
  for (const size of [
    { width: 700, height: 402 },
    { width: 820, height: 1180 },
    { width: 402, height: 700 },
  ]) {
    await game.setViewportSize(size)
    await expect(game.locator('.key-settings')).toBeHidden()
    await expect(game.locator('[data-setting="low"]')).toBeVisible()
  }
  await tap(game, 'close')
  const help = act(game, 'help')
  await help.focus()
  await game.keyboard.press('Enter')
  await expect(act(game, 'close')).toBeFocused()
  await game.keyboard.press('Escape')
  await expect(help).toBeFocused()

  await tap(game, 'start')
  await tap(game, 'accept')
  await tap(game, 'pickup')
  const box = act(game, 'box').nth(1)
  await box.focus()
  const previous = await act(game, 'accept').first().getAttribute('data-order')
  await game.clock.fastForward(12500)
  await expect(act(game, 'accept').first()).not.toHaveAttribute('data-order', previous!)
  await expect(box).toBeFocused()
})

test.describe('横向きの低い画面', () => {
  test.use({ viewport: { width: 700, height: 402 }, hasTouch: false })

  test('長い設定は枠内でスクロールし、最後の操作と閉じるボタンに届く', async ({ game }) => {
    await act(game, 'settings').click()
    const dialog = game.getByRole('dialog')
    const box = (await dialog.boundingBox())!
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.y + box.height).toBeLessThanOrEqual(402)
    const last = act(game, 'bind').last()
    await last.scrollIntoViewIfNeeded()
    expect(await dialog.locator('.dialog-body').evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
    for (const button of [last, act(game, 'close')]) {
      expect(await button.evaluate((el) => {
        const r = el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
      })).toBe(true)
    }
    await act(game, 'close').click()
    await expect(dialog).toHaveCount(0)
  })
})

test('注文のヒント、満載時の通知、Enterでの受取と誤照合', async ({ game }) => {
  await act(game, 'rental').first().tap({ force: true })
  await expect(act(game, 'start')).toBeEnabled()
  await tap(game, 'start')
  await expect(game.locator('.first-order')).toContainText('注文の札')
  await tap(game, 'accept')
  await tap(game, 'accept')
  await game.clock.fastForward(12050)
  await expect(game.locator('[data-claimed]')).toBeEmpty()
  await expect(game.locator('#toast')).not.toContainText('ほかのサンタ')
  await tap(game, 'pickup')
  await expect(act(game, 'receive')).toBeFocused()
  await game.keyboard.press('Enter')
  await expect(act(game, 'pickOrder')).toHaveCount(1)
  await expect(act(game, 'receive')).toBeFocused()
  await game.keyboard.press('Enter') // Order 4 has a different first candidate.
  await expect(act(game, 'pickOrder')).toHaveCount(1)
  await expect(game.getByText('荷物が違います', { exact: true })).toBeVisible()
  await act(game, 'box').nth(1).tap({ force: true })
  await tap(game, 'receive')
  await tap(game, 'route')
  const line = game.locator('.map .planned-line')
  await expect(line).toHaveAttribute('points', '0,18')
  await traceStops(game)
  const plan = await line.getAttribute('points')
  await tap(game, 'clearTrace')
  await traceStops(game, true)
  await expect(line).not.toHaveAttribute('points', plan!)
  await expect(game.locator('.map-stop.traced .visit').filter({ hasText: /^1$/ })).toHaveCount(1)
})

test('正面からの接近と、進路変更後の予測を伝える', async ({ game }) => {
  await tap(game, 'start')
  await act(game, 'accept').nth(2).tap({ force: true })
  await tap(game, 'pickup')
  await tap(game, 'receive')
  await tap(game, 'route')
  await traceStops(game)
  await tap(game, 'confirm')
  await tap(game, 'summon')
  await game.clock.fastForward(1000)
  await tap(game, 'board')
  for (let i = 0; i < 35; i++) await game.clock.fastForward(200)
  await expect(game.locator('.warning')).toContainText('敵の接近方向 · 前方')
  await expect(game.locator('[data-danger]')).toContainText('前方に敵')
  await game.locator('#shell').focus()
  await game.keyboard.down('ArrowUp')
  for (let i = 0; i < 5; i++) await game.clock.fastForward(200)
  await game.keyboard.up('ArrowUp')
  await game.clock.fastForward(200)
  await expect(game.locator('[data-danger]')).toContainText('回避')
  await expect(game.locator('[data-strike]')).toHaveText('0.8s')
  for (let i = 0; i < 4; i++) await game.clock.fastForward(200)
  await expect(game.locator('.warning')).toHaveCount(0)
  await expect(game.locator('.cargo b')).toContainText('運搬中 1')
})

test('描いた曲がり角は案内だけに使い、指で機首を曲げる', async ({ game }) => {
  await game.setViewportSize({ width: 402, height: 700 })
  await tap(game, 'start')
  await tap(game, 'accept')
  await tap(game, 'pickup')
  await tap(game, 'receive')
  await tap(game, 'route')
  await expect(game.locator('.city-block')).toHaveCount(8)
  await expect(game.locator('.city-roof')).toHaveCount(200)
  const board = game.locator('[data-trace-board]')
  await board.scrollIntoViewIfNeeded()
  const path = await board.evaluate((el: SVGSVGElement) => {
    const target = el.querySelector<SVGCircleElement>('[data-map-house] circle')!
    return [[0, 18], [0, 43], [target.cx.baseVal.value, target.cy.baseVal.value]].map(([x,z]) => {
      const p = new DOMPoint(x,z).matrixTransform(el.getScreenCTM()!)
      return { x: p.x, y: p.y }
    })
  })
  await game.mouse.move(path[0].x, path[0].y)
  await game.mouse.down()
  await game.mouse.move(path[1].x, path[1].y)
  await game.mouse.up()
  await expect(act(game, 'confirm')).toBeDisabled()
  await game.mouse.click(path[2].x, path[2].y)
  await expect(board.locator('.planned-line')).toHaveAttribute('points', /0,18 0,4[23] -54,57/)
  await tap(game, 'confirm')
  await tap(game, 'summon')
  await game.clock.fastForward(1000)
  await tap(game, 'board')
  for (let i=0; i<19; i++) await game.clock.fastForward(200)
  const map = game.locator('.flight-nav')
  const pilot = map.locator('.map-pilot')
  const pose = () => pilot.evaluate(p => {
    const [x,z,bearing] = p.getAttribute('transform')!.match(/-?[\d.]+/g)!.map(Number)
    return { x,z,bearing }
  })
  const before = await pose()
  expect(before.z).toBeGreaterThan(43)
  expect(Math.abs(before.x)).toBeLessThan(2)
  expect(Math.abs(before.bearing)).toBeCloseTo(180, 0)
  await expect(map.locator('output')).toContainText(/\d+ m/)
  await expect(map.locator('[data-altitude]')).toHaveText('12.0 m')
  await game.mouse.move(98, 335)
  await game.mouse.down()
  await game.mouse.move(138, 335)
  for (let i=0; i<5; i++) await game.clock.fastForward(200)
  await game.mouse.up()
  await game.clock.fastForward(100)
  const steered = await pose()
  expect(steered.x).toBeLessThan(before.x - 4)
  expect(steered.bearing).toBeCloseTo(-90, 0)
  await expect(game.locator('#stick')).toBeHidden()
  await game.clock.fastForward(200)
  expect((await pose()).bearing).toBeCloseTo(steered.bearing, 3)
})
