// The neighbourhood: streets, buildings, beach and pier.
import * as T from 'three'
import { XS, ZS, PIER } from '../data/streets.js'
import { MAT, at, ball, box, cwdLogo, cyl, flush, flushSigns, pick, pole, put, ring, rnd, seed, sheet, sign, solid, texture, tube, words } from './kit.js'
import { bench, bin, bush, car, cat, house, lamp, palm, solar, trafficLight, tree, umbrella, windowAt } from './things.js'

const PI = Math.PI
const AMBER = '#ff9e08'
const GAPS = [-60, -11, 39, 84] // where stairs lead from the promenade to the sand

// Height of the ground at a point.
export function groundAt(x, z) {
  if (x > PIER.x0 && x < PIER.x1 && z > PIER.z0 && z < PIER.z1 + 1) return Math.min(1.17, 0.15 + ((z - PIER.z0) / 3.5) * 1.02)
  if (z > 56.4) return x > -24 && x < 2 && z > 63 && z < 75 ? 0.08 : 0.04
  if (z > 51) return 0.15
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if (x > XS[i] + 5 && x < XS[i + 1] - 5 && z > ZS[j] + 5 && z < ZS[j + 1] - 5) return 0.16
  return 0
}

function ground() {
  box(460, 0.1, 330, 0, -0.05, -75, '#62616a', 'road')
  box(460, 0.1, 40, 0, -0.01, 74, '#ecd1a0', 'sand')
  box(460, 0.12, 5.4, 0, 0.09, 53.7, '#dfccb4', 'tile')
  let x = -230
  for (const g of [...GAPS, 230]) {
    const end = g === 230 ? 230 : g - 2
    box(end - x, 0.75, 0.35, (x + end) / 2, 0.3, 56.3, '#f3e8d6')
    at((x + end) / 2, 0, 56.3, 0, () => solid(end - x, 0.35, 0, 0, 0.6))
    if (g !== 230) box(4, 0.1, 0.5, g, 0.03, 56.6, '#dfccb4')
    x = g + 2
  }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const x0 = XS[i] + 5, x1 = XS[i + 1] - 5, z0 = ZS[j] + 5, z1 = ZS[j + 1] - 5, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2
    box(w, 0.16, d, cx, 0.08, cz, '#dccbb6', 'tile')
    for (const [a, b, c, e] of [[w, 0.2, cx, z0], [w, 0.2, cx, z1], [0.2, d, x0, cz], [0.2, d, x1, cz]]) box(a, 0.17, b, c, 0.09, e, '#f0e6d6', 'plain')
  }
  const line = (w, d, X, z, c = '#efe6d2') => sheet(w, d, X, 0.012, z, c, 'plain', [-PI / 2, 0, 0])
  for (const z of ZS) for (let X = -150; X < 150; X += 4) if (XS.every((q) => Math.abs(X - q) > 9)) line(2, 0.13, X, z, z === 46 ? '#f2c14b' : undefined)
  for (const X of XS) for (let z = -120; z < 42; z += 4) if (ZS.every((q) => Math.abs(z - q) > 9)) line(0.13, 2, X, z)
  for (const X of XS) for (const z of ZS) {
    for (let i = 0; i < 8; i++) {
      const k = -3.9 + i * 1.12
      line(0.6, 2.4, X + k, z - 6.8)
      if (z < 46) line(0.6, 2.4, X + k, z + 6.8)
      line(2.4, 0.6, X - 6.8, z + k)
      line(2.4, 0.6, X + 6.8, z + k)
    }
    if (Math.abs(X) < 60) {
      trafficLight(X - 5.6, z - 5.6, 0)
      if (z < 46) trafficLight(X + 5.6, z + 5.6, PI)
    }
  }
}

function myPlace() {
  at(-80, 0.16, 32.4, 0, () => {
    const w = '#f7f1e7'
    solid(13, 11, 0, -5.5)
    box(13, 3.6, 11, 0, 1.8, -5.5, w)
    box(8.4, 3.4, 8.6, -2.3, 5.3, -6.4, '#efe4d3')
    box(13.6, 0.3, 11.6, 0, 3.72, -5.5, '#fffaf1', 'wall', null, '')
    box(9, 0.3, 9.2, -2.3, 7.12, -6.4, '#fffaf1', 'wall', null, '')
    solar(-3.6, 7.2, -6)
    solar(3.4, 3.8, -7)
    for (let i = 0; i < 26; i++) box(0.45 + rnd() * 0.3, 0.3, 0.12, -6.2 + (i % 7) * 0.62, 0.35 + ((i / 7) | 0) * 0.42, 0.05, pick(['#c9b497', '#b8a183', '#d6c4a8']))
    box(1.5, 2.6, 0.12, -1, 1.35, 0.06, '#6d28d9', 'shiny')
    box(0.06, 0.5, 0.08, -0.45, 1.35, 0.15, '#e6c277', 'plain')
    windowAt(-3.9, 1.95, 0.02, 2.4, 1.7, { lit: 1 })
    windowAt(-4, 5.4, -2.1, 1.7, 2.1, { lit: 1 })
    windowAt(-0.6, 5.4, -2.1, 1.7, 2.1)
    box(8.4, 0.12, 2.1, -2.3, 3.95, -1.05, '#fffaf1')
    sheet(8.4, 0.95, -2.3, 4.45, -0.05, '#3a3a40', 'rail', null, 14, 1)
    box(4.4, 2.9, 0.1, 4, 1.5, 0.03, '#26232a', 'plain')
    for (let i = 0; i < 5; i++) box(4, 0.5, 0.08, 4, 0.32 + i * 0.53, 0.06, '#5a4636', 'wood')
    for (let i = 0; i < 12; i++) box(0.09, 0.09, 3.2, -6 + i * 0.9, 3.35, 1.7, '#a9774a', 'wood', null, '')
    for (const x of [-6.2, 0.6, 4]) {
      box(0.12, 3.3, 0.12, x, 1.65, 3.2, '#a9774a', 'wood')
      pole(0.12, x, 3.2)
    }
    box(10.8, 0.12, 0.12, -1, 3.27, 3.2, '#a9774a', 'wood', null, '')
    seed(77)
    for (let i = 0; i < 26; i++) bush(-6.4 + rnd() * 4.2, 3.45 + rnd() * 0.6 - (i % 5 ? 0 : 1.3), 1 + rnd() * 2.4, 0.42 + rnd() * 0.25, pick(['#b13a8c', '#c9489f', '#a22d7d', '#5f8a3f']))
    box(0.1, 1.1, 0.1, 5.9, 0.55, 4.6, '#6b4a30', 'plain')
    box(0.32, 0.3, 0.5, 5.9, 1.2, 4.6, '#6d28d9', 'shiny', null, '')
    pole(0.3, 5.9, 4.6)
  })
}

