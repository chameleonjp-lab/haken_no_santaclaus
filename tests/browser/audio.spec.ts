import type { Page } from '@playwright/test'
import { act, expect, openGame, tap, test, traceStops } from './fixture'

declare global {
  interface Window {
    soundLog: { song: number; offset: number; starts: number; stops: number; tones: number; fanfares: number }
  }
}

async function observeAudio(page: Page) {
  // Observe real sources going to the audio graph, without a game-only test API.
  await page.addInitScript(() => {
    const log = { song: 0, offset: 0, starts: 0, stops: 0, tones: 0, fanfares: 0 }
    Object.assign(window, { soundLog: log })
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop && this.buffer) {
        log.song = Math.round(this.buffer.duration)
        log.offset = args[1] ?? 0
        log.starts++
      }
      return start.apply(this, args)
    }
    const stop = AudioBufferSourceNode.prototype.stop
    AudioBufferSourceNode.prototype.stop = function (...args) {
      if (this.loop) log.stops++
      return stop.apply(this, args)
    }
    const schedule = AudioParam.prototype.setValueAtTime
    AudioParam.prototype.setValueAtTime = function (value, time) {
      if (value === 2093) log.fanfares++
      return schedule.call(this, value, time)
    }
    const tone = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (...args) {
      log.tones++
      return tone.apply(this, args)
    }
  })
}

test('勤務中は指定の曲を続けて流し、停止・消音・再開とボタン音を反映する', async ({ appPage: page }) => {
  await observeAudio(page)
  const state = () => page.evaluate(() => window.soundLog)
  const song = (seconds: number) => expect.poll(async () => (await state()).song).toBe(seconds)
  await openGame(page)
  await tap(page, 'settings')
  await song(33)
  const before = await state()
  await page.locator('[data-setting="sound"]').uncheck()
  await tap(page, 'close')
  await tap(page, 'settings')
  expect((await state()).stops).toBe(before.stops + 1)
  expect((await state()).tones).toBe(before.tones)
  await page.locator('[data-setting="sound"]').check()
  await expect.poll(async () => (await state()).starts).toBe(before.starts + 1)
  await tap(page, 'close')
  expect((await state()).tones).toBeGreaterThan(before.tones)
  await tap(page, 'start')
  await song(85)
  const preparation = await state()
  await tap(page, 'accept')
  await tap(page, 'loadOrders')
  await expect(page.locator('[data-panel=route]')).toBeVisible()
  await traceStops(page)
  expect((await state()).starts).toBe(preparation.starts)
  await tap(page, 'confirm')
  await page.clock.fastForward(3100)
  for (let i = 0; i < 6; i++) await page.clock.fastForward(200)
  await song(85)
  expect((await state()).starts).toBe(preparation.starts)
  const flightAudio = await state()
  await page.keyboard.down('ArrowRight')
  await page.clock.fastForward(50)
  await page.keyboard.up('ArrowRight')
  await page.clock.fastForward(50)
  expect((await state()).tones).toBeGreaterThan(flightAudio.tones)
  await tap(page, 'pause')
  const paused = await state()
  expect(paused.stops).toBe(paused.starts)
  await tap(page, 'resume')
  await expect.poll(async () => (await state()).starts).toBe(paused.starts + 1)
  expect((await state()).offset).toBeGreaterThan(0)
  await tap(page, 'pause')
  await tap(page, 'retire')
  await tap(page, 'retireNow')
  await song(38)
  await tap(page, 'home')
  await song(33)
  await expect(act(page, 'chooseRental')).toBeEnabled()
})

for (const fault of ['broken audio', 'network failure'] as const) {
  test('ホームの曲が無操作で回復する ' + fault, async ({ appPage: page }) => {
    await observeAudio(page)
    let available = false
    let recoveries = 0
    await page.route('**/audio/home.mp3', async route => {
      if (available) {
        recoveries++
        return route.continue()
      }
      if (fault === 'network failure') return route.abort()
      await route.fulfill({ contentType: 'audio/mpeg', body: 'broken' })
    })
    await openGame(page)
    await tap(page, 'settings')
    available = true
    await expect.poll(async () => {
      await page.clock.fastForward(3100)
      return page.evaluate(() => window.soundLog.song)
    }).toBe(33)
    expect(recoveries).toBe(1)
  })
}

test('消音中に遅れて届いた曲は再生せず、音を戻すと一度だけ流れる', async ({ appPage: page }) => {
  await observeAudio(page)
  let complete!: () => void
  const gate = new Promise<void>(resolve => { complete = resolve })
  let requested = 0
  await page.route('**/audio/home.mp3', async route => {
    requested++
    await gate
    await route.continue()
  })
  await openGame(page)
  await tap(page, 'settings')
  await expect.poll(() => requested).toBe(1)
  const sound = page.locator('[data-setting="sound"]')
  await sound.uncheck()
  const received = page.waitForResponse('**/audio/home.mp3')
  complete()
  await (await received).finished()
  await page.clock.fastForward(8000)
  expect(await page.evaluate(() => window.soundLog.starts)).toBe(0)
  await sound.check()
  await expect.poll(() => page.evaluate(() => window.soundLog.starts)).toBe(1)
  expect(requested).toBe(1)
})

test('初記録にファンファーレを鳴らし、内訳の開閉と同点の再戦では繰り返さない', async ({ appPage: page }) => {
  await observeAudio(page)
  await openGame(page)
  for (let run = 0; run < 2; run++) {
    await tap(page, 'start')
    await tap(page, 'close')
    await tap(page, 'pause')
    await tap(page, 'retire')
    await tap(page, 'retireNow')
    const actions = page.locator('.result-actions')
    // The two image-sharing fallback controls must not count before sharing is requested.
    await expect(actions.locator('button:visible, a:visible')).toHaveCount(5)
    await expect(page.locator('.result-details')).not.toHaveAttribute('open', '')
    await tap(page, 'breakdown')
    await expect(page.locator('.ledger')).toBeVisible()
    expect(await page.evaluate(() => window.soundLog.fanfares)).toBe(1)
    await tap(page, 'again')
  }
})
