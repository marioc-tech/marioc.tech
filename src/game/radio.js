// The radio. Each station writes its own music while you listen, so it never ends.
import { audio } from './audio.js'

const pick = (a) => a[(Math.random() * a.length) | 0]
const chance = (p) => Math.random() < p

export const STATIONS = [
  { id: 'marioc', name: 'Marioc FM', text: 'Slow piano, made up on the spot', colours: ['#7c3aed', '#2b1454'] },
  { id: 'build', name: 'Build FM', text: 'Lazy beats for fixing bugs', colours: ['#1f8f8a', '#0d3b44'] },
  { id: 'sunset', name: 'Sunset 86', text: 'Synths and a fast car', colours: ['#e0447c', '#5a1a56'] },
  { id: 'talk', name: 'Bug Talk', text: 'Two men argue about CSS', colours: ['#d9622b', '#6b1f16'] },
  { id: 'gold', name: 'Old Gold', text: 'Bach, 300 years old', colours: ['#d8ab3c', '#6b4a12'] },
  { id: 'sea', name: 'Just the sea', text: 'No music. Waves.', colours: ['#5fb0c4', '#1d5f78'] },
]

// Bach, Prelude in C major (1722): five notes a bar, each bar played twice.
const BACH = `48-52-55-60-64 48-50-57-62-65 47-50-55-62-65 48-52-55-60-64 48-52-57-64-69 48-50-54-57-62 47-50-55-62-67 47-48-52-55-60
45-48-52-55-60 38-45-50-54-60 43-47-50-55-59 43-46-52-55-61 41-45-50-57-62 41-44-50-53-59 40-43-48-55-60 40-41-45-48-53
38-41-45-48-53 31-38-43-47-53 36-40-43-48-52 36-43-46-48-52 29-41-45-48-52 30-36-45-48-51 32-41-47-48-50 31-41-43-47-50
31-40-43-48-52 31-38-43-48-53 31-38-43-47-53 31-39-45-48-54 31-40-43-48-55 31-38-43-48-53 31-38-43-47-53 24-36-43-46-52`.split(/\s+/).map((b) => b.split('-').map((n) => +n + 12))

const TALK = [
  ['A div in the middle of the page. Impossible.', 'I used flexbox.'],
  ['Flexbox is for the young.', 'You are thirty one.'],
  ['In my day we used tables.', 'In your day we used stone.'],
  ['Important is not a strategy, Takis.', 'It worked on my machine.'],
  ['Then ship your machine.', 'I tried. The courier said no.'],
  ['Next caller. You are live.', 'Hello, my button is two pixels low.'],
  ['Two pixels? Call the police.', 'They also use Internet Explorer.'],
  ['What is a z-index of nine thousand?', 'A cry for help.'],
  ['The client wants the logo bigger.', 'How big?'],
  ['He said until his mother can see it from her house.', 'So, medium.'],
  ['I turned it off and on again.', 'And?'],
  ['Now it is off.', 'That is progress.'],
  ['Who deployed on a Friday?', 'Nobody move.'],
]

let bus = null, station = null, next = 0, beat = 0, state = {}, timer = 0, onTalk = () => {}