function studio() {
  at(17, 0.16, 37.4, 0, () => {
    const w = 17, h = 8.6, d = 14, k = '#111113'
    solid(w, d, 0, -d / 2)
    box(w, 0.3, d, 0, h, -d / 2, k, 'shiny', null, '')
    box(w, h, 0.3, 0, h / 2, -d, k, 'plain')
    for (const s of [-1, 1]) {
      box(0.35, h, d, (s * w) / 2, h / 2, -d / 2, k, 'plain')
      at(s * (w / 2 + 0.18), 0, -d / 2, (s * PI) / 2, () => {
        for (let i = 0; i < 30; i++) box(0.12, h - 0.7, 0.12, -6.7 + i * 0.46, h / 2, 0.04, i % 3 ? '#1d1c1e' : AMBER, i % 3 ? 'plain' : 'lit', null, 'bk')
        box(4.2, 3.1, 0.08, 1.6, 2.6, 0.12, AMBER, 'lit')
        sheet(3.9, 2.8, 1.6, 2.6, 0.17, '#4a3518', 'glass')
      })
    }
    // front: sign band, amber lines and a glowing doorway
    box(w + 0.1, 2.5, 0.5, 0, h - 1.25, 0.1, k, 'shiny', null, 'k')
    box(w + 0.1, 0.16, 0.56, 0, h - 2.56, 0.12, AMBER, 'lit', null, '')
    box(w + 0.1, 0.1, 0.56, 0, h - 0.02, 0.12, AMBER, 'lit', null, '')
    for (const s of [-1, 1]) box(0.16, h - 2.5, 0.3, s * (w / 2 - 0.1), (h - 2.5) / 2, 0.14, AMBER, 'lit', null, 'bk')
    sign(9.4, 1.6, (g, W, H) => cwdLogo(g, W, H), -2.8, h - 1.25, 0.37, { clear: true, glow: true, k: 100 })
    ball(0.62, 7, h - 1.25, 0.3, AMBER, 'lit', null, 12)
    ball(1.15, -7, h + 1.3, -1.2, AMBER, 'lit', null, 14)
    cyl(0.1, 0.1, 0.5, -7, h + 0.2, -1.2, '#222', 'plain')
    // what you see through the glass
    box(w - 0.6, h - 2.6, 0.1, 0, (h - 2.6) / 2, -4.2, '#6b4c2a', 'wood')
    box(w, 0.06, 4.2, 0, 0.03, -2.1, '#3b322a', 'wood')
    box(w - 1, 0.08, 4, 0, h - 2.7, -2.2, '#b98a4e', 'lit', null, 't')
    for (const x of [-6, -2.6, 5.6]) {
      box(2.2, 0.08, 1, x, 0.95, -2.6, '#c99a5e', 'wood', null, '')
      for (const s of [-1, 1]) box(0.06, 0.95, 0.9, x + s, 0.47, -2.6, '#222', 'plain')
      box(1.2, 0.72, 0.05, x, 1.5, -2.8, '#ffb648', 'lit')
    }
    for (let i = 0; i < 5; i++) ball(0.2, -6.4 + i * 3.2, 4.6, -2, '#ffe2a8', 'lit')
    for (let i = 0; i <= 6; i++) if (i !== 4 && i !== 3) box(0.09, h - 2.6, 0.12, -w / 2 + 0.3 + (i * (w - 0.6)) / 6, (h - 2.6) / 2, 0.02, '#17171a', 'plain')
    sheet(8.0, 5.9, -4.3, 3.05, 0.0, '#8a7a62', 'pane')
    sheet(4.6, 5.9, 5.9, 3.05, 0.0, '#8a7a62', 'pane')
    // the way in
    for (const s of [-1.35, 1.35]) box(0.3, 3.7, 0.7, 1.4 + s, 1.85, 0.2, AMBER, 'lit', null, '')
    box(3, 0.3, 0.7, 1.4, 3.6, 0.2, AMBER, 'lit', null, '')
    box(2.4, 3.4, 0.05, 1.4, 1.75, -0.1, '#fff0cc', 'lit')
    box(1.16, 3.2, 0.08, 0.82, 1.62, 0.02, '#1b1b1d', 'glass')
    box(1.16, 3.2, 0.08, 1.98, 1.62, 0.02, '#1b1b1d', 'glass')
    for (const s of [-1, 1]) box(0.05, 0.9, 0.08, 1.4 + s * 0.12, 1.5, 0.1, AMBER, 'lit')
    sheet(2.5, 3.2, 1.4, 0.015, 1.75, '#c98a2a', 'tile', [-PI / 2, 0, 0])
    for (const x of [-7.4, -2.2, 5, 7.6]) {
      box(1, 0.7, 1, x, 0.35, 1.3, '#19191b', 'plain')
      box(1.04, 0.07, 1.04, x, 0.68, 1.3, AMBER, 'lit', null, '')
      bush(x, 1.15, 1.3, 0.62)
      at(x, 0, 1.3, 0, () => solid(1, 1, 0, 0, 1))
    }
  })
}

