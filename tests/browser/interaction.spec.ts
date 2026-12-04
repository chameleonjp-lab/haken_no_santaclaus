import { devices } from '@playwright/test'
import { traceStops, act, expect, tap, test } from './fixture'

test('更新は空き注文だけを入れ替え、受注済みのプレゼントを保持する', async ({ game }) => {
  await tap(game, 'start')
  await expect(game.locator('#surface [data-act="accept"]')).toHaveCount(0)
  const route = game.getByRole('button', { name: 'ルートを描く' })
  await expect(route).toBeDisabled()
  const footer = (await game.locator('.dispatch-footer').boundingBox())!
  const button = (await route.boundingBox())!
  expect(footer.x + footer.width - button.x - button.width).toBeLessThan(18)
  const accepted = await game.locator('.dispatch-card h3').first().innerText()
  await tap(game, 'accept')
  await expect(game.locator('.accepted-list')).toContainText(accepted)
  await expect(route).toBeEnabled()
  const orders = () => act(game, 'accept').evaluateAll(nodes => nodes.map(n => n.getAttribute('data-order')))
  const before = await orders()
  await tap(game, 'refreshOffers')
  const after = await orders()
  expect(after.every(id => !before.includes(id))).toBe(true)
  // The greyed-out refresh button counts down the seconds until it can be pressed again.
  const refresh = act(game, 'refreshOffers')
  await game.clock.fastForward(100)
  await expect(refresh).toBeDisabled()
  await expect(refresh.locator('.cool-left')).toHaveText(/^3\s?秒$/)
  await game.clock.fastForward(1000)
  await expect(refresh.locator('.cool-left')).toHaveText(/^2\s?秒$/)
  await game.clock.fastForward(2000)
  await expect(refresh).toBeEnabled()
  await expect(refresh.locator('.cool-left')).toBeHidden()
  await expect(game.locator('.cargo b')).toContainText('運搬中 1')
  await tap(game, 'close')
  await expect(act(game, 'accept')).toHaveCount(0)
  await game.locator('#shell').focus()
  await game.keyboard.press('2')
  await tap(game, 'dispatch')
  await expect(game.locator('.cargo b')).toContainText('運搬中 1')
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
  await expect(game.locator('.help-steps h3')).toHaveText(['注文一覧', 'ルートを描く', '配達', '帰還'])
  await expect(game.locator('.help-steps')).toContainText('指を置い')
  await expect(game.getByRole('dialog')).not.toContainText(/キー|パソコン|←/)
  await game.keyboard.press('Escape')
  await expect(help).toBeFocused()

  await tap(game, 'start')
  await tap(game, 'accept')
  const refresh = act(game, 'refreshOffers')
  await refresh.focus()
  const previous = await act(game, 'accept').first().getAttribute('data-order')
  await game.clock.fastForward(18500)
  await expect(game.getByRole('dialog').locator('[data-claimed]')).toHaveText('ほかのサンタが受注しました')
  await expect(act(game, 'accept').first()).not.toHaveAttribute('data-order', previous!)
  await expect(refresh).toBeFocused()
  await tap(game, 'close')
  await expect(game.locator('[data-claimed]')).toHaveCount(0)
  await tap(game, 'dispatch')
  await expect(game.locator('[data-claimed]')).toBeEmpty()
})