const players = {
  marioc() {
    const eighth = 60 / 66 / 2
    if (beat % 8 === 0) {
      state.progression ??= pick([[57, 53, 48, 55], [48, 57, 53, 55], [53, 55, 52, 57], [50, 55, 48, 57]])
      if (beat % 64 === 0 && chance(0.5)) state.progression = pick([[57, 53, 48, 55], [48, 57, 53, 55], [53, 55, 52, 57], [50, 55, 48, 57]])
      const root = state.progression[(beat / 8) % 4]
      const minor = [57, 50, 52].includes(root)
      state.chord = [root - 12, root - 5, root, root + (minor ? 3 : 4), root + 7]
      if (beat % 32 === 0 || !state.motif) state.motif = Array.from({ length: 8 }, (_, i) => (i === 0 || chance(0.42) ? (Math.random() * 6) | 0 : null))
      audio.play('piano', state.chord[0], next, 0.5, bus)
    } else {
      const up = [0, 1, 2, 3, 4, 3, 2, 1][beat % 8]
      audio.play('piano', state.chord[up], next + Math.random() * 0.012, 0.24 + Math.random() * 0.08, bus)
    }
    const n = state.motif[beat % 8]
    if (n != null && beat > 15 && (beat >> 5) % 4 !== 3) {
      const scale = [72, 74, 76, 79, 81, 84]
      audio.play('piano', scale[n], next + 0.01, 0.42 + Math.random() * 0.12, bus)
      if (chance(0.12)) audio.play('piano', scale[Math.max(0, n - 2)], next + eighth * 0.5, 0.25, bus)
    }
    return eighth * (beat % 32 === 31 ? 1.25 : 1)
  },
  build() {
    const s = 60 / 78 / 4
    const p = beat % 16
    if (beat % 16 === 0) {
      const c = [[50, 57, 60, 65, 69], [43, 53, 59, 64, 69], [48, 55, 59, 64, 71], [45, 55, 60, 64, 67]][(beat / 16) % 4]
      c.forEach((m, i) => {
        for (const d of [-5, 5]) audio.tone({ f: 440 * 2 ** ((m - 69) / 12), detune: d, type: 'triangle', d: s * 13, hold: s * 4, v: i ? 0.035 : 0.06, cut: 1100, cut2: 420, a: 0.03, at: next + i * 0.014, out: bus })
      })
      state.low = c[0] - 12
    }
    if ([0, 7, 10].includes(p) && (p !== 7 || chance(0.6))) audio.tone({ f: 120, f2: 42, slide: 0.09, d: 0.26, v: 0.5, at: next, out: bus })
    if (p === 4 || p === 12) {
      audio.hiss({ f: 2100, f2: 900, type: 'bandpass', d: 0.17, v: 0.34, at: next + 0.012, out: bus })
      audio.tone({ f: 190, f2: 120, d: 0.09, v: 0.16, at: next + 0.012, out: bus })
    }
    if (p % 2 === 0) audio.hiss({ f: 7000, type: 'highpass', d: 0.045, v: p % 4 ? 0.09 : 0.05, at: next + (p % 4 === 2 ? s * 0.34 : 0), out: bus })
    if ([0, 6, 11].includes(p)) audio.tone({ f: 440 * 2 ** ((state.low - 69) / 12), type: 'triangle', d: s * 3.4, v: 0.24, cut: 420, at: next, out: bus })
    if (beat > 31 && p % 3 === 1 && chance(0.33)) audio.play('piano', pick([69, 72, 74, 76, 79, 81]), next + s * 0.3, 0.2, bus)
    if (chance(0.3)) audio.hiss({ f: 3500, type: 'highpass', d: 0.012, v: 0.05 * Math.random(), at: next + Math.random() * s, out: bus })
    return s
  },
  sunset() {
    const s = 60 / 104 / 4
    const p = beat % 16
    const root = [45, 41, 48, 43][((beat / 16) | 0) % 4]
    const hz = (m) => 440 * 2 ** ((m - 69) / 12)
    if (p % 2 === 0) audio.tone({ f: hz(root - 12 + (p % 8 === 6 ? 12 : 0)), type: 'sawtooth', d: s * 1.9, v: 0.17, cut: 900, cut2: 240, q: 4, at: next, out: bus })
    if (p === 0) [0, 7, root === 45 ? 3 : 4].forEach((k) => { for (const d of [-8, 8]) audio.tone({ f: hz(root + 12 + k), detune: d, type: 'sawtooth', d: s * 16, hold: s * 9, a: 0.12, v: 0.028, cut: 1500, cut2: 700, at: next, out: bus }) })
    if (p % 4 === 0) audio.tone({ f: 150, f2: 45, slide: 0.08, d: 0.2, v: 0.5, at: next, out: bus })
    if (p === 4 || p === 12) audio.hiss({ f: 2600, f2: 1100, type: 'bandpass', d: 0.24, v: 0.42, at: next, out: bus })
    audio.hiss({ f: 8000, type: 'highpass', d: 0.03, v: p % 2 ? 0.05 : 0.08, at: next, out: bus })
    if (beat > 63) {
      const line = [0, 3, 7, 12, 10, 7, 3, 7]
      audio.tone({ f: hz(root + 24 + line[(p >> 1) % 8]) * (p % 2 ? 2 : 1), type: 'square', d: s * 1.6, v: 0.022, cut: 2400, at: next, out: bus })
      if ((beat >> 6) % 2 && [0, 6, 10].includes(p)) audio.tone({ f: hz(pick([69, 72, 74, 76, 79])), type: 'sawtooth', d: s * 6, hold: s * 2, a: 0.03, v: 0.06, cut: 2600, cut2: 900, at: next, out: bus })
    }
    return s
  },
  gold() {
    const s = 60 / 68 / 4
    const p = beat % 16
    const bar = BACH[((beat / 16) | 0) % BACH.length]
    const order = [0, 1, 2, 3, 4, 2, 3, 4]
    audio.play('piano', bar[order[p % 8]], next + Math.random() * 0.01, p % 8 === 0 ? 0.5 : 0.36 + Math.random() * 0.05, bus)
    return s
  },
  talk() {
    const [a, b] = TALK[(state.line ??= (Math.random() * TALK.length) | 0) % TALK.length]
    const first = !state.half
    const text = first ? a : b
    const length = audio.mumble(text, first ? 118 : 182, bus, next)
    const wait = Math.max(0, (next - audio.now) * 1000)
    const mine = station
    setTimeout(() => station === mine && onTalk(`${first ? 'Takis' : 'Kyriakos'}: ${text}`, length + 1.6), wait)
    if (!first) state.line++
    state.half = first
    return length + (first ? 1.1 : 2)
  },
  sea() {
    audio.hiss({ f: 420, f2: 1100, d: 5.5, v: 0.4, a: 2.4, at: next, out: bus })
    if (chance(0.3)) audio.tone({ f: 1300, f2: 900, d: 0.4, v: 0.02, at: next + 2, type: 'triangle', out: bus })
    return 4.2 + Math.random()
  },
}

function tick() {
  if (!station || !audio.ready || audio.context.state !== 'running') return
  if (next < audio.now) next = audio.now + 0.08
  while (next < audio.now + 0.35) {
    next += players[station]()
    beat++
  }
}

export const radio = {
  get playing() { return STATIONS.find((s) => s.id === station) || null },
  set talk(fn) { onTalk = fn },
  play(id) {
    this.stop()
    if (!audio.ready) audio.start()
    if (!audio.ready) return
    station = id
    bus = audio.bus(id === 'build' ? 0.85 : 0.75, id === 'marioc' || id === 'gold' ? 0.8 : id === 'sunset' ? 0.25 : 0)
    beat = 0
    state = {}
    next = audio.now + 0.12
    timer = setInterval(tick, 90)
  },
  stop() {
    clearInterval(timer)
    if (bus) {
      const old = bus
      old.gain.setTargetAtTime(0, audio.now, 0.08)
      setTimeout(() => old.disconnect(), 600)
    }
    bus = null
    station = null
  },
  skip(by) {
    const i = STATIONS.findIndex((s) => s.id === station)
    this.play(STATIONS[(i + by + STATIONS.length) % STATIONS.length].id)
  },
}
