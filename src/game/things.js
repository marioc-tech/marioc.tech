// Trees, cars, street furniture and houses.
import * as T from 'three'
import { at, ball, box, cyl, pick, pole, put, ring, rnd, sheet, sign, solid, tube, words } from './kit.js'

const PI = Math.PI
const frond = (() => {
  const g = new T.PlaneGeometry(3.1, 1.5, 6, 2).rotateX(-PI / 2).translate(1.55, 0, 0)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = p.getX(i) / 3.1
    p.setY(i, 0.62 * Math.sin(t * 2.2) - 1.95 * t * t * t - Math.abs(p.getZ(i)) * 0.42)
  }
  g.computeVertexNormals()
  const n = g.attributes.normal
  for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i) * 0.4, 1, n.getZ(i) * 0.4)
  return g
})()
const blob = [0, 1].map((k) => {
  const g = new T.IcosahedronGeometry(1, 2)
  const p = g.attributes.position
  const n = g.attributes.normal
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const s = 0.94 + 0.13 * Math.sin(x * 4.1 + k * 2) * Math.cos(z * 3.7 + k) + 0.1 * Math.sin(y * 6.3 + x * 3)
    p.setXYZ(i, x * s, y * s, z * s)
    n.setXYZ(i, x, y, z)
  }
  return g
})

