// Every sound in the game is made here in code. There are no audio files.
let ctx, master, fx, air, seaGain, reverb
const RATE = 22050
const bank = {}

const buffer = (seconds, fill, rate = RATE) => {
  const b = ctx.createBuffer(1, Math.ceil(seconds * rate), rate)
  fill(b.getChannelData(0))
  return b
}
const noise = (seconds) => buffer(seconds, (d) => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 })

// A piano string: a few harmonics that fade at different speeds, plus the knock of the hammer.
function pianoNote(midi) {
  const f = 440 * 2 ** ((midi - 69) / 12)
  const life = 3.6 - (midi - 36) * 0.035
  return buffer(life, (d) => {
    const parts = [1, 0.55, 0.32, 0.17, 0.1, 0.06, 0.035].map((a, i) => [a, (i + 1) * f * Math.sqrt(1 + 0.0004 * (i + 1) ** 2), 1.1 + i * 0.75 + (midi - 36) * 0.02]).filter((p) => p[1] < RATE * 0.45)
    for (let i = 0; i < d.length; i++) {
      const t = i / RATE
      let v = 0
      for (const [a, hz, k] of parts) v += a * Math.sin(6.2832 * hz * t) * Math.exp(-k * t)
      v += (Math.random() - 0.5) * 0.25 * Math.exp(-t * 90)
      d[i] = v * 0.34 * Math.min(1, t * 400) * Math.min(1, (life - t) * 8)
    }
  })
}
// A plucked string (Karplus-Strong).
function pluck(midi) {
  const n = Math.round(RATE / (440 * 2 ** ((midi - 69) / 12)))
  return buffer(2.4, (d) => {
    const s = Float32Array.from({ length: n }, () => Math.random() * 2 - 1)
    for (let i = 1; i < n; i++) s[i] = (s[i] + s[i - 1]) / 2
    for (let i = 0; i < d.length; i++) {
      const k = i % n
      d[i] = s[k] * 0.6 * Math.min(1, (2.4 - i / RATE) * 6)
      s[k] = (s[k] + s[(k + 1) % n]) * 0.4985
    }
  })
}

