import { expectXPost, openPost } from './x-share'
import type { Page } from '@playwright/test'
import { createHash } from 'node:crypto'
import messages from '../../src/i18n/messages.json' with { type: 'json' }
import { traceStops, act, expect, tap, test } from './fixture'

const rankingUrl = (lang: string) => 'https://chameleonjp-lab.github.io/chameleonjp_lab/ranking.html?game=haken_no_santaclaus&lang=' + lang
const starts = (p: Page) => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('haken-no-santaclaus:v1:outbox/start/')))

test.describe('パソコンのX共有', () => {
  test.use({ hasTouch: false, viewport: { width: 1280, height: 800 } })

  test('ホームとスコア結果のXボタンが、画面に合う投稿文を別タブで開く', async ({ appPage: page }) => {
    const m = messages.en
    await page.goto('./?lang=en')
    await page.locator('#name').fill('PrivateName')
    const intro = m.title + '\n' + m.subtitle
    await expectXPost(page, m.share, intro, 'click')
    await act(page, 'chooseRental').click()
    await page.locator('[data-act=rental][data-value=large]').click()
    await expect(act(page, 'start')).toBeEnabled()
    await act(page, 'start').click()
    await act(page, 'close').click()
    await act(page, 'pause').click()
    await act(page, 'retire').click()
    await act(page, 'retireNow').click()
    await expect(page.locator('.result')).toBeVisible()
    await expectXPost(page, m.share, m.title + '\n' + m.score + ' 0 · ' + m.delivered + ' 0 · ' + m.large, 'click')
    await act(page, 'home').click()
    await expect(page.locator('.hero-copy h1')).toHaveText(m.title)
    await expectXPost(page, m.share, intro, 'click')
  })
})

test('home actions and one anonymous play per confirmed rental', async ({ appPage: p }) => {
  await p.goto('./')
  for (const viewport of [{ width: 700, height: 402 }, { width: 402, height: 700 }]) {
    await p.setViewportSize(viewport)
    await expect(p.getByRole('button', { name: 'Xにシェア' })).toBeInViewport({ ratio: 1 })
    await expectXPost(p, messages.ja.share, messages.ja.title + '\n' + messages.ja.subtitle)
  }
  await expect(p.locator('[data-lab-ranking]')).toHaveAttribute('href', rankingUrl('ja'))
  await expect(p.locator('[data-lab-ranking]')).toHaveAttribute('target', '_blank')
  await p.context().route(rankingUrl('ja'), route => route.fulfill({ contentType: 'text/html', body: 'ranking' }))
  const opened = p.context().waitForEvent('page')
  await p.locator('[data-lab-ranking]').tap()
  const ranking = await opened
  await expect(ranking).toHaveURL(rankingUrl('ja'))
  await ranking.close()
  expect(await starts(p)).toHaveLength(0)
  await tap(p, 'chooseRental')
  await act(p, 'rental').first().tap()
  await act(p, 'rental').last().tap()
  await expect(act(p, 'start')).toBeEnabled()
  expect(await starts(p)).toHaveLength(0)
  await act(p, 'start').evaluate(el => { (el as HTMLButtonElement).click(); (el as HTMLButtonElement).click() })
  await expect(act(p, 'accept')).toHaveCount(5)
  expect(await starts(p)).toHaveLength(1)
  await tap(p, 'close')
  await tap(p, 'pause')
  await tap(p, 'retire')
  await tap(p, 'retireNow')
  await tap(p, 'again')
  expect(await starts(p)).toHaveLength(1)
  async function receipts() {
    const keys = await starts(p)
    return p.evaluate(keys => keys.map(k => {
      const row = JSON.parse(localStorage.getItem(k)!)
      return { runId: row.runId, rental: row.rental, kind: row.kind }
    }), keys)
  }
  for (const [index, rental] of ['medium', 'small'].entries()) {
    await p.locator('[data-act="rental"][data-value="' + rental + '"]').tap()
    await expect(act(p, 'start')).toBeEnabled()
    expect(await starts(p)).toHaveLength(index + 1)
    await tap(p, 'start')
    await expect(act(p, 'accept')).toHaveCount(5)
    const rows = await receipts()
    expect(rows).toHaveLength(index + 2)
    expect(rows.map(row => row.kind).every(kind => kind === 'start')).toBe(true)
    expect(new Set(rows.map(row => row.runId)).size).toBe(index + 2)
    expect(rows.map(row => row.rental).sort()).toEqual(['large', ...['medium', 'small'].slice(0, index + 1)].sort())
    await tap(p, 'close')
    await tap(p, 'pause')
    await tap(p, 'retire')
    await tap(p, 'retireNow')
    await tap(p, 'again')
    expect(await starts(p)).toHaveLength(index + 2)
  }
})

test('legacy ranking bookmark opens the lab detail page', async ({ appPage: p }) => {
  await p.route(rankingUrl('fr'), route => route.fulfill({ contentType: 'text/html', body: 'ranking' }))
  await p.goto('./?lang=fr#ranking', { waitUntil: 'commit' })
  await expect(p).toHaveURL(rankingUrl('fr'))
})

