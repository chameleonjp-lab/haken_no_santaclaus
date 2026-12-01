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
  ring(event: string) {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return
    const tones =
      event === 'delivered'
        ? [659, 831, 988]
        : event === 'attackWarning'
          ? [349, 330]
          : event === 'stolen' || event === 'accident'
            ? [220, 156]
            : event === 'quotaReached' || event === 'finished'
              ? [523, 659, 784, 1047]
              : [784]
    tones.forEach((hz, i) => {
      const c = this.ctx!,
        o = c.createOscillator(),
        a = c.createGain(),
        t = c.currentTime + i * 0.115
      o.type = 'sine'
      o.frequency.value = hz
      a.gain.setValueAtTime(0.0001, t)
      a.gain.exponentialRampToValueAtTime(0.085, t + 0.012)
      a.gain.exponentialRampToValueAtTime(0.0001, t + 0.49)
      o.connect(a).connect(c.destination)
      o.start(t)
      o.stop(t + 0.52)
      o.onended = () => {
        o.disconnect()
        a.disconnect()
      }
    })
  }
}
