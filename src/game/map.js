// The round map in the corner and the big map on the phone. Same street grid as the world.
import { XS, ZS, PIER, PLACES } from '../data/streets.js'

const SIZE = 1040 // the whole map picture, 2 pixels per metre
const px = (v) => (v + 260) * 2
let picture

function draw() {
  picture = document.createElement('canvas')
  picture.width = picture.height = SIZE
  const g = picture.getContext('2d')
  const r = (x0, z0, x1, z1, c) => {
    g.fillStyle = c
    g.fillRect(px(x0), px(z0), (x1 - x0) * 2, (z1 - z0) * 2)
  }
  r(-260, -260, 260, 260, '#4a4a52')
  for (let i = -5; i < 5; i++) for (let j = -6; j < 1; j++) r(i * 52 + 5, j * 46 + 5, i * 52 + 47, j * 46 + 41, '#d3c6b3')
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) r(XS[i] + 5, ZS[j] + 5, XS[i + 1] - 5, ZS[j + 1] - 5, '#e0d4c2')
  r(-260, 51, 260, 56.3, '#d8c7ae')
  r(-260, 56.3, 260, 92, '#efd6a4')
  r(-260, 92, 260, 260, '#3f97a5')
  const b = (x, z, w, d, c = '#bfae98') => r(x - w / 2, z - d, x + w / 2, z, c)
  r(-45, 10, -7, 36, '#94b06a')
  g.fillStyle = '#4aa6b5'
  g.beginPath()
  g.arc(px(-26), px(23), 9.5, 0, 7)
  g.fill()
  for (const x of [13, 27, 40, 64, 79, 94, -95, -81, -66]) b(x, 17.6, 11, 9)
  b(17, 37.4, 17, 14, '#17171a')
  r(8.5, 36.4, 25.5, 37.6, '#ff9e08')
  b(35.5, 37.4, 13, 12)
  b(63.6, 37.4, 12.5, 13, '#3a466a')
  b(79, 37.4, 13, 13, '#a1564e')
  b(94.5, 37.4, 12, 13)
  b(-80, 32.4, 13, 11, '#f7f2e8')
  b(-63.6, 37.4, 11, 11)
  b(-95.5, 37.4, 9, 12)
  b(-26, -8.6, 27, 15, '#f4f3ee')
  b(14.5, -8.6, 13, 12)
  b(35, -8.6, 14, 12, '#a9654a')
  for (const [x, w] of [[63, 12], [78, 14], [94, 12]]) b(x, -8.6, w, 12)
  r(-94, -33, -62, -13, '#cf6a3c')
  for (let i = -2; i < 2; i++) for (let k = 0; k < 3; k++) {
    b(i * 52 + 13 + k * 13, -54.6, 11, 11)
    b(i * 52 + 13 + k * 13, -74, 11, 10)
    if (i !== -2) b(i * 52 + 13 + k * 13, -28.4, 11, 9)
  }
  r(-24, 63, 2, 75, '#7a5f57')
  r(PIER.x0, 57, PIER.x1, PIER.z1 + 5, '#a87d53')
}

function badge(g, x, y, r, p, big) {
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fillStyle = p.colour
  g.fill()
  g.lineWidth = r * 0.22
  g.strokeStyle = '#fff'
  g.stroke()
  g.fillStyle = '#fff'
  g.font = `700 ${r * 1.25}px "Barlow Condensed"`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(big ? '★' : p.letter, x, y + r * 0.06)
}

// me: { x, z, yaw }, view: camera direction, goal: key of the place the job points to
export function roundMap(canvas, me, view, goal, health, energy) {
  if (!picture) draw()
  const g = canvas.getContext('2d')
  const S = canvas.width, c = S / 2, R = c * 0.86, zoom = S / 118
  g.clearRect(0, 0, S, S)
  g.save()
  g.beginPath()
  g.arc(c, c, c * 0.985, 0, 7)
  g.fillStyle = 'rgba(20,17,26,.82)'
  g.fill()
  g.beginPath()
  g.arc(c, c, R, 0, 7)
  g.clip()
  g.translate(c, c)
  g.rotate(view + Math.PI)
  g.scale(zoom / 2, zoom / 2)
  g.drawImage(picture, -px(me.x), -px(me.z))
  g.restore()
  const arc = (from, to, colour) => {
    g.beginPath()
    g.arc(c, c, c * 0.925, from, to, from > to)
    g.strokeStyle = colour
    g.lineWidth = c * 0.06
    g.lineCap = 'round'
    g.stroke()
  }
  const lo = Math.PI * 0.62, hi = Math.PI * 1.44
  arc(lo, hi, 'rgba(255,255,255,.2)')
  arc(lo, lo + (hi - lo) * health, '#6fd08c')
  const lo2 = Math.PI * 0.38, hi2 = -Math.PI * 0.44
  arc(lo2, hi2, 'rgba(255,255,255,.2)')
  if (energy > 0.02) arc(lo2, lo2 + (hi2 - lo2) * energy, energy < 0.25 ? '#ff5a45' : '#ffb02e')
  const a = view + Math.PI
  for (const [id, p] of Object.entries(PLACES)) {
    const dx = (p.x - me.x) * zoom, dz = (p.z - me.z) * zoom
    let x = dx * Math.cos(a) - dz * Math.sin(a), y = dx * Math.sin(a) + dz * Math.cos(a)
    const l = Math.hypot(x, y), edge = R - S * 0.055
    if (l > edge) {
      if (id !== goal && l > edge * 1.7) continue
      x *= edge / l
      y *= edge / l
    }
    badge(g, c + x, c + y, S * (id === goal ? 0.066 : 0.05), p, id === goal)
  }
  g.save()
  g.translate(c, c)
  g.rotate(view - me.yaw)
  g.beginPath()
  g.moveTo(0, -S * 0.066)
  g.lineTo(S * 0.048, S * 0.056)
  g.lineTo(0, S * 0.028)
  g.lineTo(-S * 0.048, S * 0.056)
  g.closePath()
  g.fillStyle = '#fff'
  g.strokeStyle = '#17131c'
  g.lineWidth = S * 0.014
  g.lineJoin = 'round'
  g.stroke()
  g.fill()
  g.restore()
}

export function bigMap(canvas, me, goal) {
  if (!picture) draw()
  const g = canvas.getContext('2d')
  const W = canvas.width, H = canvas.height, k = W / 232
  const X = (x) => (x + 116) * k, Z = (z) => H / 2 + (z - 8) * k
  g.drawImage(picture, px(-116), px(8) - (H / k), 232 * 2, (H / k) * 2, 0, 0, W, H)
  for (const [id, p] of Object.entries(PLACES)) badge(g, X(p.x), Z(p.z), W * (id === goal ? 0.034 : 0.027), p, id === goal)
  g.save()
  g.translate(X(me.x), Z(me.z))
  g.rotate(Math.PI - me.yaw)
  g.beginPath()
  g.moveTo(0, -W * 0.034)
  g.lineTo(W * 0.024, W * 0.028)
  g.lineTo(0, W * 0.014)
  g.lineTo(-W * 0.024, W * 0.028)
  g.closePath()
  g.fillStyle = '#fff'
  g.strokeStyle = '#17131c'
  g.lineWidth = W * 0.007
  g.stroke()
  g.fill()
  g.restore()
}