function plaza() {
  box(38, 0.06, 26, -26, 0.17, 23, '#ead9c0', 'tile')
  for (const [x, z, w, d] of [[-39, 16, 9, 9], [-13, 16, 9, 9], [-39, 30.5, 9, 8], [-13, 30.5, 9, 8]]) {
    box(w, 0.3, d, x, 0.28, z, '#f1e7d8')
    box(w - 0.5, 0.34, d - 0.5, x, 0.29, z, '#7d9f4e', 'grass')
    at(x, 0, z, 0, () => solid(w, d, 0, 0, 0.55))
    for (let i = 0; i < 5; i++) bush(x - w / 2 + 0.8 + rnd() * (w - 1.6), 0.6, z - d / 2 + 0.8 + rnd() * (d - 1.6), 0.4 + rnd() * 0.3, pick(['#5f8a3c', '#73994a', '#c85a7c', '#e8b64c']))
  }
  for (const [x, z, s] of [[-39, 16, 1.7], [-13, 16, 1.6], [-39, 31, 1.5], [-13, 31, 1.55]]) tree(x, z, s, 0.3)
  at(-26, 0.2, 23, 0, () => {
    pole(4.9)
    cyl(4.6, 4.8, 0.75, 0, 0.38, 0, '#f1e8d9', 'wall', null, 28)
    cyl(4.25, 4.25, 0.05, 0, 0.74, 0, '#58b4c2', 'glass', null, 28)
    cyl(1.3, 1.6, 1.1, 0, 1, 0, '#e6dac6', 'wall', null, 16)
    at(0, 1.45, 0, -0.9, () => {
      ball(1.3, 0, 0.72, 0, '#ffc928', 'shiny', [1, 0.6, 0.8], 14)
      ball(0.72, 0.72, 1.85, 0, '#ffc928', 'shiny', null, 14)
      ball(0.5, 0.35, 1.25, 0, '#ffc928', 'shiny', [1, 0.9, 1], 10)
      ball(0.5, -1.15, 1.1, 0, '#ffc928', 'shiny', [0.95, 0.5, 0.62], 10)
      for (const s of [-1, 1]) {
        ball(0.7, -0.15, 0.85, s * 0.92, '#f7b914', 'shiny', [1, 0.6, 0.3], 10)
        ball(0.1, 1.27, 2.05, s * 0.36, '#111111', 'shiny')
        ball(0.035, 1.36, 2.1, s * 0.37, '#ffffff', 'lit', null, 4)
      }
      ball(0.4, 1.45, 1.76, 0, '#f07a1c', 'shiny', [1, 0.24, 0.8], 10)
      ball(0.32, 1.4, 1.65, 0, '#d9660f', 'shiny', [1, 0.22, 0.8], 10)
    })
  })
  for (const [x, z, r] of [[-26, 31.5, PI], [-26, 14.5, 0], [-33.5, 23, PI / 2], [-18.5, 23, -PI / 2]]) bench(x, z, r)
  at(-45, 0.2, 36, 0, () => {
    solid(2.6, 2.2)
    box(2.6, 2.4, 2.2, 0, 1.2, 0, '#2f6f73', 'plain')
    box(3.2, 0.2, 2.9, 0, 2.5, 0.1, '#f3e9d8')
    sheet(2.2, 1, 0, 1.55, 1.12, '#d9ab6c', 'window')
    for (let i = 0; i < 14; i++) box(0.24, 0.32, 0.05, -0.9 + (i % 7) * 0.3, 0.45 + ((i / 7) | 0) * 0.36, 1.13, pick(['#e0574a', '#f4c44e', '#4e8fc0', '#f6efe2', '#6aa66a']), 'plain')
    sign(2.8, 0.5, words('KIOSK', '#fff6e6', 0.7, '#c9543a'), 0, 2.85, 1.2)
  })
}

