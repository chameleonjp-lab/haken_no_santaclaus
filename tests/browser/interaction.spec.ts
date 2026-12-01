import { act, expect, tap, test } from './fixture'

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