test('T21 T23 T24 T28 languages, stored choices, private share and mobile controls', async ({
  game: p,
}) => {
  // The rental screen only chooses a reindeer. The name and sharing stay on the home screen.
  await expect(p.locator('#name')).toHaveCount(0)
  await expect(p.getByTestId('share')).toHaveCount(0)
  await expect(p.locator('[data-lab-ranking]')).toHaveCount(0)
  await tap(p, 'home')
  await expect(act(p, 'lang')).toContainText('言語')
  await p.locator('#name').fill('PrivateName')
  const link = await openPost(p)
  expect(link.searchParams.get('url')).toBe(
    'https://chameleonjp-lab.github.io/haken_no_santaclaus/',
  )
  const card = new URL((await p.locator('meta[property="og:image"]').getAttribute('content'))!)
  expect(card.origin).toBe(new URL(link.searchParams.get('url')!).origin)
  await expect(p.locator('meta[name="twitter:image"]')).toHaveAttribute('content', card.href)
  await expect(p.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image')
  const imagePath = card.pathname + card.search
  const asset = await p.request.get(new URL(imagePath, p.url()).href)
  expect(asset.ok()).toBe(true)
  expect(asset.headers()['content-type']).toContain('image/jpeg')
  expect(card.searchParams.get('v')).toBe(createHash('sha256').update(await asset.body()).digest('hex').slice(0, 12))
  const [width, height] = await p.evaluate(async path => {
    const photo = new Image()
    photo.src = path
    await photo.decode()
    return [photo.naturalWidth, photo.naturalHeight]
  }, imagePath)
  expect([width, height]).toEqual([1200, 600])
  await expect(p.locator('meta[property="og:image:width"]')).toHaveAttribute('content', String(width))
  await expect(p.locator('meta[property="og:image:height"]')).toHaveAttribute('content', String(height))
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
    await expect(p.locator('[data-lab-ranking]')).toHaveAttribute('href', rankingUrl(lang))
    await expect(p.locator('html')).toHaveAttribute('lang', lang)
    await tap(p, 'lang')
  }
  await tap(p, 'close')
  await tap(p, 'settings')
  await expect(p.locator('[data-setting="sound"]')).toBeChecked()
  await p.locator('[data-setting="sound"]').uncheck({ force: true })
  await tap(p, 'close')
  await p.reload()
  await tap(p, 'chooseRental')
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
    await expect(p.locator('.first-guide')).toHaveCount(size.width === 402 ? 1 : 0)
    await expect(act(p, 'accept')).toHaveCount(5)
    for (const node of [...(await act(p, 'accept').all()), act(p, 'refreshOffers')]) {
      // Every card must remain operable through the scrolling list.
      await node.scrollIntoViewIfNeeded()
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
    await tap(p, 'close')
    await tap(p, 'pause')
    await tap(p, 'retire')
    await tap(p, 'retireNow')
    await expect(p.locator('.result-total')).toContainText('0')
    await expect(p.locator('.award')).toHaveText(messages.th.awardRookie)
    const details = p.locator('.result-details')
    await expect(details).not.toHaveAttribute('open', '')
    await expect(p.locator('[data-lab-ranking]')).toHaveAttribute('href', rankingUrl('th'))
    await expect(p.getByTestId('share')).toBeInViewport({ ratio: 1 })
    const resultPost = await openPost(p)
    expect(resultPost.searchParams.get('text')).toContain(messages.th.score + ' 0')
    expect(resultPost.searchParams.get('text')).not.toContain('PrivateName')
    const replay = await act(p, 'again').boundingBox()
    expect(replay!.y + replay!.height).toBeLessThanOrEqual(size.height)
    await expect(details.locator('.points-ledger > div')).toHaveCount(5)
    expect(await act(p, 'again').boundingBox()).toEqual(replay)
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
  await p.clock.fastForward(14050)
  await p.mouse.up()
  await expect(offer).not.toHaveAttribute('data-order', old!)
  await expect(act(p, 'pickup')).toHaveCount(0)
  await act(p, 'refreshOffers').focus()
  await p.keyboard.down('1')
  await p.keyboard.down('1')
  await p.keyboard.up('1')
  await expect(p.locator('[data-panel=dispatch] .accepted-list li')).toHaveCount(1)
  await tap(p, 'loadOrders')
  await expect(p.locator('[data-panel=route] .stops li')).toHaveCount(1)
  await tap(p, 'close')
  await tap(p, 'pause')
  const clock = await p.locator('[data-clock]').innerText()
  await p.clock.fastForward(10000)
  await expect(p.locator('[data-clock]')).toHaveText(clock)
  await tap(p, 'resume')
  await expect(act(p, 'route')).toBeVisible()
  await p.reload()
  await tap(p, 'chooseRental')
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
  for (let i = 0; i < 6; i++) {
    await expect(p.locator('[data-panel=dispatch]')).toBeVisible()
    await tap(p, 'accept')
  }
  await expect(p.getByRole('dialog').locator('[data-act=dispatch]')).toHaveCount(0)
  await expect(p.locator('.cargo b')).toContainText(/6.*0/)
  const stops = p.locator('.stops li')
  expect(await stops.count()).toBeGreaterThanOrEqual(2)
  await expect(act(p, 'confirm')).toBeDisabled()
  await traceStops(p, true)
  const end = act(p, 'traceHouse').last()
  await expect(end).toHaveAttribute('aria-pressed', 'true')
  await tap(p, 'clearTrace')
  await expect(act(p, 'confirm')).toBeDisabled()
  await traceStops(p)
  const last = act(p, 'traceHouse').last()
  await last.scrollIntoViewIfNeeded()
  const bounds = (await last.boundingBox())!
  expect(bounds.width).toBeGreaterThanOrEqual(44)
  expect(bounds.height).toBeGreaterThanOrEqual(44)
  await tap(p, 'confirm')
  await p.clock.fastForward(1600)
  await expect(p.locator('.work-actions')).toContainText('乗車中')
})

test('短い横画面で内訳を開いても結果のボタン全体が画面内に残る', async ({ game }) => {
  await game.setViewportSize({ width: 568, height: 320 })
  await tap(game, 'start')
  await tap(game, 'close')
  await tap(game, 'pause')
  await tap(game, 'retire')
  await tap(game, 'retireNow')
  await tap(game, 'breakdown')
  await expect(game.locator('.result-details')).toHaveAttribute('open', '')
  for (const action of ['again', 'home']) {
    const box = await act(game, action).boundingBox()
    expect(box!.y + box!.height).toBeLessThanOrEqual(320)
  }
  await expect(game.getByTestId('share')).toBeInViewport({ ratio: 1 })
  await expect(game.locator('[data-lab-ranking]')).toBeInViewport({ ratio: 1 })
  const post = await openPost(game)
  expect(post.searchParams.get('text')).toContain(messages.ja.score + ' 0')
  expect(await game.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(320)
})

for (const viewport of [{ width: 402, height: 700 }, { width: 700, height: 402 }]) {
  test(`5画面で町が操作欄の後ろまで見える ${viewport.width}×${viewport.height}`, async ({ appPage: page }) => {
    await page.setViewportSize(viewport)
    await page.goto('./')
    const name = page.getByRole('textbox', { name: messages.ja.name })
    const checkScene = async () => {
      await page.clock.fastForward(150)
      const canvas = await page.locator('#scene').boundingBox()
      expect(canvas!.width).toBeGreaterThanOrEqual(viewport.width)
      expect(canvas!.height).toBeGreaterThanOrEqual(viewport.height)
      // Sample the margin alongside the controls. An opaque page or dialog
      // backdrop gives identical pixels even when the 3D town is rendering.
      const clip = { x: 2, y: Math.round(viewport.height * .7), width: 4, height: 30 }
      const visible = await page.screenshot({ clip })
      const covered = await page.screenshot({ clip, style: '#scene { visibility: hidden !important; }' })
      expect(visible.equals(covered)).toBe(false)
    }
    const checkName = async () => {
      await expect(name).toHaveAttribute('placeholder', messages.ja.name)
      const input = await name.boundingBox()
      const start = await page.locator('.start').boundingBox()
      expect(input!.x).toBe(start!.x)
      expect(input!.width).toBe(start!.width)
    }
    await checkName()
    await name.fill('ゆき')
    await act(page, 'chooseRental').tap()
    await expect(act(page, 'start')).toBeEnabled({ timeout: 20000 })
    await expect(name).toHaveCount(0)
    await checkScene()

    await act(page, 'home').tap()
    await expect(name).toHaveValue('ゆき')
    await expect(page.locator('.ticket')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await expect(page.locator('.ticket')).toHaveCSS('border-top-width', '0px')
    await expect(page.locator('.ticket')).toHaveCSS('box-shadow', 'none')
    await checkScene()
    await act(page, 'chooseRental').tap()
    await act(page, 'start').tap()
    await expect(page.locator('[data-panel="dispatch"]')).toBeVisible()
    await checkScene()
    await act(page, 'accept').first().tap()
    await act(page, 'loadOrders').tap()
    await expect(page.locator('[data-panel="route"]')).toBeVisible()
    await checkScene()
    await act(page, 'close').tap()
    await act(page, 'pause').tap()
    await act(page, 'retire').tap()
    await act(page, 'retireNow').tap()
    await expect(page.locator('.result')).toBeVisible()
    await checkScene()
  })
}

for (const [preferred, expected] of [
  [['zh-Hans-HK'], 'zh-Hans'],
  [['zh-TW'], 'zh-Hant'],
  [['zh-x-hant'], 'zh-Hans'],
  [['ptolemy', 'fr-CA'], 'fr'],
] as const) {
  test('初回表示の言語は明示文字体系と有効な言語タグを優先: ' + preferred.join(', '), async ({ page }) => {
    await page.addInitScript((languages) => {
      Object.defineProperty(navigator, 'languages', { get: () => languages })
    }, [...preferred])
    await page.goto('./')
    await expect(page.locator('html')).toHaveAttribute('lang', expected)
  })
}
