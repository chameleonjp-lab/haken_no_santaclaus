import { act, expect, tap, test } from './fixture'

test('T21 T23 T24 T28 languages, stored choices, private share and mobile controls', async ({
  game: p,
}) => {
  await p.locator('#name').fill('PrivateName')
  const link = new URL(
    (await p.getByTestId('share').getAttribute('href')) ?? '',
  )
  expect(link.searchParams.get('url')).toBe(
    'https://chameleonjp-lab.github.io/haken_no_santaclaus/',
  )
  expect(link.searchParams.get('hashtags')).toContain('派遣のサンタクロース')
  expect(link.toString()).not.toContain('PrivateName')
  await tap(p, 'lang')
  const langs = await act(p, 'language').evaluateAll((nodes) =>
    nodes.map((n) => n.getAttribute('data-value')!),
  )
  expect([...langs].sort()).toEqual([
    'de',
    'en',
    'es',
    'fr',
    'id',
    'it',
    'ja',
    'ko',
    'pt-BR',
    'ru',
    'th',
    'tr',
    'vi',
    'zh-Hans',
    'zh-Hant',
  ])
  for (const lang of langs) {
    await p
      .locator('[data-act="language"][data-value="' + lang + '"]')
      .tap({ force: true })
    await expect(p.locator('html')).toHaveAttribute('lang', lang)
    await tap(p, 'lang')
  }
  await tap(p, 'close')
  await tap(p, 'settings')
  await expect(p.locator('[data-setting="sound"]')).toBeChecked()
  await p.locator('[data-setting="sound"]').uncheck({ force: true })
  await tap(p, 'close')
  await p.reload()
  await expect(act(p, 'start')).toBeEnabled()
  await tap(p, 'settings')
  await expect(p.locator('[data-setting="sound"]')).not.toBeChecked()
  await tap(p, 'close')
  for (const size of [
    { width: 402, height: 700 },
    { width: 700, height: 402 },
  ]) {
    await p.setViewportSize(size)
    await tap(p, 'start')
    await expect(act(p, 'accept')).toHaveCount(3)
    for (const node of [...(await act(p, 'accept').all()), act(p, 'pause')]) {
      const box = await node.boundingBox()
      expect(box).toBeTruthy()
      expect(box!.width).toBeGreaterThanOrEqual(44)
      expect(box!.height).toBeGreaterThanOrEqual(44)
      expect(box!.x).toBeGreaterThanOrEqual(0)
      expect(box!.x + box!.width).toBeLessThanOrEqual(size.width + 1)
      expect(box!.y).toBeGreaterThanOrEqual(0)
      expect(box!.y + box!.height).toBeLessThanOrEqual(size.height + 1)
      const center = { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 }
      expect(
        await node.evaluate(
          (button, { x, y }) =>
            button.contains(document.elementFromPoint(x, y)),
          center,
        ),
      ).toBe(true)
    }
    await tap(p, 'pause')
    await tap(p, 'retire')
    await tap(p, 'retireNow')
    await expect(p.locator('.result-total')).toContainText('0')
    await tap(p, 'again')
  }
})

test('T05 T16 T22 stale offer, held key, pause and reload', async ({
  game: p,
}) => {
  await tap(p, 'start')
  const offer = act(p, 'accept').first(),
    old = await offer.getAttribute('data-order')
  const rect = (await offer.boundingBox())!
  await p.mouse.move(rect.x + 12, rect.y + 12)
  await p.mouse.down()
  await p.clock.fastForward(8050)
  await p.mouse.up()
  await expect(offer).not.toHaveAttribute('data-order', old!)
  await expect(act(p, 'pickup')).toHaveCount(0)
  await p.locator('#shell').focus()
  await p.keyboard.down('1')
  const next = await offer.getAttribute('data-order')
  await p.keyboard.down('1')
  await p.keyboard.up('1')
  await expect(offer).toHaveAttribute('data-order', next!)
  await tap(p, 'pause')
  const clock = await p.locator('[data-clock]').innerText()
  await p.clock.fastForward(10000)
  await expect(p.locator('[data-clock]')).toHaveText(clock)
  await tap(p, 'resume')
  await expect(act(p, 'pickup')).toBeVisible()
  await p.reload()
  await expect(act(p, 'start')).toBeEnabled()
})

test('T21 T31 six accepted parcels, scrollable stops and route ordering', async ({
  game: p,
}) => {
  await p
    .locator('[data-act="rental"][data-value="large"]')
    .tap({ force: true })
  await expect(act(p, 'start')).toBeEnabled()
  await tap(p, 'start')
  for (let i = 0; i < 6; i++) await tap(p, 'accept')
  for (const offer of await act(p, 'accept').all())
    await expect(offer).toBeDisabled()
  await tap(p, 'pickup')
  await expect(act(p, 'pickOrder')).toHaveCount(6)
  for (let i = 0; i < 6; i++) {
    const target = (await p.locator('.match-target').innerText())
      .replace(/^#\d+\s*/, '')
      .trim()
    await act(p, 'box').filter({ hasText: target }).tap({ force: true })
    await tap(p, 'receive')
  }
  await tap(p, 'route')
  const stops = p.locator('.stops li')
  expect(await stops.count()).toBeGreaterThanOrEqual(2)
  const house = await act(p, 'down').first().getAttribute('data-house')
  await act(p, 'down').first().tap({ force: true })
  await expect(act(p, 'up').nth(1)).toHaveAttribute('data-house', house!)
  await act(p, 'up').nth(1).tap({ force: true })
  await expect(act(p, 'down').first()).toHaveAttribute('data-house', house!)
  const last = act(p, 'up').last()
  await last.scrollIntoViewIfNeeded()
  const bounds = (await last.boundingBox())!
  expect(bounds.width).toBeGreaterThanOrEqual(44)
  expect(bounds.height).toBeGreaterThanOrEqual(44)
  await tap(p, 'confirm')
  await expect(act(p, 'summon')).toBeVisible()
})
