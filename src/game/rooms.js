// The two places you can walk into: Cwd.studio and Mario's home.
import * as T from 'three'
import workUrl from '../assets/generated/work.webp'
import { projects } from '../data/projects.js'
import { MAT, at, ball, box, cwdLogo, cyl, flush, flushSigns, pick, pole, put, ring, rnd, seed, sheet, sign, solid, solids, poles, texture, tube, words } from './kit.js'
import { bush, cat } from './things.js'

const PI = Math.PI
const AMBER = '#ff9e08'

// Keeps the walls of a room apart from the walls of the street.
function room(build) {
  const keep = [solids.splice(0), poles.splice(0)]
  const group = new T.Group()
  const info = build(group)
  flush(group)
  flushSigns(group)
  const out = { group, solids: solids.splice(0), poles: poles.splice(0), ...info }
  solids.push(...keep[0])
  poles.push(...keep[1])
  group.visible = false
  return out
}
const walls = (w, d) => {
  solid(w, 0.4, 0, -d / 2 - 0.1)
  solid(w, 0.4, 0, d / 2 + 0.1)
  solid(0.4, d, -w / 2 - 0.1, 0)
  solid(0.4, d, w / 2 + 0.1, 0)
}

export const buildStudio = () => room((group) => {
  const W = 16, D = 12, H = 4.6
  walls(W, D)
  box(W, 0.1, D, 0, -0.05, 0, '#54473c', 'wood')
  box(W, H, 0.2, 0, H / 2, -D / 2 - 0.1, '#19191b')
  box(0.2, H, D, -W / 2 - 0.1, H / 2, 0, '#19191b')
  box(0.2, H, D, W / 2 + 0.1, H / 2, 0, '#6d4f2f', 'wood')
  box(W, H, 0.2, 0, H / 2, D / 2 + 0.1, '#19191b', 'wall', null, '')
  box(W, 0.1, D, 0, H + 0.05, 0, '#121214', 'plain', null, 't')
  for (const z of [-3.6, 0, 3.6]) box(W - 1, 0.05, 0.14, 0, H - 0.03, z, '#ffe7bd', 'lit', null, 't')
  for (const [w, d, x, z] of [[W, 0.06, 0, -D / 2 + 0.04], [0.06, D, -W / 2 + 0.04, 0], [0.06, D, W / 2 - 0.04, 0]]) {
    box(w, 0.06, d, x, 0.05, z, AMBER, 'lit', null, '')
    box(w, 0.06, d, x, H - 0.1, z, AMBER, 'lit', null, '')
  }
  // the work, on the back wall and the left wall
  const map = new T.TextureLoader().load(workUrl)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const screen = new T.MeshBasicMaterial({ map, toneMapped: false })
  const spots = []
  projects.forEach((p, i) => {
    const back = i < 5
    const k = back ? (i - 2) * 3 : (i - 6.5) * 2.75
    const [x, z, r] = back ? [k, -D / 2 + 0.06, 0] : [-W / 2 + 0.06, -k * 1 + 0.2, PI / 2]
    at(x, 2.1, z, r, () => {
      box(2.5, 1.62, 0.08, 0, 0, 0, AMBER, 'lit', null, 'k')
      box(2.42, 1.54, 0.08, 0, 0, 0.012, '#050506', 'plain', null, 'k')
      sign(2.4, 0.3, words(p.name, '#f4f3f1', 0.74, '#19191b'), 0, -1.02, 0.03, { k: 110 })
    })
    const g = new T.PlaneGeometry(2.3, 1.4375)
    const u = g.attributes.uv
    for (let q = 0; q < 4; q++) u.setXY(q, ((p.spot % 3) + u.getX(q)) / 3, 1 - (((p.spot / 3) | 0) + 1 - u.getY(q)) / 3)
    const m = new T.Mesh(g, screen)
    m.position.set(x + (back ? 0 : 0.07), 2.1, z + (back ? 0.07 : 0))
    m.rotation.y = r
    group.add(m)
    spots.push({ project: p, x: x + (back ? 0 : 1.3), z: z + (back ? 1.3 : 0), face: back ? PI : -PI / 2 })
  })
  // logo, slogan and the big dot
  at(W / 2 - 0.02, 0, 0, -PI / 2, () => {
    sign(5.6, 1, (g, w, h) => cwdLogo(g, w, h, 0.1), 0.2, 3.5, 0.02, { clear: true, glow: true })
    sign(5.6, 1.5, (g) => {
      g.fillStyle = '#f4f3f1'
      g.font = '500 .56px "Geist Variable", sans-serif'
      g.fillText('Your website should', 0.1, 0.6)
      g.fillText('bring you work.', 0.1, 1.24)
    }, 0.2, 2.2, 0.02, { clear: true, glow: true })
  })
  ball(0.55, 5.6, 0.56, -4.4, AMBER, 'lit', null, 14)
  pole(0.7, 5.6, -4.4)
  // the computer you can use
  at(4.2, 0, 0.6, 0, () => {
    solid(3, 1.1)
    box(3, 0.08, 1.1, 0, 0.76, 0, '#c99a5e', 'wood', null, '')
    for (const s of [-1.4, 1.4]) box(0.08, 0.74, 1, s, 0.37, 0, '#1b1b1d', 'plain')
    box(1.5, 0.86, 0.05, 0, 1.33, 0.15, '#0c0c0e', 'plain', null, '')
    box(0.3, 0.3, 0.05, 0, 0.92, 0.18, '#222222', 'plain')
    box(0.5, 0.02, 0.18, 0, 0.81, -0.25, '#e9e6df', 'plain')
    at(0, 0, 0, PI, () => sign(1.42, 0.78, (g, w, h) => {
      g.fillStyle = '#050505'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#f4f3f1'
      g.font = '500 .13px "Geist Variable", sans-serif'
      g.fillText('Your website should', 0.08, 0.32)
      g.fillText('bring you work.', 0.08, 0.47)
      g.fillStyle = AMBER
      g.fillRect(0.08, 0.56, 0.36, 0.09)
      g.fillRect(0.08, 0.1, 0.05, 0.05)
    }, 0, 1.33, -0.12, { glow: true, k: 260 }))
    box(0.5, 0.1, 0.5, 0, 0.48, -1.15, '#2d2d30', 'plain', null, '')
    cyl(0.04, 0.04, 0.45, 0, 0.24, -1.15, '#777777', 'plain')
    cyl(0.26, 0.28, 0.05, 0, 0.03, -1.15, '#2d2d30', 'plain')
  })
  // sofa, table and plants
  at(-3.6, 0, 3.7, 0, () => {
    solid(3.2, 1.1)
    box(3.2, 0.42, 1.1, 0, 0.24, 0, '#3a3a3e', 'plain')
    box(3.2, 0.5, 0.26, 0, 0.62, 0.42, '#3a3a3e', 'plain')
    for (const s of [-1.5, 1.5]) box(0.24, 0.62, 1.1, s, 0.34, 0, '#3a3a3e', 'plain')
    box(0.5, 0.4, 0.16, -0.9, 0.62, 0.2, AMBER, 'plain', [-0.2, 0.2, 0])
    box(0.5, 0.4, 0.16, 0.8, 0.62, 0.2, '#efe6d8', 'plain', [-0.2, -0.2, 0])
  })
  box(3.6, 0.02, 2.4, -3.6, 0.01, 2.4, '#8a6a3c', 'plain')
  for (const [x, z] of [[-7.2, 5.2], [7.2, 5.2], [7.2, -5.2]]) {
    cyl(0.32, 0.26, 0.55, x, 0.28, z, '#19191b', 'plain', null, 12)
    for (let i = 0; i < 4; i++) bush(x + (rnd() - 0.5) * 0.4, 0.9 + i * 0.28, z + (rnd() - 0.5) * 0.4, 0.36)
    pole(0.4, x, z)
  }
  box(2.4, 3, 0.06, 0, 1.5, D / 2 - 0.02, '#ffe9c4', 'lit')
  for (const s of [-1.3, 1.3]) box(0.16, 3.2, 0.14, s, 1.6, D / 2 - 0.04, AMBER, 'lit', null, '')
  return { spots, start: { x: 0, z: 4.6, yaw: PI }, exit: { x: 0, z: 5.1 }, computer: { x: 4.2, z: -0.75, face: 0 }, w: W, d: D, h: H, light: '#ffcf8f' }
})

