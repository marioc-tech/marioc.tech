// Small building blocks for the world. Everything is added to big shared
// meshes, one per material and area, so a phone only has a few things to draw.
import * as T from 'three'

const CELL = 60
let store = new Map()
let M = new T.Matrix4()
const stack = []
export const solids = [] // walls the player cannot walk through
export const poles = []

let seedValue = 5
export const seed = (n) => { seedValue = n }
export const rnd = () => (seedValue = (seedValue * 16807) % 2147483647) / 2147483647
export const pick = (a) => a[(rnd() * a.length) | 0]

export function at(x, y, z, ry, fn) {
  stack.push(M.clone())
  M.multiply(new T.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z))
  fn()
  M = stack.pop()
}

const v = new T.Vector3(), nm = new T.Matrix3(), mm = new T.Matrix4(), cc = new T.Color()
const colours = new Map()
const colour = (c) => {
  if (!colours.has(c)) colours.set(c, cc.set(c).toArray())
  return colours.get(c)
}
function bucket(mat, x, z) {
  const key = `${mat}|${Math.floor(x / CELL)}|${Math.floor(z / CELL)}`
  if (!store.has(key)) store.set(key, { mat, p: [], n: [], c: [], u: [], i: [] })
  return store.get(key)
}

export function put(geo, c, mat = 'wall', pos = [0, 0, 0], rot, scale) {
  mm.compose(v.set(...pos), new T.Quaternion().setFromEuler(new T.Euler(...(rot || [0, 0, 0]))), new T.Vector3(...(scale || [1, 1, 1])))
  mm.premultiply(M)
  nm.getNormalMatrix(mm)
  const b = bucket(mat, mm.elements[12], mm.elements[14])
  const base = b.p.length / 3
  const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv
  const k = colour(c)
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i).applyMatrix4(mm)
    b.p.push(v.x, v.y, v.z)
    v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize()
    b.n.push(v.x, v.y, v.z)
    b.c.push(k[0], k[1], k[2])
    b.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0)
  }
  if (geo.index) for (let i = 0; i < geo.index.count; i++) b.i.push(base + geo.index.getX(i))
  else for (let i = 0; i < P.count; i++) b.i.push(base + i)
}

const cache = {}
const unit = new T.BoxGeometry(1, 1, 1)
// Boxes without the faces nobody sees: b is the underside, k the back.
const part = (skip) => (cache['b' + skip] ??= (() => {
  const g = unit.clone()
  const order = { r: 0, l: 1, t: 2, b: 3, f: 4, k: 5 }
  const keep = Object.entries(order).filter(([n]) => !skip.includes(n)).flatMap(([, f]) => Array.from(unit.index.array.slice(f * 6, f * 6 + 6)))
  const used = [...new Set(keep)]
  const out = new T.BufferGeometry()
  for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) {
    const src = g.attributes[name].array
    out.setAttribute(name, new T.Float32BufferAttribute(used.flatMap((i) => Array.from(src.slice(i * size, i * size + size))), size))
  }
  out.setIndex(keep.map((i) => used.indexOf(i)))
  return out
})())
export const box = (w, h, d, x, y, z, c, mat, r, skip = 'b') => put(part(r ? '' : skip), c, mat, [x, y, z], r, [w, h, d])
export const cyl = (a, b, h, x, y, z, c, mat, r, n = 8) => put((cache[[a, b, n]] ??= new T.CylinderGeometry(a, b, 1, n)), c, mat, [x, y, z], r, [1, h, 1])
export const ball = (r, x, y, z, c, mat, s, n = 6) => put((cache['s' + n] ??= new T.SphereGeometry(1, (n * 1.5) | 0, n)), c, mat, [x, y, z], null, s ? s.map((q) => q * r) : [r, r, r])
export const tube = (pts, r, c, mat, n = 5, seg) => put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), seg || pts.length * 3, r, n), c, mat)
export const ring = (r, t, x, y, z, c, mat, rot, arc = Math.PI * 2, n = 16) => put(new T.TorusGeometry(r, t, 5, n, arc), c, mat, [x, y, z], rot)
export const sheet = (w, h, x, y, z, c, mat, rot, ru = 1, rv = 1) => {
  const g = new T.PlaneGeometry(w, h)
  const u = g.attributes.uv
  for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * ru, u.getY(i) * rv)
  put(g, c, mat, [x, y, z], rot)
}