function hospital() {
  at(-26, 0.16, -8.6, 0, () => {
    const w = 27, h = 12.6, d = 15, t = '#1f8f8a'
    solid(w, d, 0, -d / 2)
    box(w, h, d, 0, h / 2, -d / 2, '#f6f5f0')
    for (let f = 0; f < 4; f++) {
      box(w + 0.2, 0.5, d + 0.2, 0, f * 3.15 + 0.3, -d / 2, f ? '#e3e5e0' : '#c4c8c4', 'wall', null, '')
      for (let b = 0; b < 9; b++) if (Math.abs(b - 4) > (f ? 0.5 : 1)) sheet(2.3, 1.7, -w / 2 + 1.5 + b * 3, f * 3.15 + 1.75, 0.03, rnd() > 0.6 ? '#c9a878' : '#4a6474', rnd() > 0.6 ? 'window' : 'glass')
    }
    box(5.4, h + 1.8, 2, 0, (h + 1.8) / 2, 0.2, t)
    box(7.6, 0.35, 4.6, 0, 3.5, 2.6, '#ffffff', 'wall', null, '')
    for (const s of [-3.4, 3.4]) {
      cyl(0.14, 0.14, 3.4, s, 1.7, 4.5, '#d7dad8', 'plain')
      pole(0.2, s, 4.5)
    }
    sheet(3.6, 2.7, 0, 1.4, 1.26, '#bfe3e3', 'glass')
    sign(2.9, 2.9, (g, W, H) => {
      g.fillStyle = '#ffffff'
      g.fillRect(0, 0, W, H)
      g.fillStyle = t
      g.fillRect(W * 0.24, H * 0.2, W * 0.15, H * 0.6)
      g.fillRect(W * 0.61, H * 0.2, W * 0.15, H * 0.6)
      g.fillRect(W * 0.24, H * 0.43, W * 0.52, H * 0.14)
    }, 0, 11.9, 1.24, { k: 40, glow: true })
    sign(5.6, 0.62, words('EMERGENCY', '#ffffff', 0.72, '#d6402f'), 0, 3.95, 4.95)
    sign(8, 1.2, words('HOSPITAL', t, 0.86, '#f6f5f0'), -8.2, h - 0.6, 0.14)
    for (const [a, b, x, z] of [[w + 0.3, 0.24, 0, -0.1], [w + 0.3, 0.24, 0, -d], [0.24, d, -w / 2, -d / 2], [0.24, d, w / 2, -d / 2]]) box(a, 0.7, b, x, h + 0.3, z, '#e3e5e0')
    for (let i = 0; i < 4; i++) box(1.6, 1.1, 1.4, -9 + i * 6, h + 0.55, -9, '#c6cac8', 'plain')
  })
  car('van', '#fbfaf6', -15.5, -3.9, PI, { extra: () => {
    box(3.9, 0.24, 2.0, -0.4, 0.98, 0, '#1f8f8a', 'plain', null, 'tb')
    box(0.5, 0.16, 1.2, 0.7, 2.38, 0, '#3aa0ff', 'lit')
    for (const s of [-1, 1]) {
      box(0.62, 0.18, 0.02, -1.2, 1.7, s * 0.94, '#d6402f', 'plain', null, '')
      box(0.18, 0.62, 0.02, -1.2, 1.7, s * 0.94, '#d6402f', 'plain', null, '')
    }
  } })
}

function sitetest() {
  house(14.5, -8.6, 0, { w: 13, d: 12, n: 3, c: '#d5cec3', tr: '#e6e0d6', shop: { fr: '#4a4643' } })
  at(14.5, 0.16, -8.6, 0, () => {
    solid(14.4, 1.6, 0, 0.9)
    for (let f = 0; f < 4; f++) {
      box(14.4, 0.08, 1.1, 0, 2.6 * f + 2.5, 1.15, '#b98a52', 'wood', null, '')
      box(14.4, 0.05, 0.05, 0, 2.6 * f + 3.5, 1.7, '#8c9298', 'plain', null, '')
    }
    for (let i = 0; i < 7; i++) for (const z of [0.65, 1.7]) box(0.08, 11.6, 0.08, -7 + i * 2.33, 5.8, z, '#8c9298', 'plain')
    for (let i = 0; i < 6; i++) box(0.05, 3.5, 0.05, -5.8 + i * 2.33, 3.8 + (i % 3) * 2.6, 1.72, '#8c9298', 'plain', [0, 0, 0.73])
    sign(9.6, 3, (g, W, H) => {
      g.fillStyle = '#f6f2ea'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#1f1d22'
      g.font = '1.25px Anton'
      g.textAlign = 'center'
      g.fillText('SITETEST', W / 2, 1.55)
      g.font = '.66px Anton'
      g.fillStyle = '#d9480f'
      g.fillText('OPENING SOON', W / 2, 2.5)
    }, 0, 6.5, 1.8)
    const tape = (g, W, H) => {
      g.fillStyle = '#ffc928'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#1b1a1d'
      g.font = `${H * 0.72}px Anton`
      g.textBaseline = 'middle'
      for (let i = 0; i < 6; i++) g.fillText('DO NOT DEPLOY', 0.2 + i * 2.6, H * 0.54)
    }
    sign(14.4, 0.42, tape, 0, 1.35, 1.82, { r: [0, 0, 0.05] })
    sign(14.4, 0.42, tape, 0, 0.95, 1.84, { r: [0, 0, -0.06] })
    for (let i = 0; i < 4; i++) {
      const x = -5.5 + i * 3.6
      cyl(0.03, 0.2, 0.62, x, 0.33, 2.3, '#ff6d1f', 'plain')
      cyl(0.1, 0.135, 0.14, x, 0.38, 2.3, '#ffffff', 'plain')
    }
  })
}

