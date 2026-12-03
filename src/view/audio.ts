import type { Effect, RunState } from '../domain/types'

export type Track = 'home' | 'workshop' | 'flight' | 'results'
export function musicFor(s: RunState): Track {
  if (s.phase === 'ready') return 'home'
  if (s.phase === 'finished') return 'results'
  // Keep the flight arrangement on the empty return leg and during landing.
  return s.vehicle.phase === 'flying' || s.vehicle.phase === 'landing' ? 'flight' : 'workshop'
}

type Voice = 'bell' | 'wood' | 'soft' | 'reed'
type Cue = readonly [Voice, number[], number, number]
const cues = {
  tap: ['wood', [710], .06, .06],
  open: ['soft', [540, 720], .058, .11],
  close: ['soft', [720, 540], .055, .10],
  switch: ['wood', [635, 850], .048, .09],
  refresh: ['bell', [586, 740, 880], .042, .12],
  accept: ['bell', [659, 988], .082, .19],
  load: ['wood', [165, 233, 510], .09, .14],
  wrap: ['wood', [1130, 1460, 970], .025, .035],
  stamp: ['wood', [170, 96], .023, .065],
  stow: ['wood', [138, 220], .06, .09],
  hooves: ['wood', [166, 205, 144], .09, .09],
  trace: ['wood', [1080], .04, .04],
  waypoint: ['bell', [784, 1047], .052, .14],
  confirm: ['bell', [523, 659, 784], .075, .19],
  summon: ['soft', [659, 880, 1175], .085, .17],
  board: ['wood', [190, 290], .11, .12],
  takeoff: ['soft', [392, 494, 659, 880], .068, .18],
  land: ['wood', [294, 196], .095, .16],
  left: ['soft', [466, 392], .045, .08],
  right: ['soft', [523, 622], .045, .08],
  up: ['soft', [554, 740], .055, .11],
  down: ['soft', [622, 415], .055, .11],
  center: ['wood', [440], .05, .07],
  started: ['bell', [392, 523, 659], .105, .3],
  attackWarning: ['reed', [370, 311, 370], .12, .18],
  lunge: ['reed', [349, 220], .065, .1],
  dodged: ['soft', [523, 784], .075, .13],
  delivered: ['bell', [659, 988, 1319], .085, .34],
  accident: ['wood', [147, 98, 73], .07, .19],
  stolen: ['reed', [330, 247, 165], .11, .17],
  quotaReached: ['bell', [523, 659, 784, 1047], .115, .32],
  cargoEmpty: ['soft', [587, 440], .105, .19],
  returnSkipped: ['soft', [784, 587, 392], .065, .14],
  finished: ['bell', [784, 988, 1175, 1568], .11, .34],
} satisfies Record<string, Cue>
type CueName = keyof typeof cues
const actionCues: Record<string, CueName> = {
  lang:'open', language:'switch', settings:'open', help:'open', rank:'open', dispatch:'open', route:'open',
  close:'close', pause:'close', resume:'open', rental:'switch', refreshOffers:'refresh', accept:'accept',
  loadOrders:'load', pickup:'load', confirm:'confirm', board:'board', traceHouse:'waypoint',
  toggleMap:'switch', clearTrace:'close', backToWarehouse:'close', bind:'open', next:'open', prev:'close',
  retire:'close', cancelRetire:'open', again:'open', home:'open', sightsee:'switch', returnNormally:'switch',
  retry:'refresh', retryRanks:'refresh', share:'open',
}
const levels: Record<Track, number> = { home: .64, workshop: .33, flight: .30, results: .65 }

export class Bells {
  private ctx?: AudioContext
  private output?: GainNode
  private enabled = false
  private visible = true
  private paused = false
  private track: Track = 'home'
  private offset = 0
  private startedAt = 0
  private source?: AudioBufferSourceNode
  private musicGain?: GainNode
  private compressed = new Map<Track, Promise<ArrayBuffer>>()
  // Retain only the current decoded song on mobile.
  private decoded?: Promise<AudioBuffer>
  private generation = 0
  private starting = false
  private retryTimer?: number
  private retries = 0
  private effects = new Set<OscillatorNode>()
  private pendingCue?: { name: CueName; at: number }
  private lastCue: Partial<Record<CueName, number>> = {}

  private bytes(track: Track) {
    let data = this.compressed.get(track)
    if (!data) {
      data = fetch(new URL('audio/' + track + '.mp3', document.baseURI)).then(response => {
        if (!response.ok) throw Error('Audio unavailable')
        return response.arrayBuffer()
      }).catch(error => {
        this.compressed.delete(track)
        throw error
      })
      this.compressed.set(track, data)
    }
    return data
  }

  setEnabled(on: boolean) {
    if (this.enabled === on) return
    this.enabled = on
    if (!on) {
      this.stopMusic()
      this.quiet()
      return
    }
    // Compressed copies make later scene changes available offline.
    for (const track of Object.keys(levels) as Track[]) void this.bytes(track).catch(() => {})
    this.unlock()
  }