// Solid things. Turned objects may only be turned by quarter turns here.
export function solid(w, d, x = 0, z = 0, h = 9) {
  const a = new T.Vector3(x - w / 2, 0, z - d / 2).applyMatrix4(M)
  const b = new T.Vector3(x + w / 2, 0, z + d / 2).applyMatrix4(M)
  solids.push([Math.min(a.x, b.x), Math.max(a.x, b.x), Math.min(a.z, b.z), Math.max(a.z, b.z), h])
}
export function pole(r, x = 0, z = 0) {
  const a = new T.Vector3(x, 0, z).applyMatrix4(M)
  poles.push([a.x, a.z, r])
}
export const place = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(M)

// ---- materials
const canvas = (w, h, draw) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  return c
}
export const texture = (w, h, draw, o = {}) => {
  const t = new T.CanvasTexture(canvas(w, h, draw))
  if (o.srgb !== false) t.colorSpace = T.SRGBColorSpace
  if (o.repeat) t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = o.aniso || 4
  return t
}
// One grey noise picture gives every surface some dirt and grain.
const grain = texture(256, 256, (g, w, h) => {
  const layer = (n) => {
    const s = canvas(n, n, (k) => {
      const d = k.createImageData(n, n)
      for (let i = 0; i < n * n; i++) {
        const a = Math.random() * 255
        d.data.set([a, a, a, 255], i * 4)
      }
      k.putImageData(d, 0, 0)
    })
    g.imageSmoothingEnabled = true
    g.drawImage(s, 0, 0, n, n, 0, 0, w, h)
  }
  g.globalAlpha = 1
  layer(8)
  g.globalAlpha = 0.5
  layer(24)
  g.globalAlpha = 0.4
  layer(64)
  g.globalAlpha = 0.35
  layer(256)
}, { repeat: true, srgb: false })

const dirty = (options, code) => {
  const m = new T.MeshLambertMaterial({ vertexColors: true, ...options })
  m.onBeforeCompile = (s) => {
    s.uniforms.grain = { value: grain }
    s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader = 'varying vec3 vW;\nuniform sampler2D grain;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n{${code}}`)
  }
  m.customProgramCacheKey = () => code
  return m
}
const cut = (map, side = T.DoubleSide) => new T.MeshLambertMaterial({ vertexColors: true, map, alphaTest: 0.5, side })

const railTexture = texture(64, 64, (g) => {
  g.fillStyle = '#fff'
  g.fillRect(0, 0, 64, 6)
  g.fillRect(0, 56, 64, 5)
  for (let i = 0; i < 4; i++) g.fillRect(4 + i * 16, 0, 5, 64)
}, { repeat: true })
const leafTexture = texture(256, 128, (g) => {
  g.strokeStyle = '#fff'
  g.lineCap = 'round'
  g.lineWidth = 5
  g.beginPath()
  g.moveTo(0, 64)
  g.lineTo(250, 64)
  g.stroke()
  for (let i = 1; i < 27; i++) {
    const x = i * 9
    const l = 58 * Math.sin(Math.PI * Math.min(1, (i / 27) * 0.84 + 0.16)) + 4
    g.lineWidth = 6.5
    for (const s of [-1, 1]) {
      g.beginPath()
      g.moveTo(x, 64)
      g.quadraticCurveTo(x + 8, 64 + s * l * 0.6, x + 20, 64 + s * l)
      g.stroke()
    }
  }
})
const netTexture = texture(32, 32, (g) => {
  g.strokeStyle = '#fff'
  g.lineWidth = 3
  g.strokeRect(0, 0, 32, 32)
}, { repeat: true })

export const skyTexture = (night) => texture(512, 256, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h * 0.52)
  const stops = night ? ['#070a1d', '#161a44', '#4a3260', '#6b3f63'] : ['#4c7fb8', '#8fa9cc', '#f0b293', '#ffc489']
  stops.forEach((c, i) => s.addColorStop([0, 0.45, 0.82, 1][i], c))
  g.fillStyle = s
  g.fillRect(0, 0, w, h)
  g.fillStyle = night ? '#1c1a26' : '#8a7566'
  g.fillRect(0, h * 0.52, w, h)
})
const sky = skyTexture(false)
sky.mapping = T.EquirectangularReflectionMapping