function buildings() {
  const F = 37.4, S = -8.6
  house(-63.6, F, 0, { w: 11, d: 11, n: 3, c: '#f0d6b4', bal: 2, sh: '#5f8a86' })
  house(-95.5, F, 0, { w: 9, d: 12, n: 4, c: '#ecbda3', bal: 2, tr: '#fbf1e2' })
  house(35.5, F, 0, { w: 13, d: 12, n: 3, c: '#ebcda7', bal: 2, shop: { name: 'FRAPPE & CO', aw: '#c9543a', bg: '#8f3422' } })
  house(63.6, F, 0, { w: 12.5, d: 13, n: 2, c: '#2c3a5a', tr: '#3b4d7a', base: '#1a2238', shop: { fr: '#10131f', door: '#e0447c' } })
  box(9.2, 2.3, 0.2, 63.6, 7.3, F + 0.22, '#10131f', 'plain')
  sign(8.6, 2, words('ARCADE', '#ff5f97', 0.86), 63.6, 7.3, F + 0.36, { clear: true, glow: true })
  for (let i = 0; i < 24; i++) ball(0.075, 59 + i * 0.4, 3.62, F + 0.5, i % 2 ? '#ffd45a' : '#ff6b9c', 'lit', null, 4)
  house(79, F, 0, { w: 13, d: 13, n: 3, c: '#9c463e', tr: '#e7cdb1', base: '#5d2622', bal: 2, shop: { name: 'LIVE MUSIC', bg: '#1d1519', fg: '#ffd58a', fr: '#2a1b18' } })
  house(94.5, F, 0, { w: 12, d: 13, n: 6, c: '#f5ebda', bal: 1, tr: '#fff8ec', shop: { name: 'HOTEL', bg: '#1e5a63' } })
  house(35, S, 0, { w: 14, d: 12, n: 2, c: '#b46f53', tr: '#e8d3bb', base: '#6b3f30', shop: { name: 'WORKSHOP', bg: '#22302f', fg: '#ffd36b', fr: '#2b2f33', door: '#4f7f8a' } })
  house(63, S, 0, { w: 12, n: 4, c: '#bfd5ca', bal: 2, tr: '#f7f3e8', shop: { name: 'BAKERY', bg: '#7b4a2d', aw: '#d98a3d' } })
  house(78, S, 0, { w: 14, n: 3, c: '#f1ddbb', bal: 2 })
  house(94, S, 0, { w: 12, n: 5, c: '#e3af96', bal: 1, tr: '#fbefe0' })
  seed(21)
  const paint = ['#f0dcc0', '#f5efe5', '#e6b79a', '#d8e0d4', '#eed3b0', '#e9c9a4', '#cfd9da', '#f1cfa8']
  const more = (x, z, r, o = {}) => house(x, z, r, { w: 11, d: 11, n: 2 + ((rnd() * 3.4) | 0), c: pick(paint), bal: pick([0, 2, 2, 1]), sh: pick([0, '#5f8a86', '#7a5a43', '#4e6d8c']), ...o })
  for (const x of [-95, -81, -66, 13, 27, 40, 64, 79, 94]) more(x, 8.6, PI, { d: 9 })
  for (const i of [-2, -1, 0, 1]) for (let k = 0; k < 3; k++) {
    const x = i * 52 + 13 + k * 13
    more(x, -54.6, 0)
    if (i !== -2) more(x, -37.4, PI, { d: 9 })
    more(x, -83.4, PI, { plain: 1 })
  }
  for (let k = 0; k < 16; k++) more(-104 + k * 14, -100.6, 0, { plain: 1 })
  for (let j = 0; j < 7; j++) {
    more(-112.6, 38 - j * 15, PI / 2, { plain: 1 })
    more(112.6, 38 - j * 15, -PI / 2, { plain: 1 })
  }
  // Far away, simple blocks are enough.
  for (const s of [-1, 1]) for (let i = 0; i < 30; i++) {
    const x = s * (130 + (i % 5) * 18), z = 36 - ((i / 5) | 0) * 24, h = 6 + rnd() * 9
    box(12, h, 13, x, h / 2, z, pick(paint))
    box(2.6, 2.2, 2.8, x + 2, h + 1, z, '#f3ece0')
  }
  for (let i = 0; i < 80; i++) {
    const x = (rnd() - 0.5) * 460, z = -128 - rnd() * 110
    box(8 + rnd() * 7, 5 + rnd() * 10, 9 + rnd() * 5, x, 4, z, pick(paint))
  }
}

function court() {
  at(-78, 0.16, -23, 0, () => {
    box(32, 0.05, 20, 0, 0.03, 0, '#3a8f96')
    box(27, 0.06, 15.5, 0, 0.035, 0, '#d97a4a')
    const l = (w, d, x, z) => sheet(w, d, x, 0.075, z, '#fff4e2', 'plain', [-PI / 2, 0, 0])
    l(27, 0.1, 0, 7.7)
    l(27, 0.1, 0, -7.7)
    for (const x of [-13.5, 0, 13.5]) l(0.1, 15.5, x, 0)
    for (const s of [-1, 1]) {
      l(5.6, 0.1, s * 10.7, 2.4)
      l(5.6, 0.1, s * 10.7, -2.4)
      l(0.1, 4.9, s * 7.9, 0)
      at(s * 14.4, 0, 0, s > 0 ? -PI / 2 : PI / 2, () => {
        pole(0.2)
        cyl(0.1, 0.12, 3.6, 0, 1.8, 0, '#33343a', 'plain')
        box(0.1, 0.1, 1.4, 0, 3.4, 0.6, '#33343a', 'plain')
        box(1.8, 1.1, 0.05, 0, 3.5, 1.3, '#fbfbf8', 'plain', null, '')
        box(0.6, 0.45, 0.06, 0, 3.3, 1.31, '#d6402f', 'plain', null, '')
        ring(0.24, 0.02, 0, 3.05, 1.6, '#e0561f', 'plain', [PI / 2, 0, 0])
      })
    }
    ball(0.13, 3, 0.2, 2, '#cf6a2c', 'plain', null, 8)
  })
}

