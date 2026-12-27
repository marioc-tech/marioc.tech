// The people in the game. Each body is a small binary file with a skeleton.
// Movement is calculated here, so there are no animation files to download.
import * as T from 'three'
import rig from '../data/rig.json'

const { J, bones: BONES } = rig
const V = (a) => new T.Vector3(a[0], a[1], a[2])
const REST = {}
for (const s of ['L', 'R']) {
  REST['arm' + s] = V(J['el' + s]).sub(V(J['arm' + s]))
  REST['el' + s] = V(J['ha' + s]).sub(V(J['el' + s]))
  REST['leg' + s] = V(J['kn' + s]).sub(V(J['leg' + s]))
  REST['kn' + s] = V(J['ft' + s]).sub(V(J['kn' + s]))
}
const LEN = {}
for (const k in REST) {
  LEN[k] = REST[k].length()
  REST[k].normalize()
}

// Colour slots in the body files.
const SLOTS = ['skin', 'top', 'pants', 'shoe', 'sole', 'hair', 'beard', 'lips', 'black', 'white', 'iris', 'sock']
const BASE = {
  skin: '#c8946f', top: '#e9e6e0', pants: '#262a33', shoe: '#eceae6', sole: '#ffffff', hair: '#33211a',
  beard: '#6d4630', lips: '#a65f50', black: '#0b0b0d', white: '#f3efe9', iris: '#2a1a10', sock: '#eceae6',
}

export async function loadBody(url) {
  const buf = await (await fetch(url)).arrayBuffer()
  const d = new DataView(buf)
  const n = d.getUint16(0, true)
  const tris = d.getUint16(2, true)
  const morph = d.getUint8(4) === 1
  const step = morph ? 17 : 14
  const out = { n, pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), slot: new Uint8Array(n), shade: new Float32Array(n), bi: new Uint16Array(n * 4), bw: new Float32Array(n * 4), mo: morph && new Float32Array(n * 3) }
  for (let i = 0; i < n; i++) {
    const a = 8 + i * step
    for (let k = 0; k < 3; k++) {
      out.pos[i * 3 + k] = d.getInt16(a + k * 2, true) / 10000
      out.nor[i * 3 + k] = d.getInt8(a + 6 + k) / 127
      if (morph) out.mo[i * 3 + k] = d.getInt8(a + 14 + k) * 0.0007
    }
    out.slot[i] = d.getUint8(a + 9)
    out.shade[i] = d.getUint8(a + 10) / 200
    out.bi[i * 4] = d.getUint8(a + 11)
    out.bi[i * 4 + 1] = d.getUint8(a + 12)
    const w = d.getUint8(a + 13) / 255
    out.bw[i * 4] = w
    out.bw[i * 4 + 1] = 1 - w
  }
  out.index = new Uint16Array(tris * 3)
  for (let i = 0; i < tris * 3; i++) out.index[i] = d.getUint16(8 + n * step + i * 2, true)
  return out
}

const material = new T.MeshLambertMaterial({ vertexColors: true })
const shadowTexture = () => {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const r = g.createRadialGradient(32, 32, 2, 32, 32, 31)
  r.addColorStop(0, 'rgba(20,14,30,.62)')
  r.addColorStop(1, 'rgba(20,14,30,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  return new T.CanvasTexture(c)
}
let shadowMat
const shadowGeo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)

const q1 = new T.Quaternion()
const m1 = new T.Matrix4()
const a1 = new T.Vector3(), a2 = new T.Vector3(), a3 = new T.Vector3()
const FRONT = new T.Vector3(0, 0, 1)
const lerp = (a, b, t) => a + (b - a) * t

// Rotation that takes a limb from its rest direction to a new one, keeping its front where we want it.
function basis(dir, front, out) {
  const y = a1.copy(dir).normalize()
  const z = a2.copy(front).addScaledVector(y, -front.dot(y)).normalize()
  const x = a3.crossVectors(y, z)
  return out.setFromRotationMatrix(m1.makeBasis(x, y, z))
}
const RESTQ = {}
for (const k in REST) RESTQ[k] = basis(REST[k], FRONT, new T.Quaternion()).invert()