export const audio = {
  on: true,
  get ready() { return !!ctx },
  get now() { return ctx ? ctx.currentTime : 0 },
  get context() { return ctx },
  start(given) {
    // No sound is no reason to stop the game.
    try {
      this.open(given)
    } catch (error) {
      console.warn('Sound is off:', error)
    }
  },
  open(given) {
    if (ctx) return ctx.resume()
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return
    ctx = given || new Ctx()
    master = ctx.createGain()
    master.gain.value = this.on ? 0.9 : 0
    const limit = ctx.createDynamicsCompressor()
    limit.threshold.value = -12
    master.connect(limit).connect(ctx.destination)
    fx = ctx.createGain()
    fx.connect(master)
    reverb = ctx.createConvolver()
    reverb.buffer = buffer(1.9, (d) => { for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3 * 0.5 }, ctx.sampleRate)
    const wet = ctx.createGain()
    wet.gain.value = 0.35
    reverb.connect(wet).connect(master)
    bank.noise = noise(1.5)
    // the sea, always there and louder near the water
    const src = ctx.createBufferSource()
    src.buffer = noise(4)
    src.loop = true
    const low = ctx.createBiquadFilter()
    low.type = 'lowpass'
    low.frequency.value = 520
    seaGain = ctx.createGain()
    seaGain.gain.value = 0
    const swell = ctx.createOscillator(), depth = ctx.createGain()
    swell.frequency.value = 0.11
    depth.gain.value = 240
    swell.connect(depth).connect(low.frequency)
    air = src
    src.connect(low).connect(seaGain).connect(master)
    src.start()
    swell.start()
  },
  sound(on) {
    this.on = on
    if (master) master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.05)
  },
  pause(p) { if (ctx) p ? ctx.suspend() : ctx.resume() },
  sea(level) { if (seaGain) seaGain.gain.setTargetAtTime(level, ctx.currentTime, 0.4) },
  bus(volume = 1, wet = 0) {
    const g = ctx.createGain()
    g.gain.value = volume
    g.connect(master)
    if (wet) {
      const w = ctx.createGain()
      w.gain.value = wet
      g.connect(w).connect(reverb)
    }
    return g
  },
  play(kind, midi, when = 0, volume = 1, out = fx, cut) {
    if (!ctx) return
    const make = kind === 'piano' ? pianoNote : pluck
    const step = kind === 'piano' ? 4 : 3
    const root = Math.round(midi / step) * step
    const b = (bank[kind + root] ??= make(root))
    const s = ctx.createBufferSource(), g = ctx.createGain()
    s.buffer = b
    s.playbackRate.value = 2 ** ((midi - root) / 12)
    g.gain.value = volume
    const t = when || ctx.currentTime
    if (cut) g.gain.setTargetAtTime(0, t + cut, 0.12)
    s.connect(g).connect(out)
    s.start(t)
    return g
  },
  hiss(o) {
    if (!ctx) return
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
    const t = o.at || ctx.currentTime
    s.buffer = bank.noise
    f.type = o.type || 'lowpass'
    f.frequency.setValueAtTime(o.f, t)
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.d)
    f.Q.value = o.q || 0.8
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(o.v, t + (o.a || 0.004))
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.d)
    s.connect(f).connect(g).connect(o.out || fx)
    s.start(t, Math.random(), o.d + 0.05)
  },
  tone(o) {
    if (!ctx) return
    const s = ctx.createOscillator(), g = ctx.createGain()
    const t = o.at || ctx.currentTime
    s.type = o.type || 'sine'
    s.frequency.setValueAtTime(o.f, t)
    if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + (o.slide || o.d))
    if (o.detune) s.detune.value = o.detune
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(o.v, t + (o.a || 0.006))
    if (o.hold) g.gain.setValueAtTime(o.v, t + o.hold)
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.d)
    let node = s
    if (o.cut) {
      const f = ctx.createBiquadFilter()
      f.frequency.setValueAtTime(o.cut, t)
      if (o.cut2) f.frequency.exponentialRampToValueAtTime(o.cut2, t + o.d)
      f.Q.value = o.q || 1
      node = s.connect(f)
    }
    node.connect(g).connect(o.out || fx)
    s.start(t)
    s.stop(t + o.d + 0.05)
  },
  step(ground, run) {
    const v = (run ? 0.34 : 0.2) * (0.8 + Math.random() * 0.4)
    if (ground === 'sand') this.hiss({ f: 1300, f2: 500, d: 0.16, v: v * 0.8, a: 0.03 })
    else if (ground === 'wood') {
      this.tone({ f: 130 + Math.random() * 30, f2: 70, d: 0.09, v: v * 0.9 })
      this.hiss({ f: 900, d: 0.05, v: v * 0.5 })
    } else {
      this.hiss({ f: 2100 + Math.random() * 500, f2: 700, d: 0.055, v })
      this.tone({ f: 95, f2: 60, d: 0.05, v: v * 0.6 })
    }
  },
  click() { this.tone({ f: 720, f2: 980, d: 0.06, v: 0.09, type: 'triangle' }) },
  door() {
    this.tone({ f: 190, f2: 330, d: 0.42, v: 0.05, type: 'sawtooth', cut: 900 })
    this.hiss({ f: 300, d: 0.2, v: 0.35, at: ctx && ctx.currentTime + 0.42 })
  },
  thud() {
    this.tone({ f: 120, f2: 34, d: 0.45, v: 0.8 })
    this.hiss({ f: 900, f2: 160, d: 0.4, v: 0.6 })
  },
  whoosh(d = 1.6) { this.hiss({ f: 300, f2: 2400, d, v: 0.3, a: d * 0.8, type: 'bandpass' }) },
  swish() { this.hiss({ f: 1100, f2: 2600, d: 0.14, v: 0.2, type: 'bandpass', a: 0.05 }) },
  hit() {
    this.tone({ f: 160, f2: 60, d: 0.16, v: 0.55 })
    this.hiss({ f: 1500, f2: 300, d: 0.1, v: 0.4 })
  },
  effort(k) { this.hiss({ f: 700 + k * 500, f2: 420, d: 0.28, v: 0.12, type: 'bandpass', q: 3, a: 0.08 }) },
  jump() { this.tone({ f: 230, f2: 420, d: 0.14, v: 0.12, type: 'triangle' }) },
  shipped() {
    const t = ctx?.currentTime || 0
    ;[60, 64, 67, 72, 76].forEach((m, i) => this.play('piano', m, t + i * 0.09, 0.6))
    ;[60, 67, 76, 84].forEach((m) => this.play('piano', m, t + 0.55, 0.55))
  },
  burnt() {
    const t = ctx?.currentTime || 0
    ;[52, 51, 50, 49].forEach((m, i) => this.play('piano', m, t + i * 0.34, 0.8))
  },
  meow() {
    const t = ctx?.currentTime || 0
    this.tone({ f: 520, f2: 880, slide: 0.16, d: 0.5, v: 0.12, type: 'sawtooth', cut: 1500, cut2: 700, q: 6, at: t })
    this.tone({ f: 760, f2: 430, d: 0.4, v: 0.1, type: 'sawtooth', cut: 1700, cut2: 600, q: 6, at: t + 0.2 })
  },
  horn() { for (const f of [392, 494]) this.tone({ f, d: 0.35, hold: 0.28, v: 0.09, type: 'square', cut: 1400 }) },
  slurp() { this.hiss({ f: 500, f2: 1900, d: 0.7, v: 0.22, type: 'bandpass', q: 5, a: 0.3 }) },
  // Made-up speech: one short vowel per syllable.
  mumble(text, pitch = 150, out, at) {
    if (!ctx) return 0
    const beats = Math.max(2, Math.round(text.length / 4.2))
    const t0 = at || ctx.currentTime
    for (let i = 0; i < beats; i++) {
      const v = [[700, 1200], [420, 2000], [500, 900], [330, 2300], [600, 1700]][(Math.random() * 5) | 0]
      const f = pitch * (0.9 + Math.random() * 0.3) * (i === beats - 1 && text.endsWith('?') ? 1.35 : 1)
      const t = t0 + i * 0.125 + Math.random() * 0.02
      this.tone({ f, f2: f * 0.92, d: 0.13, hold: 0.07, v: 0.09, type: 'sawtooth', cut: v[0], q: 5, at: t, out })
      this.tone({ f, f2: f * 0.92, d: 0.11, hold: 0.05, v: 0.035, type: 'sawtooth', cut: v[1], q: 7, at: t, out })
    }
    return beats * 0.125
  },
}