export const GYM = { bar: { x: -17.9, z: 66.5, h: 2.7 }, dips: { x: -13.65, z: 66.68 }, mat: { x: -14.2, z: 72.4 }, bag: { x: -5.6, z: 67 } }
function gym() {
  at(-11, 0, 69, 0, () => {
    const Y = '#edb836', K = '#26272b', steel = '#c9ccd1'
    box(26, 0.1, 12, 0, 0.02, 0, '#3a3a3f')
    box(25.4, 0.1, 11.4, 0, 0.03, 0, '#77635c')
    const post = (x, z, h) => {
      pole(0.12, x, z)
      cyl(0.065, 0.065, h, x, h / 2, z, Y, 'plain')
      cyl(0.14, 0.16, 0.1, x, 0.1, z, K, 'plain')
    }
    for (const x of [-10.5, -8.1, -5.7]) post(x, -2.5, 2.75)
    cyl(0.03, 0.03, 4.8, -8.1, 2.7, -2.5, steel, 'shiny', [0, 0, PI / 2])
    post(-5.7, -1.5, 2.75)
    for (let i = 1; i < 7; i++) box(0.04, 0.04, 1, -5.7, 0.38 * i, -2, steel, 'plain', null, '')
    for (const z of [-2.6, -2.05]) {
      for (const x of [-3.4, -1.9]) cyl(0.04, 0.04, 1.3, x, 0.65, z, Y, 'plain')
      cyl(0.035, 0.035, 1.7, -2.65, 1.3, z, steel, 'shiny', [0, 0, PI / 2])
    }
    at(1.6, 0, -1.6, 0, () => {
      solid(1.5, 2, 0, 0.1, 1.2)
      box(0.36, 0.12, 1.5, 0, 0.5, 0.3, '#b5342a', 'plain', null, '')
      for (const z of [-0.25, 0.85]) box(0.34, 0.45, 0.06, 0, 0.24, z, K, 'plain')
      for (const s of [-0.62, 0.62]) box(0.08, 1.15, 0.08, s, 0.58, -0.42, Y, 'plain')
      cyl(0.018, 0.018, 2.2, 0, 1.13, -0.34, '#d5d8dc', 'shiny', [0, 0, PI / 2])
      for (const s of [-1, 1]) for (const [q, r, c] of [[0.82, 0.24, K], [0.9, 0.24, '#3e78a8'], [0.97, 0.17, Y]]) cyl(r, r, 0.06, s * q, 1.13, -0.34, c, 'plain', [0, 0, PI / 2], 14)
    })
    at(5.4, 0, -2, 0, () => {
      for (const s of [-1.1, 1.1]) post(s, 0, 2.9)
      cyl(0.05, 0.05, 2.2, 0, 2.85, 0, Y, 'plain', [0, 0, PI / 2])
      cyl(0.012, 0.012, 0.6, 0, 2.5, 0, '#aaaaaa', 'plain', null, 4)
    })
    at(9.6, 0, -3, 0, () => {
      solid(2.3, 0.6, 0, 0, 1.2)
      for (const s of [-1.1, 1.1]) box(0.08, 1.1, 0.5, s, 0.55, 0, K, 'plain')
      for (const y of [0.4, 0.85]) box(2.2, 0.05, 0.45, 0, y, 0.03, '#8c9298', 'plain', null, '')
      for (let i = 0; i < 10; i++) for (const s of [-0.13, 0.13]) cyl(0.08, 0.08, 0.09, -0.88 + (i % 5) * 0.44, i < 5 ? 0.97 : 0.52, 0.05 + s, i % 2 ? '#2a2b30' : '#b5342a', 'plain', [PI / 2, 0, 0], 8)
    })
    ring(0.62, 0.24, 9.4, 0.34, 1.5, '#2d2d31', 'plain', [PI / 2, 0, 0.2])
    pole(0.85, 9.4, 1.5)
    for (const [x, z, c] of [[-7.6, 3, '#2f8a86'], [-3.2, 3.2, '#d9573c'], [2.6, 3.1, '#3e78a8']]) box(0.75, 0.05, 1.9, x, 0.12, z, c, 'plain')
    ball(0.13, 0.6, 0.22, 2.6, '#d9722e', 'plain', null, 8)
    sign(4.8, 1, words('LIFT, THEN SHIP', '#1f1d22', 0.72, '#fbf3e2'), -12.8, 2.6, 1.5, { both: true, r: [0, PI / 2, 0] })
    for (const z of [-0.8, 3.8]) {
      box(0.1, 3.1, 0.1, -12.86, 1.55, z, Y, 'plain')
      pole(0.12, -12.86, z)
    }
  })
}