export function palm(x, z, h = 8, l = 0.8, y = 0.1) {
  pole(0.32, x, z)
  at(x, y, z, rnd() * 6.3, () => {
    const c = new T.CatmullRomCurve3([[0, 0, 0], [l * 0.12, h * 0.35, 0], [l * 0.45, h * 0.7, 0], [l, h, 0]].map((a) => new T.Vector3(...a)))
    for (let i = 0; i < 9; i++) {
      const p = c.getPoint(i / 9), q = c.getPoint((i + 1) / 9)
      cyl(0.205 - 0.008 * i, 0.155 - 0.007 * i + (i ? 0 : 0.1), h / 9 + 0.04, (p.x + q.x) / 2, (p.y + q.y) / 2, 0, i % 2 ? '#93775a' : '#7e634b', 'wall', [0, 0, -(q.x - p.x) / (h / 9)], 7)
    }
    for (let i = 0; i < 15; i++) put(frond, pick(['#5b8a3e', '#73a049', '#4d7c39', '#86a653']), 'leaf', [l, h, 0], [0, i * 2.4, 0.42 - (i % 4) * 0.25 + rnd() * 0.1], [0.95 + rnd() * 0.25, 1, 1])
    ball(0.26, l, h - 0.12, 0, '#a5682f', 'plain', [1, 0.7, 1])
  })
}
export function tree(x, z, s = 1, y = 0.1) {
  pole(0.25 * s, x, z)
  at(x, y, z, rnd() * 6, () => {
    const h = 2.6 * s
    cyl(0.11 * s, 0.17 * s, h * 1.1, 0, h * 0.55, 0, '#6d5642', 'wall', null, 7)
    for (let i = 0; i < 6; i++) {
      const a = i * 1.26
      const r = i === 5 ? 0 : 0.95 * s
      put(blob[i % 2], pick(['#5f8a3c', '#73994a', '#527a39']), 'bush', [Math.cos(a) * r, h * 1.3 + (i % 2) * 0.45 * s + (i === 5 ? 0.75 * s : 0), Math.sin(a) * r], [rnd() * 3, rnd() * 3, 0], [1.05 * s, 0.85 * s, 1.05 * s])
    }
  })
}
export const bush = (x, y, z, s, c) => put(blob[rnd() * 2 | 0], c || pick(['#5f8a3c', '#73994a']), 'bush', [x, y, z], [rnd() * 3, rnd() * 3, 0], [s, s * 0.8, s])
export function lamp(x, z, ry = 0) {
  pole(0.14, x, z)
  at(x, 0.15, z, ry, () => {
    cyl(0.07, 0.1, 6, 0, 3, 0, '#3a3a40', 'plain', null, 6)
    box(1.7, 0.07, 0.09, 0.8, 5.95, 0, '#3a3a40', 'plain')
    box(0.7, 0.09, 0.24, 1.45, 5.9, 0, '#fff1cf', 'lit', null, '')
  })
}
export function trafficLight(x, z, ry) {
  pole(0.14, x, z)
  at(x, 0.15, z, ry, () => {
    cyl(0.08, 0.1, 3.6, 0, 1.8, 0, '#33343a', 'plain', null, 6)
    box(0.36, 1, 0.3, 0, 3.4, 0.05, '#1c1d21', 'plain')
    ;['#5a1712', '#5a4310', '#36e07a'].forEach((c, i) => ball(0.11, 0, 3.72 - i * 0.31, 0.19, c, 'lit', null, 5))
  })
}
export const bench = (x, z, ry) => at(x, 0.16, z, ry, () => {
  solid(2, 0.6, 0, -0.05, 0.5)
  box(2, 0.06, 0.52, 0, 0.46, 0, '#a8703f', 'wood')
  box(2, 0.42, 0.05, 0, 0.74, -0.28, '#a8703f', 'wood')
  for (const s of [-0.8, 0.8]) box(0.06, 0.46, 0.5, s, 0.23, 0, '#35353a', 'plain')
})
export const bin = (x, z) => {
  pole(0.3, x, z)
  cyl(0.24, 0.2, 0.85, x, 0.58, z, '#3f5a4c', 'plain', null, 10)
  cyl(0.27, 0.27, 0.08, x, 1.04, z, '#2d3d35', 'plain', null, 10)
}
export function umbrella(x, z, c) {
  pole(0.12, x, z)
  cyl(0.04, 0.05, 2.6, x, 1.3, z, '#f3ead9', 'plain', null, 5)
  for (let i = 0; i < 8; i++) put(new T.ConeGeometry(1.8, 0.62, 2, 1, true, (i * PI) / 4, PI / 4), i % 2 ? '#fff6e6' : c, 'plain', [x, 2.72, z])
  for (const s of [-1, 1]) at(x + s * 1.25, 0.05, z + 0.4, 0, () => {
    solid(0.7, 1.9, 0, -0.1, 0.4)
    box(0.68, 0.09, 1.35, 0, 0.32, 0.2, '#fbf4e7', 'plain')
    box(0.68, 0.09, 0.85, 0, 0.55, -0.75, '#fbf4e7', 'plain', [0.65, 0, 0])
    box(0.6, 0.28, 1.2, 0, 0.15, 0.2, '#b98a52', 'plain')
  })
}
export function cat(x, y, z, ry, c = '#d58b45') {
  at(x, y, z, ry, () => {
    ball(0.15, 0, 0.17, -0.02, c, 'plain', [0.72, 1.15, 0.95], 7)
    ball(0.095, 0, 0.4, 0.09, c, 'plain', [1, 0.88, 0.95], 7)
    ball(0.05, 0, 0.375, 0.155, '#f6efe4', 'plain', [1, 0.7, 0.8], 5)
    ball(0.07, 0, 0.2, 0.1, '#f6efe4', 'plain', [0.8, 1.3, 0.7], 5)
    for (const s of [-1, 1]) {
      put(new T.ConeGeometry(0.036, 0.075, 4), c, 'plain', [s * 0.055, 0.485, 0.08], [0, 0, -s * 0.2])
      ball(0.012, s * 0.038, 0.41, 0.175, '#1c2a16', 'plain', null, 4)
      cyl(0.028, 0.032, 0.17, s * 0.045, 0.085, 0.1, '#f6efe4', 'plain', null, 5)
    }
    tube([[0, 0.06, -0.13], [0.16, 0.05, -0.17], [0.24, 0.07, -0.02], [0.22, 0.12, 0.08]], 0.024, c, 'plain', 5, 8)
  })
}

