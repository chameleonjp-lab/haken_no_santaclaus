import type { Effect } from '../domain/types'

type Cue = { notes: number[]; wave: OscillatorType; bell?: boolean }
const cues: Partial<Record<Effect['type'], Cue>> = {
  started: { notes: [392, 523], wave: 'triangle' },
  notice: { notes: [294, 262], wave: 'triangle' },
  attackWarning: { notes: [349, 330], wave: 'triangle' },
  delivered: { notes: [659, 988], wave: 'sine', bell: true },
  accident: { notes: [220, 156], wave: 'triangle' },
  stolen: { notes: [330, 220, 147], wave: 'triangle' },
  quotaReached: { notes: [523, 659, 784, 1047], wave: 'triangle', bell: true },
  finished: { notes: [784, 659, 523], wave: 'sine' },
}

export class Bells {
  private ctx?: AudioContext
  enabled = true
  unlock() {
    if (!this.enabled) return
    try {
      this.ctx ??= new AudioContext()
      void this.ctx.resume().catch(() => {})
    } catch {
      /* Sound is optional. */
    }
  }
  pause() {
    void this.ctx?.suspend().catch(() => {})
  }
  ring(event: Effect['type']) {
    const ctx = this.ctx, cue = cues[event]
    if (!this.enabled || !ctx || ctx.state !== 'running' || !cue) return
    const tone = (hz: number, at: number, end: number, volume: number, wave: OscillatorType) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain()
      osc.type = wave
      osc.frequency.value = hz
      gain.gain.setValueAtTime(0.0001, at)
      gain.gain.exponentialRampToValueAtTime(volume, at + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, end)
      osc.connect(gain).connect(ctx.destination)
      osc.start(at)
      osc.stop(end)
      osc.onended = () => { osc.disconnect(); gain.disconnect() }
    }
    cue.notes.forEach((hz, i) => {
      const at = ctx.currentTime + i * 0.115
      tone(hz, at, at + 0.49, 0.065, cue.wave)
      if (cue.bell) tone(hz * 2.71, at, at + 0.19, 0.022, 'sine')
    })
  }
}
