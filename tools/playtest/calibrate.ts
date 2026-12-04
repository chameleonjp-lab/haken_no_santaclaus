// Measure score bands for the award thresholds with three player styles on many order streams.
// Every action uses the same commands as the game screen. Reaction times are optimistic, not human measurements.
import { fileURLToPath } from 'node:url'
import { DEPOT, HOUSE_BY_ID } from '../../src/content/town'
import { REFRESH_COOLDOWN } from '../../src/domain/rules'
import {
  advanceTo, applyCommand, createReadyState, startRun,
  type CommandBody, type ReindeerType, type RunState, type SlotIndex,
} from '../../src/domain/game'
import { plotStops, stick } from './shift'

export type Style = 'casual' | 'skilled' | 'grinder'
const distance = (id: string) => {
  const h = HOUSE_BY_ID.get(id)!
  return Math.hypot(h.x - DEPOT.x, h.z - DEPOT.z)
}

// overhead: seconds a person spends reading the board and drawing the route before each takeoff.
export function play(style: Style, rental: ReindeerType, seed: number, hold = 1.6, overhead = style === 'casual' ? 15 : 7, calm = false) {
  const s = createReadyState()
  startRun(s, 'cal', rental, { scene: true, input: true, content: true }, seed, calm)
  // Enemies seen on each sortie, to check the calm first sortie.
  const enemies: number[] = []
  let seq = 0
  const send = (body: CommandBody) => applyCommand(s, { ...body, runId: 'cal', id: String(++seq), at: s.now })
  const step = (seconds: number) => advanceTo(s, s.now + seconds)
  // Casual players take orders as they come, skilled ones pick the nearest shown,
  // and grinders refresh whenever allowed until a roof near the depot appears.
  const limit = style === 'grinder' ? 60 : style === 'skilled' ? 110 : Infinity
  while (s.phase === 'active') {
    const orders: string[] = []
    const started = s.now
    while (orders.length < s.rental.capacity && s.phase === 'active') {
      step(style === 'casual' ? 1.2 : 0.8)
      const shown = s.offers.flatMap((o, i) => o ? [{ o, i }] : [])
        .sort((a, b) => distance(a.o.houseId) - distance(b.o.houseId))
      const pick = style === 'casual' ? shown[0] : shown.find(x => distance(x.o.houseId) <= limit)
      // Do not stall forever after the first takeoff: settle for the best order after a while.
      const patience = s.firstDepartureAt === null ? (style === 'grinder' ? 120 : 20) : style === 'grinder' ? 18 : 8
      const chosen = pick ?? (s.now - started > patience ? shown[0] : undefined)
      if (chosen) {
        send({ type: 'acceptOffer', payload: { slotIndex: chosen.i as SlotIndex, orderId: chosen.o.orderId } })
        orders.push(chosen.o.orderId)
      } else if (s.now >= s.refreshReadyAt) send({ type: 'refreshOffers' })
      else step(Math.max(0, s.refreshReadyAt - s.now))
    }
    for (const orderId of orders) {
      step(style === 'casual' ? 1.5 : 0.6)
      if (s.phase !== 'active') break
      send({ type: 'receiveParcel', payload: { orderId } })
    }
    step(overhead)
    if (s.phase !== 'active') break
    send({ type: 'setTrace', payload: { points: plotStops(s, style !== 'casual'), routeVersion: s.route.version } })
    send({ type: 'confirmRoute', payload: { routeVersion: s.route.version } })
    send({ type: 'board', payload: { routeVersion: s.route.version } })
    while (s.phase === 'active' && s.vehicle.completesAt !== null && !s.vehicle.flight) step(s.vehicle.completesAt - s.now)
    enemies.push(0)
    while (s.phase === 'active' && s.vehicle.phase !== 'warehouse') {
      if (s.attacks.active.length) enemies[enemies.length - 1]++
      const dt = 0.1
      if (s.vehicle.flight?.mode === 'delivery') send({ type: 'setEvasion', payload: stick(s, hold, dt) })
      else if (s.vehicle.flight && style !== 'casual') send({ type: 'skipReturn', payload: { routeVersion: s.route.version } })
      step(dt)
    }
  }
  return { delivered: s.result!.delivered, thefts: s.result!.thefts.length, score: s.result!.finalScore, receipts: s.receipts, rental, enemies }
}

export function bands(seeds = 24) {
  const out: Record<string, number[]> = {}
  for (const style of ['casual', 'skilled', 'grinder'] as const)
    for (const rental of ['small', 'medium', 'large'] as const) {
      const scores: number[] = []
      for (let i = 0; i < seeds; i++) scores.push(play(style, rental, 1000 + i * 7919).score)
      out[style + '/' + rental] = scores.sort((a, b) => a - b)
    }
  return out
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const pct = (xs: number[], p: number) => xs[Math.min(xs.length - 1, Math.floor(p * xs.length))]
  console.log('refresh cooldown', REFRESH_COOLDOWN, 's')
  for (const [key, xs] of Object.entries(bands(Number(process.argv[2] ?? 24))))
    console.log(key.padEnd(16), 'min', xs[0], 'median', pct(xs, .5), 'p90', pct(xs, .9), 'max', xs.at(-1))
}