function beach() {
  seed(31)
  for (let i = 0; i < 22; i++) {
    const x = -125 + i * 11.4 + rnd() * 3
    if ((x > -34 && x < 12) || (x > 33 && x < 46) || (x > -70 && x < -46)) continue
    umbrella(x, 70 + rnd() * 4 + (i % 2) * 7, pick(['#d9573c', '#2f8a86', '#e8ad3c', '#3e78a8']))
  }
  for (let i = 0; i < 12; i++) palm(-128 + i * 24 + rnd() * 8, 60 + rnd() * 3, 7 + rnd() * 2, 1.6)
  for (const s of [-4.5, 4.5]) {
    cyl(0.06, 0.06, 2.6, -58 + s, 1.3, 74, '#eeeeee', 'plain')
    pole(0.12, -58 + s, 74)
  }
  sheet(9, 0.95, -58, 2.05, 74, '#ffffff', 'net', null, 60, 6)
  // the pier and its lighthouse
  const { z0, z1 } = PIER
  at(39, 0.6, z0 + 1.7, 0, () => box(4, 0.1, 3.7, 0, 0.02, 0, '#a87d53', 'wood', [-0.286, 0, 0]))
  for (let i = 0; i < 52; i++) box(4, 0.09, 0.96, 39, 1.12, 61.4 + i, pick(['#a87d53', '#b48a5e', '#9d7349']), 'wood', null, '')
  for (let i = 0; i < 14; i++) for (const s of [-1.8, 1.8]) {
    cyl(0.14, 0.16, 2.6, 39 + s, 0.3, 61 + i * 4, '#6f5640', 'wall', null, 6)
    box(0.1, 1.1, 0.1, 39 + s, 1.7, 61 + i * 4, '#efe6d6', 'plain')
  }
  for (const s of [-1.8, 1.8]) {
    for (const y of [1.75, 2.2]) box(0.06, 0.06, 53, 39 + s, y, 86.6, '#efe6d6', 'plain', null, '')
    at(39 + s * 1.08, 0, 86.6, 0, () => solid(0.12, 53, 0, 0, 3))
  }
  at(39, 0, z1 + 2, 0, () => {
    pole(1.9)
    cyl(1.4, 1.8, 8, 0, 5, 0, '#f7f1e6', 'wall', null, 18)
    for (const y of [3.4, 6.3]) cyl(1.62 - (y - 3) * 0.05, 1.68 - (y - 3) * 0.05, 1.2, 0, y, 0, '#c9543a', 'wall', null, 18)
    cyl(1.8, 1.8, 0.2, 0, 9.1, 0, '#33343a', 'plain', null, 18)
    cyl(0.9, 0.9, 1.3, 0, 9.9, 0, '#ffe3a0', 'lit', null, 12)
    cyl(0.05, 1.25, 1, 0, 11, 0, '#c9543a', 'plain', null, 14)
    cyl(5, 6, 2, 0, 0.3, 0, '#a39482', 'wall', null, 12)
  })
  for (const [x, z, s, r] of [[-60, 150, 1.2, 0.3], [-14, 190, 1.5, -0.4], [90, 170, 1.1, 0.8], [10, 128, 0.7, 0.1]]) at(x, 0, z, r, () => {
    ball(3.3 * s, 0, 0.75 * s, 0, '#fbf6ec', 'plain', [1, 0.28, 0.32], 8)
    cyl(0.05, 0.06, 7 * s, 0, 4 * s, 0, '#d9c9ae', 'plain')
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute([0.15, 1.6 * s, 0, 0.15, 7.2 * s, 0, -3 * s, 1.6 * s, 0.3, 0.15, 1.6 * s, 0, -3 * s, 1.6 * s, 0.3, 0.15, 7.2 * s, 0, 0.25, 1.6 * s, 0, 2.9 * s, 1.5 * s, 0.1, 0.25, 6.4 * s, 0, 0.25, 1.6 * s, 0, 0.25, 6.4 * s, 0, 2.9 * s, 1.5 * s, 0.1], 3))
    g.computeVertexNormals()
    put(g, '#fffaf0', 'plain')
  })
}

function street() {
  seed(9)
  for (let x = -134; x < 135; x += 10.5) if (Math.abs(x - 6) > 3 && GAPS.every((g) => Math.abs(g - x) > 1.6)) palm(x, 52.4, 7.4 + rnd() * 2, 0.4 + rnd() * 0.7)
  for (const x of [-100, -86, -70, -56, -47, 46.5, 57.5, 71, 87, 100]) palm(x, 40.1, 6.6 + rnd() * 1.4, 0.4)
  for (let x = -126; x < 130; x += 21) if (x) lamp(x, 51.4, PI / 2)
  for (const X of [-52, 0, 52]) for (const z of [31, 14, -14, -32, -60, -78]) for (const s of [-1, 1]) if (z !== 31 || s < 0 || X) z % 4 ? tree(X + s * 6.1, z, 0.95) : lamp(X + s * 6, z, s > 0 ? PI : 0)
  for (const Z of [0, -46]) for (let x = -96; x < 100; x += 17) if (XS.every((q) => Math.abs(q - x) > 8)) tree(x, Z + 6.1 * (x % 2 ? 1 : -1), 0.85)
  for (let x = -94; x < 100; x += 26) if (GAPS.every((g) => Math.abs(g - x) > 4)) bench(x, 54.6, PI)
  for (const x of [-40, -8, 22, 48]) bin(x, 51.8)
  bin(7.4, 40)
  for (const [x, z] of [[30.6, 39.6], [40.6, 39.7]]) {
    pole(0.95, x, z)
    cyl(0.42, 0.42, 0.04, x, 0.92, z, '#efe6d6', 'plain', null, 14)
    cyl(0.04, 0.04, 0.75, x, 0.55, z, '#33343a', 'plain')
    for (const s of [-1, 1]) {
      box(0.4, 0.04, 0.4, x + s * 0.72, 0.62, z, '#2f6f73', 'plain', null, '')
      box(0.04, 0.5, 0.4, x + s * 0.92, 0.88, z, '#2f6f73', 'plain', null, '')
      box(0.3, 0.42, 0.3, x + s * 0.72, 0.4, z, '#33343a', 'plain')
    }
    cyl(0.045, 0.035, 0.16, x + 0.12, 1.02, z, '#c79768', 'plain')
    cyl(0.045, 0.035, 0.16, x - 0.13, 1.02, z + 0.1, '#c79768', 'plain')
  }
  car('sedan', '#8fa3ad', -20, 42.1, 0)
  car('hatch', '#c8452f', -38, 42.1, 0)
  car('sedan', '#f1ece2', 43, 42.1, 0)
  car('hatch', '#4f86a5', 68, 42.1, 0)
  car('hatch', '#dfb54a', -4.05, 12, PI / 2)
  car('sedan', '#33414d', -4.05, -20, PI / 2)
  car('hatch', '#e7e1d6', 4.05, 20, -PI / 2)
  car('sedan', '#8a3732', 30, 4.05, PI)
  car('sedan', '#b8bfc0', -66, 4.05, PI)
  car('hatch', '#58806b', -92, 42.1, 0)
  car('sport', '#e0a92f', -75.6, 38.6, -PI / 2)
  at(108, 0, 53, -0.5, () => {
    for (const s of [-3, 3]) cyl(0.14, 0.14, 6, s, 3, 0, '#55585e', 'plain')
    box(8.6, 4, 0.2, 0, 7.4, -0.06, '#33343a', 'plain')
    sign(8.2, 3.6, (g, W, H) => {
      g.fillStyle = '#f2c14b'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#221d29'
      g.font = '1.1px Anton'
      g.fillText('IT WORKS ON', 0.5, 1.55)
      g.fillText('MY MACHINE.', 0.5, 2.85)
    }, 0, 7.4, 0.08)
  })
  cat(8.9, 0.16, 39.3, 2.6, '#cfc6b8')
}