export const MAT = {
  wall: dirty({}, 'float a=texture2D(grain,vW.xz*.07+vW.y*.09).r,b=texture2D(grain,(vW.xy+vW.zz)*.6).r;diffuseColor.rgb*=.8+.3*a+.14*(b-.5);diffuseColor.rgb*=mix(.76,1.,smoothstep(0.,1.4,vW.y+a));'),
  tile: dirty({}, 'vec2 q=vW.xz/.6,g=abs(fract(q)-.5);float l=smoothstep(.46,.495,max(g.x,g.y))*(1.-smoothstep(14.,34.,vFogDepth)),a=texture2D(grain,vW.xz*.045).r,b=texture2D(grain,floor(q)*.137).r;diffuseColor.rgb*=(.78+.3*a+.14*(b-.5))*(1.-.26*l);'),
  road: dirty({}, 'float a=texture2D(grain,vW.xz*.035).r,b=texture2D(grain,vW.xz*.9).r;diffuseColor.rgb*=.66+.4*a+.32*(b-.35);'),
  sand: dirty({}, 'float a=texture2D(grain,vW.xz*.03).r,b=texture2D(grain,vW.xz*1.1).r,r=sin(vW.z*4.6+a*16.)*.5+.5;diffuseColor.rgb*=.82+.26*a+.12*(b-.5)+.05*r;diffuseColor.rgb*=mix(1.,.6,smoothstep(87.,91.,vW.z+a*3.));'),
  grass: dirty({}, 'float a=texture2D(grain,vW.xz*.08).r,b=texture2D(grain,vW.xz*1.3).r;diffuseColor.rgb*=.5+.6*a+.55*(b-.3);'),
  bush: dirty({}, 'float a=texture2D(grain,vW.xz*.4+vW.y*.33).r,b=texture2D(grain,vW.xy*1.1+vW.z).r;diffuseColor.rgb*=.42+.7*a+.6*(b-.4);'),
  wood: dirty({}, 'float a=texture2D(grain,vec2(vW.x*.12+vW.y*.4,vW.z*1.6)).r;diffuseColor.rgb*=.72+.45*a;'),
  plain: new T.MeshLambertMaterial({ vertexColors: true }),
  shiny: new T.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: '#6b6257' }),
  glass: new T.MeshLambertMaterial({ vertexColors: true, envMap: sky, combine: T.MixOperation, reflectivity: 0.5 }),
  window: new T.MeshLambertMaterial({ vertexColors: true, envMap: sky, combine: T.MixOperation, reflectivity: 0.25, emissive: '#000000' }),
  lit: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  rail: cut(railTexture),
  leaf: cut(leafTexture),
  net: cut(netTexture),
}

// Turns what was added so far into meshes inside a group.
export function flush(group) {
  for (const b of store.values()) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3))
    g.setAttribute('normal', new T.BufferAttribute(Int8Array.from(b.n, (q) => q * 127), 3, true))
    g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3))
    if (MAT[b.mat].map) g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2))
    g.setIndex(b.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(b.i, 1) : new T.Uint16BufferAttribute(b.i, 1))
    g.computeBoundingSphere()
    const m = new T.Mesh(g, MAT[b.mat])
    m.castShadow = !['lit', 'road', 'sand', 'tile', 'grass', 'net'].includes(b.mat)
    m.receiveShadow = b.mat !== 'lit'
    m.matrixAutoUpdate = false
    group.add(m)
  }
  store = new Map()
}

// ---- signs
const signs = []
export function sign(w, h, draw, x, y, z, o = {}) {
  const k = o.k || 80
  const map = texture(Math.round(w * k), Math.round(h * k), (g) => {
    g.scale(k, k)
    draw(g, w, h)
  }, { aniso: 8 })
  const Mat = o.glow ? T.MeshBasicMaterial : T.MeshLambertMaterial
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new Mat({ map, transparent: !!o.clear, toneMapped: !o.glow, side: o.both ? T.DoubleSide : T.FrontSide }))
  m.applyMatrix4(M.clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...(o.r || [0, 0, 0]))), new T.Vector3(1, 1, 1))))
  signs.push(m)
  return m
}
export const flushSigns = (group) => group.add(...signs.splice(0))
export const words = (t, fg, size, bg, font = 'Anton') => (g, w, h) => {
  if (bg) {
    g.fillStyle = bg
    g.fillRect(0, 0, w, h)
  }
  g.fillStyle = fg
  g.font = `${h * size}px ${font}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(t, w / 2, h * 0.53)
}
export const cwdLogo = (g, w, h, x0 = 0.2) => {
  const f = h * 0.8
  g.textBaseline = 'middle'
  let x = x0
  for (const [t, c, k] of [['Cwd', '#ffffff', 700], ['.', '#ff9e08', 700], ['studio', '#d5d2cd', 500]]) {
    g.font = `${k} ${f}px Barlow, sans-serif`
    g.fillStyle = c
    g.fillText(t, x, h * 0.52)
    x += g.measureText(t).width
  }
}