  unlock() {
    if (!this.enabled || !this.visible) return
    try {
      if (!this.ctx) {
        this.ctx = new AudioContext()
        this.output = this.ctx.createGain()
        this.output.connect(this.ctx.destination)
        this.ctx.onstatechange = () => {
          if (this.ctx?.state === 'running') {
            this.startMusic()
            const cue = this.pendingCue
            this.pendingCue = undefined
            if (cue && performance.now() - cue.at < 350) this.ring(cue.name)
          }
        }
      }
      if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {})
      else this.startMusic()
    } catch { /* Gameplay also works without an audio device. */ }
  }

  setVisible(visible: boolean) {
    if (this.visible === visible) return
    this.visible = visible
    if (!visible) {
      this.stopMusic()
      this.quiet()
    } else this.unlock()
  }

  scene(track: Track, paused: boolean) {
    if (track === this.track && paused === this.paused) return
    this.stopMusic()
    if (paused) this.quiet()
    if (track !== this.track) {
      this.offset = 0
      this.decoded = undefined
    }
    this.track = track
    this.paused = paused
    this.startMusic()
  }

  private stopMusic() {
    window.clearTimeout(this.retryTimer)
    this.retryTimer = undefined
    this.retries = 0
    ++this.generation
    this.starting = false
    if (!this.source || !this.ctx) return
    this.offset = (this.ctx.currentTime - this.startedAt) % this.source.buffer!.duration
    const end = this.ctx.currentTime + .025
    this.musicGain!.gain.cancelScheduledValues(this.ctx.currentTime)
    this.musicGain!.gain.setTargetAtTime(0, this.ctx.currentTime, .005)
    this.source.stop(end)
    this.source = undefined
  }

  private startMusic() {
    const ctx = this.ctx
    if (!ctx || ctx.state !== 'running' || !this.enabled || !this.visible || this.paused || this.source || this.starting || this.retryTimer !== undefined) return
    const track = this.track, token = this.generation
    this.starting = true
    if (!this.decoded) {
      const bytes = this.bytes(track)
      this.decoded = bytes.then(data => ctx.decodeAudioData(data.slice(0))).catch(error => {
        if (this.compressed.get(track) === bytes) this.compressed.delete(track)
        throw error
      })
    }
    const pending = this.decoded
    void pending.then(buffer => {
      if (token !== this.generation || ctx.state !== 'running') return
      const src = ctx.createBufferSource(), gain = ctx.createGain()
      src.buffer = buffer
      src.loop = true
      gain.gain.setValueAtTime(0, ctx.currentTime)
      gain.gain.linearRampToValueAtTime(levels[track], ctx.currentTime + .12)
      src.connect(gain).connect(this.output!)
      src.onended = () => { src.disconnect(); gain.disconnect() }
      src.start(0, this.offset)
      this.startedAt = ctx.currentTime - this.offset
      this.source = src
      this.musicGain = gain
      this.retries = 0
    }).catch(() => {
      if (this.decoded === pending) this.decoded = undefined
      if (token === this.generation && this.retries < 3) {
        this.retryTimer = window.setTimeout(() => {
          this.retryTimer = undefined
          this.startMusic()
        }, 1000 * 2 ** this.retries++)
      }
    }).finally(() => {
      if (token === this.generation) this.starting = false
    })
  }

  private quiet() {
    this.pendingCue = undefined
    for (const osc of this.effects) osc.stop()
    this.effects.clear()
  }

  button(action: string) {
    this.ring(actionCues[action] ?? 'tap')
  }

  ring(name: CueName | Effect['type'], minInterval = 0) {
    const ctx = this.ctx
    if (!this.enabled || !this.visible || !ctx) return
    if (ctx.state !== 'running') {
      this.pendingCue = { name, at: performance.now() }
      return
    }
    const now = ctx.currentTime
    if (minInterval && now - (this.lastCue[name] ?? -Infinity) < minInterval) return
    this.lastCue[name] = now
    const [voice, notes, step, duration] = cues[name]
    const tone = (hz: number, at: number, volume: number, wave: OscillatorType) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain()
      osc.type = wave
      osc.frequency.setValueAtTime(hz, at)
      if (voice === 'wood') osc.frequency.exponentialRampToValueAtTime(hz * .63, at + duration)
      gain.gain.setValueAtTime(.0001, at)
      gain.gain.exponentialRampToValueAtTime(volume, at + .007)
      gain.gain.exponentialRampToValueAtTime(.0001, at + duration)
      osc.connect(gain).connect(this.output!)
      this.effects.add(osc)
      osc.onended = () => { this.effects.delete(osc); osc.disconnect(); gain.disconnect() }
      osc.start(at)
      osc.stop(at + duration)
    }
    notes.forEach((hz, i) => {
      const at = now + i * step
      const quiet = name === 'trace' || name === 'wrap' || name === 'stamp'
      tone(hz, at, quiet ? .018 : .085, voice === 'reed' || voice === 'wood' ? 'triangle' : 'sine')
      if (voice === 'bell') tone(hz * 2.71, at, .026, 'sine')
    })
  }
}