function hills(group) {
  const g = new T.PlaneGeometry(2400, 600, 110, 26)
  const p = g.attributes.position, c = []
  const wave = (x, y) => Math.abs(Math.sin(x * 0.0071 + 1.3 * Math.sin(y * 0.011)) * 0.6 + Math.sin(x * 0.0163 + y * 0.013) * 0.28 + Math.sin(x * 0.041 - y * 0.03) * 0.13 + Math.sin(x * 0.093 + y * 0.06) * 0.05)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), t = (y + 300) / 600
    const h = wave(x, y) * 120 * Math.min(1, t * 2.4)
    p.setXYZ(i, x, h - 4, -250 - (y + 300))
    const q = new T.Color('#87935f').lerp(new T.Color('#b49672'), Math.min(1, h / 80))
    c.push(q.r, q.g, q.b)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  g.computeVertexNormals()
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))
  m.matrixAutoUpdate = false
  group.add(m)
}

function sea(group) {
  const n = 128
  const d = new Uint8Array(n * n * 4)
  const h = (x, y) => [[3, 1, 1, 1], [-2, 5, 0.7, 2], [7, -4, 0.45, 3], [11, 9, 0.3, 4], [-9, 6, 0.2, 5]].reduce((a, [p, q, k, s]) => a + k * Math.sin(((x * p + y * q) / n) * 2 * PI + s), 0)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4
    d.set([128 - (h(x + 1, y) - h(x - 1, y)) * 130, 128 - (h(x, y + 1) - h(x, y - 1)) * 130, 255, 255], i)
  }
  const map = new T.DataTexture(d, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(230, 130)
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 4
  map.needsUpdate = true
  const mat = new T.MeshPhongMaterial({ color: '#2592a0', normalMap: map, normalScale: new T.Vector2(0.6, 0.6), shininess: 70, specular: '#ffcf9a', envMap: MAT.glass.envMap, combine: T.MixOperation, reflectivity: 0.28 })
  const m = new T.Mesh(new T.PlaneGeometry(2400, 1300), mat)
  m.rotation.x = -PI / 2
  m.position.set(0, 0.03, 91.4 + 650)
  group.add(m)
  const foam = texture(512, 64, (g) => {
    g.fillStyle = '#ffffff'
    g.beginPath()
    g.moveTo(0, 0)
    for (let i = 0; i <= 512; i += 8) g.lineTo(i, 26 + 13 * Math.sin((i / 512) * 2 * PI * 2) + 9 * Math.sin((i / 512) * 2 * PI * 5 + 1))
    g.lineTo(512, 0)
    g.fill()
  }, { repeat: true })
  foam.repeat.set(9, 1)
  const waves = [0.9, 0.35].map((o, i) => {
    const w = new T.Mesh(new T.PlaneGeometry(460, 2.4), new T.MeshBasicMaterial({ map: foam, transparent: true, opacity: o, depthWrite: false }))
    w.rotation.x = -PI / 2
    w.position.set(i * 11, 0.055 + i * 0.004, 92 + i * 2)
    group.add(w)
    return w
  })
  return (t) => {
    map.offset.set(t * 0.012, t * 0.02)
    waves[0].position.z = 91.9 + Math.sin(t * 0.7) * 0.55
    waves[1].position.z = 93.9 + Math.sin(t * 0.7 + 1) * 0.8
  }
}

export function buildWorld() {
  const group = new T.Group()
  MAT.pane ??= new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.22, depthWrite: false })
  ground()
  myPlace()
  studio()
  plaza()
  hospital()
  sitetest()
  buildings()
  court()
  gym()
  beach()
  street()
  flush(group)
  flushSigns(group)
  hills(group)
  const update = sea(group)
  return { group, update }
}
