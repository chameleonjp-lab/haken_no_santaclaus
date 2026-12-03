import { act, expect, openGame, tap, test, traceStops } from './fixture'

declare global {
  interface Window {
    soundLog: { song: number; offset: number; starts: number; stops: number; tones: number }
  }
}

test('4場面で別の曲をループし、停止・消音・再開とボタン音を反映する', async ({ appPage: page }) => {
  // Observe real sources going to the audio graph, without a game-only test API.
  await page.addInitScript(() => {
    const log = { song: 0, offset: 0, starts: 0, stops: 0, tones: 0 }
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
    const tone = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (...args) {
      log.tones++
      return tone.apply(this, args)
    }
  })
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
  await song(34)
  const preparation = await state()
  await tap(page, 'accept')
  await tap(page, 'loadOrders')
  await tap(page, 'route')
  await traceStops(page)
  expect((await state()).starts).toBe(preparation.starts)
  await tap(page, 'confirm')
  await page.clock.fastForward(1100)
  await tap(page, 'board')
  for (let i = 0; i < 6; i++) await page.clock.fastForward(200)
  await song(27)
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
  await expect(act(page, 'start')).toBeEnabled()
})