test.describe('スマホにマウスを接続した場合', () => {
  test.use({ userAgent: devices['iPhone 13'].userAgent, hasTouch: false })

  test('遊び方には指の操作を載せ、設定には操縦キーを出さない', async ({ appPage: page }) => {
    await page.goto('./')
    expect(await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)).toBe(true)
    await act(page, 'help').click()
    await expect(page.locator('.help-steps')).toContainText('指を置い')
    await expect(page.locator('.help-steps')).not.toContainText('←')
    await act(page, 'close').click()
    await act(page, 'settings').click()
    await expect(page.locator('.key-settings')).toHaveCount(0)
    await expect(page.locator('[data-setting="sound"]')).toBeVisible()
  })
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

test('満載で受注を止め、受け取った荷物をまとめて積み込む', async ({ game }) => {
  await act(game, 'rental').first().tap({ force: true })
  await expect(act(game, 'start')).toBeEnabled()
  await tap(game, 'start')
  await tap(game, 'accept')
  await expect(game.locator('[data-panel=dispatch]')).toBeVisible()
  await tap(game, 'accept')
  await expect(game.getByRole('dialog').locator('[data-act=dispatch]')).toHaveCount(0)
  await expect(game.locator('.cargo b')).toContainText('運搬中 2')
  const line = game.locator('.map .planned-line')
  await expect(line).toHaveAttribute('points', '0,18')
  await traceStops(game)
  const plan = await line.getAttribute('points')
  await tap(game, 'clearTrace')
  await traceStops(game, true)
  await expect(line).not.toHaveAttribute('points', plan!)
  await expect(game.locator('.map-stop.traced .visit').filter({ hasText: /^1$/ })).toHaveCount(1)
})

test('敵が当たる間は画面の縁だけが赤くなり、高度を変えると消える', async ({ game }) => {
  await tap(game, 'start')
  await expect(game.locator('.first-guide')).toContainText('受注')
  await act(game, 'accept').nth(2).tap({ force: true })
  await tap(game, 'loadOrders')
  await expect(game.locator('[data-panel=route]')).toBeVisible()
  await expect(game.locator('.first-guide')).toContainText('線を引い')
  await traceStops(game)
  await tap(game, 'confirm')
  await game.clock.fastForward(3000)
  for (let i = 0; i < 6; i++) await game.clock.fastForward(200)
  await expect(game.locator('.first-guide')).toContainText('指を置い')
  for (let i = 0; i < 20; i++) await game.clock.fastForward(200)
  await expect(game.locator('body')).toHaveClass(/flight-danger/)
  const edge = () => game.evaluate(() => getComputedStyle(document.body, '::after').borderTopColor)
  expect(await edge()).toBe('rgb(220, 51, 69)')
  await expect(game.locator('#surface')).not.toContainText('敵接近')
  await expect(game.locator('.drive-help')).not.toContainText(/キー|←/)
  await tap(game, 'dispatch')
  await game.clock.fastForward(16)
  await expect(game.getByRole('dialog')).not.toContainText('敵接近')
  expect(await edge()).toBe('rgb(220, 51, 69)')
  await tap(game, 'close')
  await game.clock.fastForward(16)
  await expect(game.getByRole('dialog')).toHaveCount(0)
  await game.locator('#shell').focus()
  await game.keyboard.down('ArrowUp')
  for (let i = 0; i < 5; i++) await game.clock.fastForward(200)
  await game.keyboard.up('ArrowUp')
  await game.clock.fastForward(200)
  await expect(game.locator('body')).not.toHaveClass(/flight-danger/)
  expect(await game.evaluate(() => getComputedStyle(document.body, '::after').content)).toBe('none')
  // In flight the corner cargo panel is gone. The boxes on the sleigh show the load.
  await expect(game.locator('.cargo')).toHaveCount(0)
})

test('描いた曲がり角は案内だけに使い、指で機首を曲げる', async ({ game }) => {
  await game.setViewportSize({ width: 402, height: 700 })
  await tap(game, 'start')
  await tap(game, 'accept')
  await tap(game, 'loadOrders')
  await expect(game.locator('[data-panel=route]')).toBeVisible()
  await expect(game.locator('.city-block')).toHaveCount(8)
  await expect(game.locator('.city-roof')).toHaveCount(200)
  const board = game.locator('[data-trace-board]')
  await board.scrollIntoViewIfNeeded()
  const path = await board.evaluate((el: SVGSVGElement) => {
    const target = el.querySelector<SVGCircleElement>('[data-map-house] circle')!
    return [[0, 18], [0, 33], [target.cx.baseVal.value, target.cy.baseVal.value]].map(([x,z]) => {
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
  await expect(board.locator('.planned-line')).toHaveAttribute('points', /0,18 0,3[234] -54,57/)
  await tap(game, 'confirm')
  await game.clock.fastForward(3000)
  for (let i=0; i<15; i++) await game.clock.fastForward(200)
  const map = game.locator('.flight-nav')
  const pilot = map.locator('.map-pilot')
  const pose = () => pilot.evaluate(p => {
    const [x,z,bearing] = p.getAttribute('transform')!.match(/-?[\d.]+/g)!.map(Number)
    return { x,z,bearing }
  })
  const before = await pose()
  expect(before.z).toBeGreaterThan(33)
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

test('追加受注した配達先は、描き終えたルートの続きに足せる', async ({ game }) => {
  await tap(game, 'start')
  await tap(game, 'accept')
  await tap(game, 'loadOrders')
  await traceStops(game)
  const line = game.locator('[data-trace-board] .planned-line')
  const original = await line.getAttribute('points')
  await game.getByRole('dialog').locator('[data-act=dispatch]').tap()
  await act(game, 'accept').nth(1).tap({ force: true })
  await tap(game, 'loadOrders')
  await expect(line).toHaveAttribute('points', original!)
  await expect(act(game, 'confirm')).toBeDisabled()
  await game.locator('[data-act=traceHouse][aria-pressed=false]').tap()
  await expect(act(game, 'confirm')).toBeEnabled()
  expect((await line.getAttribute('points'))!.startsWith(original + ' ')).toBe(true)
})

test('5件のエリア色を受注後も保ち、経路選択では建物番号だけで順番を決められる', async ({ game }) => {
  await tap(game, 'start')
  const badges = game.locator('.dispatch-card .area-badge')
  await expect(badges).toHaveCount(5)
  await expect(act(game, 'accept').nth(4)).toBeInViewport({ ratio: 1 })
  const colors = new Map<string, string>()
  for (let refresh = 0; colors.size < 8 && refresh < 20; refresh++) {
    for (const [area, color] of await badges.evaluateAll(nodes => nodes.map(el =>
      [el.textContent![0], getComputedStyle(el).backgroundColor]))) {
      if (colors.has(area)) expect(color).toBe(colors.get(area))
      else colors.set(area, color)
    }
    if (colors.size < 8) {
      await game.clock.fastForward(3000)
      await tap(game, 'refreshOffers')
    }
  }
  expect(new Set(colors.values()).size).toBe(8)
  const selected = []
  for (const key of [5, 4]) {
    selected.push(await badges.nth(key - 1).innerText())
    await game.keyboard.press(String(key))
  }
  const accepted = game.locator('.accepted-list .area-badge')
  await expect(accepted).toHaveText(selected)
  await game.clock.fastForward(3000)
  await tap(game, 'refreshOffers')
  await expect(accepted).toHaveText(selected)
  await tap(game, 'loadOrders')
  const map = game.locator('[data-trace-board]')
  for (const address of selected) {
    const district = map.locator(`.city-block[data-area="${address[0]}"]`)
    expect(await district.evaluate(el => getComputedStyle(el).fill)).toBe(colors.get(address[0]))
  }
  await expect(game.locator('.stops li')).toHaveText(selected)
  for (const address of [...selected].reverse())
    await game.locator(`[data-act="traceHouse"][data-house="${address}"]`).tap()
  await expect(act(game, 'confirm')).toBeEnabled()
})

test.describe('更新前から数字キーを変更していたパソコン', () => {
  test.use({ hasTouch: false })
  test('4を使う以前の操作を保ち、4件目の受注をテンキーに割り当てる', async ({ appPage }) => {
    await appPage.addInitScript(() => localStorage.setItem('haken-no-santaclaus:v1:prefs',
      JSON.stringify({ keys: { up: 'Digit4' } })))
    await appPage.goto('./')
    await act(appPage, 'chooseRental').click()
    await expect(act(appPage, 'start')).toBeEnabled()
    await act(appPage, 'start').click()
    await appPage.keyboard.press('4')
    await expect(appPage.locator('.accepted-list li')).toHaveCount(0)
    const fourth = await appPage.locator('.dispatch-card .area-badge').nth(3).innerText()
    await appPage.keyboard.press('Numpad4')
    await expect(appPage.locator('.accepted-list .area-badge')).toHaveText(fourth)
  })
})

for (const [width, height] of [[1366, 640], [1024, 600]]) {
  test.describe(`低いパソコン画面 ${width}×${height}`, () => {
    test.use({ hasTouch: false, viewport: { width, height } })
    test('ルートを描いた後の出発ボタンが画面の中にあり、押せる', async ({ game }) => {
      await act(game, 'start').click()
      for (let i = 0; i < 3; i++) await act(game, 'accept').first().click()
      await act(game, 'loadOrders').click()
      await traceStops(game)
      const start = act(game, 'confirm')
      const box = (await start.boundingBox())!
      expect(box.y + box.height).toBeLessThanOrEqual(height)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
      await start.click()
      await expect(game.locator('[data-panel=route]')).toHaveCount(0)
    })
  })
}

test.describe('320px幅で長い言語の注文一覧', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true })
  for (const lang of ['de', 'ru', 'fr', 'ko']) {
    test(`${lang}: 題名・更新・閉じると待ち秒数の札が重ならない`, async ({ appPage: p }) => {
      await p.goto('./?lang=' + lang)
      await act(p, 'chooseRental').click({ force: true })
      await expect(act(p, 'start')).toBeEnabled({ timeout: 20000 })
      await tap(p, 'start')
      await tap(p, 'refreshOffers')
      await p.clock.fastForward(100)
      const header = p.locator('[data-panel=dispatch] header')
      const box = async (q: string) => (await header.locator(q).boundingBox())!
      const [title, refresh, close, badge] = await Promise.all(['h2', '[data-act=refreshOffers]', '[data-act=close]', '.cool-left'].map(box))
      expect(title.x + title.width).toBeLessThanOrEqual(refresh.x + 1)
      expect(refresh.x + refresh.width).toBeLessThanOrEqual(close.x + 1)
      expect(badge.x + badge.width).toBeLessThanOrEqual(close.x + 1)
      expect(await header.evaluate(h => h.scrollWidth <= h.clientWidth)).toBe(true)
    })
  }
})

test.describe('日本語の改行', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })
  test('文章は文節の切れ目だけで折り返し、ボタンの名前と中央のカードは崩さない', async ({ game }) => {
    await tap(game, 'start')
    // Sentences get break points between phrases only; button names stay whole.
    const hint = game.locator('[data-panel=dispatch] .first-guide, [data-panel=dispatch] p').first()
    await expect(hint.locator('wbr').first()).toBeAttached()
    expect(await hint.evaluate(p => p.innerHTML.split('<wbr>').every(part => !/^[ぁ-ん、。」』）]/.test(part)))).toBe(true)
    await expect(game.getByRole('button', { name: 'ルートを描く', exact: true })).toBeVisible()
    // The quota card grows to its text instead of stopping at half the screen.
    const lines = await game.evaluate(() => {
      const pop = document.querySelector<HTMLElement>('#pop')!
      pop.dataset.kind = 'quota'
      pop.innerHTML = '<b>★ ノルマ達成 ★</b><small>ここからは全部ボーナス</small>'
      return [...pop.children].map(el => {
        const r = el.getBoundingClientRect()
        return Math.round(r.height / parseFloat(getComputedStyle(el).lineHeight || '1'))
      })
    })
    expect(lines).toEqual([1, 1])
  })
})