export class Person {
  constructor(body, colours = {}, height = 1) {
    const g = new T.BufferGeometry()
    const col = new Float32Array(body.n * 3)
    const pal = SLOTS.map((s) => new T.Color(colours[s] || BASE[s]))
    if (colours.skin && !colours.lips) pal[7] = pal[0].clone().lerp(new T.Color('#8c3f38'), 0.4)
    if (colours.hair && !colours.beard) pal[6] = pal[0].clone().lerp(pal[5], 0.6)
    for (let i = 0; i < body.n; i++) {
      const c = pal[body.slot[i]]
      const s = body.shade[i]
      col[i * 3] = c.r * s
      col[i * 3 + 1] = c.g * s
      col[i * 3 + 2] = c.b * s
    }
    g.setAttribute('position', new T.BufferAttribute(body.pos, 3))
    g.setAttribute('normal', new T.BufferAttribute(body.nor, 3))
    g.setAttribute('color', new T.BufferAttribute(col, 3))
    g.setAttribute('skinIndex', new T.BufferAttribute(body.bi, 4))
    g.setAttribute('skinWeight', new T.BufferAttribute(body.bw, 4))
    g.setIndex(new T.BufferAttribute(body.index, 1))
    if (body.mo) {
      g.morphAttributes.position = [new T.BufferAttribute(body.mo, 3)]
      g.morphTargetsRelative = true
    }
    g.boundingSphere = new T.Sphere(new T.Vector3(0, 0.9, 0), 1.6)
    this.mesh = new T.SkinnedMesh(g, material)
    this.bone = {}
    const list = BONES.map(([name, parent]) => {
      const b = new T.Bone()
      b.position.copy(V(J[name]))
      if (parent >= 0) {
        b.position.sub(V(J[BONES[parent][0]]))
        this.bone[BONES[parent][0]].add(b)
      }
      b.name = name
      this.bone[name] = b
      return b
    })
    this.mesh.add(list[0])
    this.root = new T.Group()
    this.root.add(this.mesh)
    this.root.updateMatrixWorld(true)
    this.mesh.bind(new T.Skeleton(list))
    this.mesh.scale.setScalar(height)
    this.mesh.castShadow = false
    shadowMat ??= new T.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false })
    this.shadow = new T.Mesh(shadowGeo, shadowMat)
    this.shadow.scale.set(1.05, 1, 1.05)
    this.shadow.position.y = 0.02
    this.root.add(this.shadow)
    this.phase = Math.random() * 6
    this.time = Math.random() * 9
    this.move = 0
    this.hands = { L: new T.Vector3(0.27, 0.86, 0.06), R: new T.Vector3(-0.27, 0.86, 0.06) }
    this.feet = { L: new T.Vector3(), R: new T.Vector3() }
    this.lookYaw = 0
  }

  set muscle(v) {
    if (this.mesh.morphTargetInfluences) this.mesh.morphTargetInfluences[0] = v
  }

  // Position of a joint, and rotation of its parent, in the body's own space.
  at(name) {
    const v = new T.Vector3().copy(this.bone[name].position)
    for (let b = this.bone[name].parent; b.isBone; b = b.parent) v.applyQuaternion(b.quaternion).add(b.position)
    return v
  }
  turned(name, out) {
    out.identity()
    for (let b = this.bone[name]; b.isBone; b = b.parent) out.premultiply(b.quaternion)
    return out
  }
  aim(name, dir, front) {
    basis(dir, front, q1).multiply(RESTQ[name])
    const p = this.turned(this.bone[name].parent.name, new T.Quaternion()).invert()
    this.bone[name].quaternion.copy(p.multiply(q1))
  }
  // Two-bone reach: puts a hand or a foot on a point. pole says where the elbow or knee points.
  reach(upper, lower, target, pole, sign) {
    const from = this.at(upper)
    const d = new T.Vector3().subVectors(target, from)
    const l1 = LEN[upper], l2 = LEN[lower]
    const L = Math.min(d.length(), (l1 + l2) * 0.998)
    d.normalize()
    const u = (l1 * l1 - l2 * l2 + L * L) / (2 * L)
    const h = Math.sqrt(Math.max(l1 * l1 - u * u, 0))
    const p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize()
    const mid = from.clone().addScaledVector(d, u).addScaledVector(p, h)
    const end = from.clone().addScaledVector(d, L)
    const front = p.clone().multiplyScalar(sign)
    this.aim(upper, mid.clone().sub(from), front)
    this.aim(lower, end.clone().sub(mid), front)
  }
  arm(s, x, y, z, px = 0.35, py = -0.15, pz = -1, twist = 0) {
    const k = s === 'L' ? 1 : -1
    this.reach('arm' + s, 'el' + s, new T.Vector3(x * k, y, z), new T.Vector3(px * k, py, pz), -1)
    this.bone['ha' + s].rotation.set(0, twist * k, 0)
  }
  leg(s, x, y, z, pitch = 0, px = 0.08) {
    const k = s === 'L' ? 1 : -1
    this.reach('leg' + s, 'kn' + s, new T.Vector3(x * k, y, z), new T.Vector3(px * k, 0, 1), 1)
    const b = this.bone['ft' + s]
    const p = this.turned('kn' + s, new T.Quaternion()).invert()
    b.quaternion.copy(p.multiply(q1.setFromEuler(new T.Euler(pitch, 0.04 * k, 0))))
  }
  body(y, rx = 0, ry = 0, rz = 0, hipY = 0, z = 0) {
    const b = this.bone
    b.hips.position.set(0, y, z)
    b.hips.rotation.set(0, hipY, 0)
    b.spine.rotation.set(rx * 0.5, (ry - hipY) * 0.5, rz * 0.5)
    b.chest.rotation.set(rx * 0.5, (ry - hipY) * 0.5, rz * 0.5)
    b.neck.rotation.set(-rx * 0.45, -ry * 0.5 + this.lookYaw * 0.4, 0)
    b.head.rotation.set(-rx * 0.4, -ry * 0.5 + this.lookYaw * 0.6, 0)
  }

  // Standing, walking and running. speed is in metres per second.
  locomote(dt, speed, o = {}) {
    this.time += dt
    this.move += (speed - this.move) * Math.min(1, dt * 10)
    const v = this.move
    const run = Math.min(1, Math.max(0, (v - 2.2) / 2.6))
    const w = Math.min(1, v / 0.7)
    const stride = 1.35 + run * 1.5
    const before = this.phase
    this.phase += (dt * v * Math.PI * 2) / stride
    const p = this.phase
    const bob = Math.cos(p * 2) * (0.014 + run * 0.026) * w
    const breath = Math.sin(this.time * 1.7) * 0.004 * (1 - w)
    this.body(0.925 - run * 0.045 * w + bob, (0.03 + run * 0.17) * w + breath, -Math.sin(p) * (0.1 + run * 0.12) * w, Math.sin(this.time * 0.6) * 0.012 * (1 - w), Math.sin(p) * 0.1 * w)
    for (const [s, off] of [['L', 0], ['R', Math.PI]]) {
      const c = (((p + off) / (Math.PI * 2)) % 1 + 1) % 1
      const half = (stride / 4) * (run > 0.5 ? 0.82 : 1)
      const stance = 0.6 - run * 0.22
      let z, y = 0.09, pitch = 0
      if (c < stance) {
        const t = c / stance
        z = half * (1 - 2 * t)
        pitch = t < 0.18 ? -0.32 * (1 - t / 0.18) : t > 0.68 ? ((t - 0.68) / 0.32) * 0.62 : 0
        y += t > 0.68 ? ((t - 0.68) / 0.32) * 0.065 : 0
      } else {
        const t = (c - stance) / (1 - stance)
        const e = t * t * (3 - 2 * t)
        z = half * (-1 + 2 * e)
        y += 0.065 * (1 - t) + Math.sin(t * Math.PI) * (0.085 + run * 0.2)
        pitch = 0.62 * (1 - t) * (1 + run * 0.6) - 0.32 * t * t
      }
      this.leg(s, 0.1 - 0.025 * w, 0.09 + (y - 0.09) * w, z * w + (1 - w) * (s === 'L' ? 0.03 : -0.02), pitch * w)
      if (o.arms !== false && !(o.skip && o.skip.includes(s))) {
        const sw = Math.sin(p + off + Math.PI / 2) * w
        const f = -sw
        const walkY = 0.87 + Math.abs(f) * 0.035
        const x = 0.242 - run * 0.02
        this.arm(s, x, walkY * (1 - run) + (1.13 + f * 0.12) * run + breath, 0.05 * (1 - w) + f * (0.17 + run * 0.09) + run * 0.1 + 0.02, 0.3, -0.2 - run * 0.2, -1)
      }
    }
    // True when a foot lands, used for the step sounds.
    return v > 0.4 && Math.floor(before / Math.PI) !== Math.floor(p / Math.PI)
  }

  phone(t) {
    this.arm('R', 0.12, 1.17, 0.31, 0.75, -0.9, -0.35)
    this.bone.head.rotation.x += 0.28
    this.bone.neck.rotation.x += 0.12
    this.bone.haR.rotation.set(-0.35, 0, 0.1 + Math.sin(t * 2) * 0.02)
  }
  // k: 0 hangs, 1 chin over the bar. The bar is at height bar above the ground.
  pullup(k, bar, t) {
    const e = k * k * (3 - 2 * k)
    const y = bar - 0.985 + e * 0.4
    this.body(y, -0.1 + e * 0.14, 0, Math.sin(t * 3) * 0.02 * (1 - k), 0, -0.03 - e * 0.1)
    this.bone.head.rotation.x -= 0.16 + e * 0.12
    for (const s of ['L', 'R']) {
      this.arm(s, 0.31, bar - 0.045, 0.035, 1, -0.55, -0.25)
      this.bone['ha' + s].rotation.set(0, 0, 0)
      this.leg(s, 0.09, y - 0.72 + (s === 'L' ? 0.03 : 0), -0.3 + Math.sin(t * 2.2) * 0.03, 0.9)
    }
  }
  pushup(k) {
    this.mesh.rotation.x = Math.PI / 2 - 0.12 + k * 0.1
    this.mesh.position.set(0, 0.1 + (1 - k) * 0.03, -0.9)
    this.body(0.93, 0, 0, 0)
    this.bone.head.rotation.x = -0.5
    for (const s of ['L', 'R']) {
      this.arm(s, 0.3, 1.32, 0.17 + 0.35 * (1 - k), 1, -0.5, -0.4)
      this.leg(s, 0.09, 0.09, 0.0, 0.9)
    }
  }
  punch(k, side, t) {
    const b = Math.sin(t * 7) * 0.012
    const tw = side === 'L' ? -1 : 1
    this.body(0.9 + b, 0.1, 0.25 + tw * k * 0.45, 0, 0.2)
    this.leg('L', 0.12, 0.09, 0.2, 0)
    this.leg('R', 0.13, 0.11, -0.22, 0.3)
    for (const s of ['L', 'R']) {
      const e = s === side ? k : 0
      this.arm(s, 0.13 - e * 0.1, 1.42 + b, 0.27 + e * 0.32, 0.8, -1, -0.2)
    }
  }
  // k: 0 arms straight, 1 low. The bars are 1.3 metres high.
  dip(k) {
    const shoulder = 1.3 + 0.075 + lerp(0.5, 0.2, k)
    const y = shoulder - 0.47
    this.body(y, 0.1 + k * 0.3, 0, 0)
    for (const s of ['L', 'R']) {
      this.arm(s, 0.285, 1.375, 0.04 + k * 0.1, 0.25, 0.35, -1)
      this.leg(s, 0.08, y - 0.7, -0.28, 0.9)
    }
  }
  sit(seat, t, o = {}) {
    this.body(seat + 0.09, 0.05, 0, Math.sin(t * 1.3) * 0.015)
    this.leg('L', 0.13, 0.09, 0.42, 0)
    this.leg('R', 0.13, 0.09, 0.45, 0)
    if (o.keys != null) {
      const beat = o.beat || [0, 0]
      this.bone.head.rotation.x += 0.22
      this.arm('L', 0.19 + o.spread * 0.12, o.keys + 0.075 + beat[0] * 0.03, 0.47, 0.7, -0.5, -0.6)
      this.arm('R', 0.19 + o.spread * 0.12, o.keys + 0.075 + beat[1] * 0.03, 0.47, 0.7, -0.5, -0.6)
    } else {
      this.arm('L', 0.17, seat + 0.24, 0.36, 0.7, -0.3, -0.7)
      this.arm('R', 0.17, seat + 0.24, 0.36, 0.7, -0.3, -0.7)
    }
  }
  guitar(t, strum) {
    this.locomote(0, 0, { arms: false })
    this.bone.head.rotation.x += 0.16
    this.arm('L', 0.44, 1.2, 0.26, 0.5, -1, -0.1)
    this.arm('R', 0.02, 1.03 - strum * 0.09, 0.2, 0.9, -0.2, -0.6)
  }
  wave(t) {
    this.arm('R', 0.42, 1.62 + Math.sin(t * 9) * 0.02, 0.12 + Math.sin(t * 9) * 0.05, 0.6, -1, -0.1)
  }
  talk(t) {
    this.arm('R', 0.2 + Math.sin(t * 2.1) * 0.04, 1.12 + Math.sin(t * 3.3) * 0.06, 0.3, 0.7, -1, -0.4)
    this.bone.head.rotation.x += Math.sin(t * 5) * 0.03
  }
  air(k) {
    this.body(0.9, 0.1, 0, 0)
    this.leg('L', 0.1, 0.28, 0.14, 0.35)
    this.leg('R', 0.11, 0.2, -0.24, 0.6)
    this.arm('L', 0.42, 1.2 + k * 0.1, 0.1)
    this.arm('R', 0.42, 1.15 + k * 0.1, -0.05)
  }
  flat() {
    this.mesh.rotation.set(0, 0, 0)
    this.mesh.position.set(0, 0, 0)
  }
}
