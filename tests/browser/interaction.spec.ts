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