function sunsetPicture() {
  return texture(1024, 540, (g) => {
    const s = g.createLinearGradient(0, 0, 0, 350)
    ;[[0, '#5b78ab'], [0.45, '#d98f8c'], [0.85, '#ffab5e'], [1, '#ffd28a']].forEach(([a, b]) => s.addColorStop(a, b))
    g.fillStyle = s
    g.fillRect(0, 0, 1024, 350)
    const r = g.createRadialGradient(700, 312, 6, 700, 312, 270)
    r.addColorStop(0, '#fff6d8')
    r.addColorStop(0.12, '#ffe3a0')
    r.addColorStop(1, 'rgba(255,180,95,0)')
    g.fillStyle = r
    g.fillRect(0, 0, 1024, 350)
    const q = g.createLinearGradient(0, 346, 0, 475)
    q.addColorStop(0, '#e9a36c')
    q.addColorStop(0.2, '#4f8f9b')
    q.addColorStop(1, '#1d6f80')
    g.fillStyle = q
    g.fillRect(0, 346, 1024, 130)
    g.fillStyle = '#ffe6b0'
    for (let i = 0; i < 120; i++) {
      const y = 348 + rnd() * 118, w = (y - 340) * 0.6 * rnd() + 5
      g.globalAlpha = 0.5 * rnd() + 0.15
      g.fillRect(700 - w / 2 + (rnd() - 0.5) * (y - 338) * 1.2, y, w, 2)
    }
    g.globalAlpha = 1
    g.fillStyle = '#e6c793'
    g.fillRect(0, 470, 1024, 70)
  })
}