// ---- cars, nose on +x. Shaped from slices along the length.
const SHAPES = {
  hatch: { L: 1.95, W: 0.84, belt: 0.9, roof: 1.47, hood: 0.86, a: [1.0, 0.3], b: [-1.86, -1.6] },
  sedan: { L: 2.25, W: 0.88, belt: 0.88, roof: 1.42, hood: 0.84, a: [1.05, 0.3], b: [-1.6, -0.95] },
  sport: { L: 2.12, W: 0.9, belt: 0.8, roof: 1.25, hood: 0.7, a: [0.95, 0.15], b: [-1.85, -0.65] },
  van: { L: 2.6, W: 0.98, belt: 1.2, roof: 2.3, hood: 1.15, a: [2.05, 1.5], b: [-2.56, -2.5] },
}
const hull = {}
function hullOf(type) {
  if (hull[type]) return hull[type]
  const s = SHAPES[type]
  const slices = [[-1, 0.86, -0.05, 0.16], [-0.96, 0.95, 0.0, 0.03], [-0.8, 1, 0.02, 0], [-0.3, 1, 0, 0], [0.4, 1, 0, 0], [0.72, 0.99, -0.02, 0], [0.93, 0.92, -0.06, 0.03], [1, 0.8, -0.13, 0.13]]
  const ringOf = ([x, w, top, lift]) => {
    const front = x > 0.45 ? s.hood + top : s.belt + top * 0.6
    const y0 = 0.27 + lift, W = s.W * w
    return [[-W * 0.9, y0], [-W, y0 + 0.14], [-W, front - 0.17], [-W * 0.93, front - 0.05], [-W * 0.72, front], [0, front + 0.025], [W * 0.72, front], [W * 0.93, front - 0.05], [W, front - 0.17], [W, y0 + 0.14], [W * 0.9, y0]].map(([z, y]) => [x * s.L, y, z])
  }
  const P = [], I = []
  const rows = slices.map(ringOf)
  rows.forEach((r) => r.forEach((p) => P.push(...p)))
  const n = rows[0].length
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) {
    const a = i * n + j, b = a + 1, c = a + n, d = c + 1
    I.push(a, b, c, b, d, c)
  }
  for (const [i, flip] of [[0, 0], [rows.length - 1, 1]]) for (let j = 1; j < n - 1; j++) {
    const a = i * n
    flip ? I.push(a, a + j, a + j + 1) : I.push(a, a + j + 1, a + j)
  }
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3))
  g.setIndex(I)
  g.computeVertexNormals()
  return (hull[type] = g)
}
const quad = (a, b, c, d) => {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c, ...d], 3))
  g.setIndex([0, 1, 2, 0, 2, 3])
  g.computeVertexNormals()
  return g
}
export function car(type, c, x, z, ry = 0, o = {}) {
  const s = SHAPES[type]
  at(x, 0.02, z, ry, () => {
    if (!o.moving) solid(Math.abs(Math.cos(ry)) > 0.5 ? s.L * 2 : s.L * 2, s.W * 2, 0, 0, 1.6)
    put(hullOf(type), c, 'shiny')
    const W = s.W, w2 = W * (type === 'van' ? 0.9 : 0.76), y0 = s.belt - 0.03, y1 = s.roof
    const [ax, ax2] = s.a, [bx, bx2] = s.b
    const p = (X, Y, Z) => [X, Y, Z]
    const mixed = (k) => [ax + (ax2 - ax) * k, bx + (bx2 - bx) * k, W * 0.95 + (w2 - W * 0.95) * k, y0 + (y1 - y0) * k]
    const face = (k0, k1, out, col, mat, inset) => {
      const [f0, r0, h0, Y0] = mixed(k0), [f1, r1, h1, Y1] = mixed(k1)
      put(quad(p(f0 + out, Y0, h0 - inset), p(f0 + out, Y0, -h0 + inset), p(f1 + out, Y1, -h1 + inset), p(f1 + out, Y1, h1 - inset)), col, mat)
      if (!(type === 'van' && out)) put(quad(p(r0 - out, Y0, -h0 + inset), p(r0 - out, Y0, h0 - inset), p(r1 - out, Y1, h1 - inset), p(r1 - out, Y1, -h1 + inset)), col, mat)
      const cutBack = type === 'van' && out ? f0 - 1.05 : r0 + inset * 1.4
      const parts = out && type !== 'van' ? [[f0 - inset * 1.3, (f0 + r0) / 2 + 0.2, f1 - inset * 0.6, (f0 + r0) / 2 + 0.2], [(f0 + r0) / 2 + 0.1, cutBack, (f0 + r0) / 2 + 0.1, r1 + inset * 0.7]] : [[f0 - (out ? inset : 0), out ? cutBack : r0, f1 - (out ? inset : 0), out ? cutBack : r1]]
      for (const sd of [-1, 1]) for (const [x0, x1, x2, x3] of parts) {
        const Z0 = sd * (h0 + out), Z1 = sd * (h1 + out)
        put(sd > 0 ? quad(p(x1, Y0, Z0), p(x0, Y0, Z0), p(x2, Y1, Z1), p(x3, Y1, Z1)) : quad(p(x0, Y0, Z0), p(x1, Y0, Z0), p(x3, Y1, Z1), p(x2, Y1, Z1)), col, mat)
      }
    }
    face(0, 1, 0, c, 'shiny', 0)
    face(0.12, 0.9, 0.012, '#2a3a47', 'glass', 0.12)
    const [f, r, h, Y] = mixed(1)
    put(quad(p(f, Y, h), p(f, Y, -h), p(r, Y, -h), p(r, Y, h)), c, 'shiny')
    for (const wx of [s.L * 0.63, -s.L * 0.62]) for (const k of [-1, 1]) {
      cyl(0.4, 0.4, 0.03, wx, 0.36, k * (W - 0.005), '#17171a', 'plain', [PI / 2, 0, 0], 12)
      cyl(0.33, 0.33, 0.22, wx, 0.33, k * (W - 0.07), '#242428', 'plain', [PI / 2, 0, 0], 12)
      cyl(0.2, 0.2, 0.24, wx, 0.33, k * (W - 0.07), '#c4c7cc', 'shiny', [PI / 2, 0, 0], 8)
    }
    for (const k of [-1, 1]) {
      box(0.09, 0.13, 0.34, s.L * 0.955, s.hood - 0.2, k * W * 0.62, '#fff4d8', 'lit', null, '')
      box(0.07, 0.11, 0.32, -s.L * 0.975, s.belt - 0.2, k * W * 0.62, '#c22a1e', 'lit', null, '')
    }
    box(0.03, 0.11, 0.5, -s.L * 1.005, 0.52, 0, '#f1efe6', 'plain')
    box(0.03, 0.11, 0.5, s.L * 1.0, 0.44, 0, '#f1efe6', 'plain')
    o.extra?.(s)
  })
}