export const PIANO = { x: 1.75, z: -1.0, sit: -0.47, keys: 0.84, seat: 0.5 }
export const buildHome = () => room((group) => {
  const W = 9.4, D = 6.8, H = 3.1
  seed(12)
  walls(W, D)
  box(W, 0.1, D, 0, -0.05, 0, '#c4966a', 'wood')
  for (let i = 1; i < 20; i++) sheet(0.012, D, -W / 2 + (i * W) / 20, 0.004, 0, '#7d5835', 'plain', [-PI / 2, 0, 0])
  box(W, H, 0.15, 0, H / 2, -D / 2 - 0.07, '#efe6d8')
  box(0.15, H, D, -W / 2 - 0.07, H / 2, 0, '#e4d8c8')
  box(0.15, H, D, W / 2 + 0.07, H / 2, 0, '#efe6d8')
  box(W, H, 0.15, 0, H / 2, D / 2 + 0.07, '#e4d8c8', 'wall', null, '')
  box(W, 0.1, D, 0, H + 0.05, 0, '#f4ecdf', 'plain', null, 't')
  for (const x of [-2.4, 2.4]) box(0.16, 0.2, D, x, H - 0.09, 0, '#8b5e3a', 'wood', null, 't')
  // window
  const wx = 2.35, ww = 4.1, wh = 2.15
  const view = new T.Mesh(new T.PlaneGeometry(ww, wh), new T.MeshBasicMaterial({ map: sunsetPicture(), toneMapped: false }))
  view.position.set(wx, 1.72, -D / 2 + 0.02)
  group.add(view)
  for (const y of [1.72 - wh / 2, 1.72 + wh / 2]) box(ww + 0.2, 0.1, 0.14, wx, y, -D / 2 + 0.06, '#2b2930', 'plain', null, '')
  for (let i = 0; i < 4; i++) box(0.08, wh, 0.12, wx - ww / 2 + (i * ww) / 3, 1.72, -D / 2 + 0.06, '#2b2930', 'plain')
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) cyl(0.055, 0.06, 2.5, wx + s * (ww / 2 + 0.12) + s * i * 0.07, 1.68, -D / 2 + 0.16 + (i % 2) * 0.05, '#f3e6d2', 'plain', null, 6)
  // rug and piano
  for (const [r, c, y] of [[1.75, '#8a3a34', 0.004], [1.55, '#e8d3b3', 0.007], [1.4, '#a34a40', 0.01]]) cyl(r, r, 0.012, 1.75, y, -0.75, c, 'plain', null, 32)
  at(PIANO.x, 0, PIANO.z, 0, () => {
    solid(1.42, 0.4)
    box(1.42, 0.13, 0.34, 0, 0.76, 0, '#141416', 'shiny', null, '')
    box(1.42, 0.03, 0.12, 0, 0.83, -0.12, '#0c0c0e', 'shiny')
    for (let i = 0; i < 52; i++) box(0.0235, 0.018, 0.15, -0.65 + i * 0.0255, 0.83, 0.07, '#fdfbf4', 'plain')
    for (let i = 0; i < 51; i++) if (![1, 4].includes(i % 7)) box(0.012, 0.02, 0.095, -0.637 + i * 0.0255, 0.845, 0.035, '#111111', 'plain')
    for (const s of [-0.6, 0.6]) box(0.05, 0.72, 0.3, s, 0.36, 0, '#8a5d38', 'wood')
    box(1.2, 0.16, 0.03, 0, 0.3, -0.1, '#8a5d38', 'wood')
    box(0.52, 0.32, 0.012, 0, 1.03, -0.14, '#fff9ec', 'plain', [-0.22, 0, 0])
  })
  box(0.72, 0.09, 0.34, 1.75, 0.46, -0.5, '#1c1a1d', 'plain', null, '')
  for (const a of [-0.3, 0.3]) for (const b of [-0.12, 0.12]) box(0.04, 0.42, 0.04, 1.75 + a, 0.21, -0.5 + b, '#6b4630', 'wood')
  // guitar on its stand
  at(0.28, 0.32, -2.45, 0.35, () => {
    const c = '#c98238', tilt = [-0.16, 0, 0]
    cyl(0.2, 0.2, 0.09, 0, 0, 0, c, 'shiny', [PI / 2 - 0.16, 0, 0], 20)
    cyl(0.15, 0.15, 0.09, 0, 0.27, -0.044, c, 'shiny', [PI / 2 - 0.16, 0, 0], 20)
    cyl(0.052, 0.052, 0.096, 0, 0.13, -0.02, '#1c100b', 'plain', [PI / 2 - 0.16, 0, 0], 14)
    box(0.055, 0.62, 0.03, 0, 0.66, -0.06, '#3b2418', 'wood', tilt)
    box(0.075, 0.17, 0.025, 0, 1.04, -0.12, '#2a1810', 'wood', tilt)
    pole(0.3)
  })
  // desk
  at(-2.55, 0, -2.6, 0, () => {
    solid(2.5, 0.9)
    box(2.5, 0.05, 0.85, 0, 0.75, 0, '#8b5e3a', 'wood', null, '')
    for (const s of [-1.15, 1.15]) for (const z of [-0.35, 0.35]) box(0.06, 0.74, 0.06, s, 0.37, z, '#222222', 'plain')
    box(1.25, 0.56, 0.035, -0.15, 1.22, -0.2, '#101013', 'plain', null, '')
    box(0.05, 0.25, 0.05, -0.15, 0.9, -0.24, '#222222', 'plain')
    box(0.34, 0.015, 0.22, -0.15, 0.785, -0.22, '#222222', 'plain')
    sign(1.2, 0.5, (g, w, h) => {
      g.fillStyle = '#0c0a12'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#ffffff'
      g.font = '.15px Anton'
      g.fillText('MARIO C.', 0.09, 0.24)
      g.fillStyle = '#b9aede'
      g.font = '500 .05px "Geist Variable", sans-serif'
      g.fillText('I build apps and websites.', 0.09, 0.33)
      g.fillStyle = '#7c3aed'
      g.fillRect(0.09, 0.38, 0.24, 0.055)
      g.fillStyle = '#2a2438'
      g.fillRect(0.74, 0.08, 0.38, 0.35)
    }, -0.15, 1.22, -0.178, { glow: true, k: 420 })
    box(0.5, 0.018, 0.16, -0.15, 0.785, 0.18, '#dedad3', 'plain')
    ball(0.035, 0.22, 0.79, 0.2, '#f4f2ec', 'plain', [1, 0.5, 1.5])
    cyl(0.04, 0.036, 0.09, -0.72, 0.82, 0.16, '#f0e9dc', 'plain', null, 12)
    bush(-1.05, 1, -0.15, 0.17)
    cyl(0.08, 0.06, 0.14, -1.05, 0.84, -0.15, '#c46a45', 'plain')
  })
  // neon, shelves, drone and hackathon cup
  sign(1.15, 0.62, (g) => {
    g.strokeStyle = '#c9a6ff'
    g.lineWidth = 0.045
    g.lineCap = g.lineJoin = 'round'
    g.shadowColor = '#8b4dff'
    g.shadowBlur = 18
    g.beginPath()
    for (const p of [[0.36, 0.14, 0.16, 0.31, 0.36, 0.48], [0.79, 0.14, 0.99, 0.31, 0.79, 0.48]]) {
      g.moveTo(p[0], p[1])
      g.lineTo(p[2], p[3])
      g.lineTo(p[4], p[5])
    }
    g.moveTo(0.66, 0.1)
    g.lineTo(0.49, 0.52)
    g.stroke()
    g.stroke()
  }, -1.45, 2.3, -D / 2 + 0.04, { clear: true, glow: true, k: 220 })
  for (const y of [1.95, 2.45]) box(1.35, 0.045, 0.26, -3.35, y, -D / 2 + 0.15, '#8b5e3a', 'wood', null, '')
  for (let i = 0; i < 11; i++) box(0.035 + rnd() * 0.03, 0.2 + rnd() * 0.09, 0.17, -3.92 + i * 0.062, 2.09, -D / 2 + 0.14, pick(['#c9543a', '#2f6f73', '#f0c662', '#3e78a8', '#efe6d6', '#3b3742']), 'plain')
  cyl(0.075, 0.035, 0.13, -3.05, 2.09, -D / 2 + 0.15, '#e8b63f', 'shiny', null, 12)
  for (const s of [-1, 1]) ring(0.04, 0.009, -3.05 + s * 0.075, 2.1, -D / 2 + 0.15, '#e8b63f', 'shiny')
  at(-3.2, 2.56, -D / 2 + 0.18, 0.3, () => {
    box(0.2, 0.05, 0.09, 0, 0, 0, '#1b1b1e', 'plain')
    for (const a of [PI / 4, -PI / 4]) {
      box(0.42, 0.018, 0.03, 0, 0, 0, '#2c2c30', 'plain', [0, a, 0])
      for (const s of [-1, 1]) box(0.19, 0.004, 0.018, Math.cos(a) * 0.2 * s, 0.05, -Math.sin(a) * 0.2 * s, '#e0447c', 'plain', [0, rnd() * 3, 0])
    }
  })
  // bike on the wall
  at(-W / 2 + 0.2, 1.75, 0.15, PI / 2, () => {
    const bl = '#1d1d20', o = '#e8893a'
    for (const x of [-0.5, 0.5]) {
      ring(0.33, 0.018, x, 0, 0, bl, 'plain', null, PI * 2, 24)
      for (let i = 0; i < 7; i++) box(0.004, 0.66, 0.004, x, 0, 0, '#cfcfcf', 'plain', [0, 0, (i * PI) / 7])
    }
    const L = (a, b, w = 0.017, c = o) => tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], b], w, c, 'plain', 5, 2)
    const bb = [-0.06, -0.06, 0], s = [-0.2, 0.4, 0], h = [0.33, 0.42, 0], h2 = [0.36, 0.3, 0]
    L(bb, s)
    L(s, h)
    L(bb, h2)
    L([-0.5, 0, 0], bb, 0.012)
    L([-0.5, 0, 0], s, 0.011)
    L(h2, [0.5, 0, 0], 0.014, bl)
    L(h2, [0.31, 0.53, 0], 0.016)
    box(0.24, 0.04, 0.09, -0.23, 0.48, 0, bl, 'plain', null, '')
    tube([[0.31, 0.53, 0], [0.42, 0.55, 0], [0.47, 0.47, 0], [0.4, 0.4, 0]], 0.014, bl, 'plain')
  })
  // bed with the cat on it
  at(-3.35, 0, 2.1, 0, () => {
    solid(2.3, 1.7)
    box(2.2, 0.26, 1.7, 0, 0.16, 0, '#8b5e3a', 'wood')
    box(2.12, 0.24, 1.62, 0, 0.4, 0, '#f6efe3', 'plain')
    box(1.5, 0.12, 1.68, 0.32, 0.52, 0, '#37505c', 'plain')
    for (const z of [-0.38, 0.38]) ball(0.3, -0.78, 0.6, z, '#fffaf0', 'plain', [0.75, 0.36, 1.05], 8)
  })
  cat(-2.75, 0.57, 1.85, 1.2)
  ball(0.122, 3.75, 0.13, 1.7, '#cf6a2c', 'plain', null, 12)
  at(4.2, 0, -2.7, 0, () => {
    pole(0.35)
    cyl(0.24, 0.18, 0.42, 0, 0.21, 0, '#efe2cf', 'plain', null, 14)
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4, l = 0.5 + rnd() * 0.5
      tube([[0, 0.4, 0], [Math.cos(a) * l * 0.3, 0.75 + l * 0.45, Math.sin(a) * l * 0.3], [Math.cos(a) * l * 0.7, 0.7 + l * 0.6, Math.sin(a) * l * 0.7]], 0.007, '#4d7038', 'plain', 4, 4)
      ball(0.17, Math.cos(a) * l * 0.78, 0.68 + l * 0.6, Math.sin(a) * l * 0.78, pick(['#4f7a3a', '#5f8f45', '#44692f']), 'plain', [1.1, 0.12, 0.8], 6)
    }
  })
  cyl(0.012, 0.012, 1.5, 3.75, 0.75, -2.6, '#222222', 'plain', null, 5)
  cyl(0.16, 0.2, 0.26, 3.75, 1.6, -2.6, '#ffe4b0', 'lit', null, 14)
  at(-W / 2 + 0.02, 0, 0, PI / 2, () => sign(0.6, 0.8, (g, w, h) => {
    g.fillStyle = '#f2c14b'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#221d29'
    g.font = '.17px Anton'
    ;['MAKE', 'IT', 'WORK'].forEach((t, i) => g.fillText(t, 0.06, 0.3 + i * 0.2))
  }, 2.1, 1.75, 0, { k: 200 }))
  box(1.2, 2.3, 0.06, 0.6, 1.15, D / 2 - 0.02, '#6d28d9', 'shiny', null, '')
  box(0.05, 0.3, 0.06, 0.15, 1.1, D / 2 - 0.08, '#e6c277', 'plain')
  return { start: { x: 0.6, z: 2.6, yaw: PI }, exit: { x: 0.6, z: 2.9 }, computer: { x: -2.6, z: -1.65, face: PI }, piano: { x: 1.75, z: 0.45, face: PI }, guitar: { x: 0.35, z: -1.7, face: PI }, bed: { x: -1.75, z: 2.1, face: -PI / 2 }, w: W, d: D, h: H, light: '#ffd2a0' }
})