// ---- houses, front on +z
const glassColour = '#40586a'
export function windowAt(x, y, z, w, h, o = {}) {
  const f = o.frame || '#efe6d8'
  box(w + 0.2, h + 0.2, 0.09, x, y, z + 0.02, f, 'wall', null, 'bk')
  sheet(w, h, x, y, z + 0.075, o.lit ? '#d9b27c' : glassColour, o.lit ? 'window' : 'glass')
  box(0.06, h, 0.03, x, y, z + 0.085, f, 'plain', null, 'tbk')
  box(w + 0.34, 0.08, 0.24, x, y - h / 2 - 0.12, z + 0.1, f, 'wall', null, 'k')
  if (o.shutters) for (const s of [-1, 1]) box(w * 0.48, h + 0.1, 0.06, x + s * (w * 0.76 + 0.05), y, z + 0.06, o.shutters, 'wall', null, 'bk')
}
export function solar(x, y, z) {
  for (const s of [0, 1.15]) box(1.05, 0.06, 1.7, x + s, y + 0.72, z, '#26394f', 'glass', [0.62, 0, 0])
  cyl(0.27, 0.27, 1.5, x + 0.55, y + 1.45, z - 0.75, '#e9e6df', 'plain', [0, 0, PI / 2], 8)
  box(1.3, 1.2, 0.05, x + 0.55, y + 0.6, z - 0.7, '#8b8b8b', 'plain')
}
function roof(w, d, h, c) {
  for (const [a, b, x, z] of [[w + 0.3, 0.24, 0, -0.1], [w + 0.3, 0.24, 0, -d + 0.1], [0.24, d, -w / 2, -d / 2], [0.24, d, w / 2, -d / 2]]) box(a, 0.75, b, x, h + 0.3, z, c)
  solar(-w * 0.3, h, -d * 0.35)
  if (rnd() > 0.5) solar(w * 0.12, h, -d * 0.4)
  box(2.6, 2.3, 2.8, w * 0.27, h + 1.15, -d * 0.68, c)
  if (rnd() > 0.5) cyl(0.55, 0.55, 1.2, -w * 0.25, h + 0.9, -d * 0.78, '#e8e8e6', 'plain', null, 10)
  if (rnd() > 0.55) for (let i = 0; i < 6; i++) box(0.42, 0.65 + rnd() * 0.3, 0.02, -1.3 + i * 0.52, h + 1.35, -d * 0.85, pick(['#fff', '#d9624a', '#4f86b0', '#f0c662', '#f3ece0']), 'plain', null, '')
}
export function house(x, z, ry, o) {
  at(x, 0.16, z, ry, () => {
    const w = o.w || 12, d = o.d || 12, n = o.n || 3, fh = 3.15, g = 4
    const h = g + (n - 1) * fh, c = o.c || '#f0dcc0', tr = o.tr || '#f6eee1'
    const bays = Math.max(2, Math.floor((w - 1) / 3.4)), sp = (w - 1) / bays
    solid(w, d, 0, -d / 2)
    box(w, h, d, 0, h / 2, -d / 2, c)
    box(w + 0.16, 0.5, d + 0.16, 0, 0.25, -d / 2, o.base || '#b9a48d')
    for (let f = 1; f < n; f++) box(w + 0.14, 0.16, d + 0.14, 0, g + (f - 1) * fh, -d / 2, tr, 'wall', null, '')
    roof(w, d, h, o.par || tr)
    const rc = '#4a4650'
    for (let f = 1; f < n; f++) {
      const y = g + (f - 1) * fh + 1.5
      for (let b = 0; b < bays; b++) {
        const X = -w / 2 + 0.5 + sp * (b + 0.5)
        if (o.bal && (b + f) % o.bal === 0) {
          const bw = sp * 0.86
          box(bw, 0.14, 1.35, X, y - 1.42, 0.65, tr, 'wall', null, 'k')
          sheet(bw, 0.95, X, y - 0.88, 1.3, rc, 'rail', null, bw / 0.6, 1)
          for (const s of [-1, 1]) sheet(1.3, 0.95, X + (s * bw) / 2, y - 0.88, 0.65, rc, 'rail', [0, PI / 2, 0], 2.2, 1)
          windowAt(X, y - 0.12, 0, 1.5, 2.35, { lit: rnd() > 0.55 })
          if (rnd() > 0.5) bush(X + sp * 0.28, y - 0.95, 1, 0.3, pick(['#5f8a3c', '#73994a', '#c2417a']))
        } else {
          windowAt(X, y, 0, 1.25, 1.6, { lit: rnd() > 0.55, shutters: o.sh })
          if (rnd() > 0.72) box(0.8, 0.55, 0.32, X + 1.2, y - 1.05, 0.18, '#e4e2dc', 'plain')
        }
      }
      if (!o.plain) for (const s of [-1, 1]) for (let k = 0; k < Math.floor(d / 4.2); k++) at((s * w) / 2, 0, -2.4 - k * 4.1, (s * PI) / 2, () => windowAt(0, y, 0, 1.15, 1.5, { lit: rnd() > 0.6, shutters: o.sh }))
    }
    if (o.shop) {
      const s = o.shop
      box(w - 0.5, 3.05, 0.1, 0, 1.75, 0.02, s.fr || '#33302f', 'plain')
      const nn = Math.max(3, Math.round(w / 3)), q = (w - 0.9) / nn, dr = nn >> 1
      for (let i = 0; i < nn; i++) {
        const X = -w / 2 + 0.45 + q * (i + 0.5)
        if (i === dr) {
          box(1.5, 2.75, 0.1, X, 1.45, 0.08, s.door || '#6b4630', 'plain')
          sheet(1.05, 1.9, X, 1.6, 0.14, '#d9ab6c', 'window')
        } else {
          sheet(q - 0.22, 2.4, X, 1.75, 0.08, '#d6a972', 'window')
          for (let k = 0; k < 3; k++) box(0.5, 0.4 + rnd() * 0.8, 0.03, X - 0.7 + k * 0.7, 0.95, 0.09, pick(['#7a5a48', '#c96b4a', '#4f7f8a', '#e8dcc6', '#2f3a44']), 'plain')
        }
      }
      if (s.aw) {
        const m = Math.round(w / 0.55)
        for (let i = 0; i < m; i++) {
          const k = (w - 0.3) / m, X = -w / 2 + 0.15 + k * (i + 0.5)
          box(k, 0.05, 1.9, X, 3.42, 0.88, i % 2 ? '#f5ecdd' : s.aw, 'wall', [0.36, 0, 0])
          box(k, 0.28, 0.03, X, 2.98, 1.78, i % 2 ? '#f5ecdd' : s.aw, 'plain', null, '')
        }
      }
      if (s.name) sign(Math.min(w * 0.72, s.name.length * 0.62 + 1.2), 1.02, words(s.name, s.fg || '#fff6e6', 0.62, s.bg || '#2e2a30'), 0, 4.12, s.aw ? 0.16 : 0.18)
    } else {
      box(1.7, 2.9, 0.12, 0, 1.5, 0.03, tr)
      box(1.35, 2.6, 0.1, 0, 1.4, 0.08, o.door || '#7a4a2f', 'wood')
      for (let b = 0; b < bays; b++) {
        const X = -w / 2 + 0.5 + sp * (b + 0.5)
        if (Math.abs(X) > 1.7) windowAt(X, 1.9, 0, 1.3, 1.6, { lit: rnd() > 0.55, shutters: o.sh })
      }
    }
  })
}
export { ring }
