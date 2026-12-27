// The game itself: loop, camera, walking and everything you can do.
import * as T from 'three'
import heroUrl from '../assets/generated/hero.bin?url'
import beachUrl from '../assets/generated/beach.bin?url'
import manUrl from '../assets/generated/man.bin?url'
import womanUrl from '../assets/generated/woman.bin?url'
import oldUrl from '../assets/generated/old.bin?url'
import back from '../data/back.json'
import { burnt, jobs, landing, levelUp, lines } from '../data/game.js'
import { PLACES } from '../data/streets.js'
import { audio } from './audio.js'
import { createHud } from './hud.js'
import { MAT, flush, poles, skyTexture, solids, texture } from './kit.js'
import { roundMap } from './map.js'
import { Person, loadBody } from './people.js'
import { radio } from './radio.js'
import { buildHome, buildStudio, PIANO } from './rooms.js'
import { car, cat } from './things.js'
import { buildWorld, groundAt, GYM } from './world.js'
import './game.css'

const PI = Math.PI
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a, b, t) => a + (b - a) * t
const ease = (t) => t * t * (3 - 2 * t)
const turn = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t
const pick = (a) => a[(Math.random() * a.length) | 0]
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const touch = matchMedia('(pointer: coarse)').matches

// The first camera position is the one in the picture on the start page.
export const AERIAL = (wide) => (wide ? { p: [-78, 43, 138], l: [10, 1, 2], f: 42 } : { p: [-26, 62, 128], l: [6, 0, 40], f: 54 })

// ---- things that are remembered in this browser
const KEY = 'marioc-neighbourhood'
const fresh = { done: [], arms: 0, back: 0, chest: 0, best: 0, reps: 0, seen: [], talked: 0, notes: 0, sound: true, night: false, station: 'marioc', job: null }
const save = { ...fresh }
try {
  Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}'))
} catch {}
const store = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(save))
  } catch {}
}

export async function startGame({ onReady, sound }) {
  await Promise.all(['400 40px Anton', '700 20px "Barlow Condensed"', '600 20px "Barlow Condensed"', '500 20px "Geist Variable"'].map((f) => document.fonts.load(f).catch(() => {})))
  const [heroBody, beachBody, manBody, womanBody, oldBody] = await Promise.all([heroUrl, beachUrl, manUrl, womanUrl, oldUrl].map(loadBody))

  // ---- picture
  const renderer = new T.WebGLRenderer({ antialias: !touch || devicePixelRatio < 2, powerPreference: 'high-performance' })
  const most = touch ? 1.6 : 2
  let ratio = Math.min(devicePixelRatio, most)
  renderer.setPixelRatio(ratio)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.06
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const canvas = renderer.domElement
  canvas.className = 'game-canvas'
  canvas.tabIndex = 0
  canvas.setAttribute('aria-label', 'Mario’s neighbourhood, a 3D game')
  const main = document.createElement('main')
  main.append(canvas)
  document.body.append(main)

  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(50, 1, 0.12, 1500)
  scene.fog = new T.Fog('#eab591', 110, 640)
  const SUN = new T.Vector3(-0.86, 0.42, 0.44).normalize()
  const hemi = new T.HemisphereLight('#cfdcf7', '#c99a78', 1.75)
  const sun = new T.DirectionalLight('#ffc488', 3.5)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(touch ? 1536 : 2048)
  Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 260 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.06
  const glow = [0, 1].map(() => new T.PointLight('#ffd3a0', 0, 24, 1.6))
  scene.add(hemi, sun, sun.target, ...glow)

  const skies = {}
  const skyFor = (night) => (skies[night] ??= paintSky(night, SUN))

  // ---- places
  const world = buildWorld()
  const rooms = { studio: buildStudio(), home: buildHome() }
  scene.add(world.group, rooms.studio.group, rooms.home.group)
  const lost = new T.Group()
  cat(0, 0, 0, 2.4, '#e08a3c')
  flush(lost)
  lost.position.set(37.8, 1.17, 110.6)
  lost.visible = !save.done.includes('cat')
  world.group.add(lost)
  const bag = boxingBag()
  world.group.add(bag)

  const street = { solids, poles }
  let place = 'street'
  const room = () => rooms[place]
  const walls = () => (place === 'street' ? street : room())

  // ---- people
  const hero = new Person(heroBody)
  const swim = new Person(beachBody)
  hero.root.add(backText(hero))
  swim.root.visible = false
  scene.add(hero.root, swim.root)
  let me = hero
  const handset = new T.Mesh(new T.BoxGeometry(0.076, 0.156, 0.01), new T.MeshLambertMaterial({ color: '#17151b' }))
  const glass = new T.Mesh(new T.PlaneGeometry(0.068, 0.146), new T.MeshBasicMaterial({ color: '#cdbcff', toneMapped: false }))
  glass.position.z = 0.0056
  handset.add(glass)
  handset.visible = false
  hero.root.add(handset)
  const muscle = () => {
    const v = clamp((save.arms + save.back + save.chest) / 2.4)
    hero.muscle = v * 0.85
    swim.muscle = v
  }
  const LOOKS = [
    [manBody, { top: '#c9543a', skin: '#a8714e', hair: '#17100c' }],
    [womanBody, { top: '#f0c14e', pants: '#e9e2d4', shoe: '#c9543a', skin: '#dba985', hair: '#3a2418' }],
    [oldBody, { top: '#6b7a53', pants: '#6a5a48', hair: '#a8a29a', skin: '#d3a07c', shoe: '#5a4636', sole: '#3a2f26' }, 0.96],
    [manBody, { top: '#2f5f86', pants: '#b9a888', skin: '#7d5136', hair: '#120c09' }, 1.03],
    [womanBody, { top: '#2f8a86', skin: '#9c6646', hair: '#120c0a' }, 0.98],
    [manBody, { top: '#e8ad3c', pants: '#3a3f49', skin: '#d9a784', hair: '#6b4a2c' }, 0.98],
    [womanBody, { top: '#d9d3ea', pants: '#4a5a7a', skin: '#e3b797', hair: '#8a4a24' }],
    [oldBody, { top: '#e9e2d4', pants: '#4a5568', hair: '#d8d3ca', skin: '#c08a63', shoe: '#5a4636', sole: '#3a2f26' }, 0.93],
    [manBody, { top: '#5c4a86', skin: '#c08a63', hair: '#2a1a10' }],
    [womanBody, { top: '#c9543a', pants: '#26303c', skin: '#c98f68', hair: '#1a1210' }, 0.95],
  ]
  const loop = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
  const ROUTES = [loop(-43.6, -8.4, 8.6, 38.4), loop(7.6, 44.6, 38.6, 39), loop(-90, 40, 54.2, 54.4), loop(-44, -8.2, -4.6, 7.9), loop(8.2, 44, 4.2 + 3.4, 7.9), loop(-60, 60, 53.2, 53.4), loop(60, 98, 38.6, 39), loop(-98, -60, 38.5, 39), loop(-20, 34, 55, 55.2), loop(-34, -18, 12, 34.2)]
  const locals = LOOKS.map(([body, colours, h], i) => {
    const p = new Person(body, colours, h)
    const route = ROUTES[i]
    const k = i % 4
    p.root.position.set(lerp(route[k][0], route[(k + 1) % 4][0], 0.4), 0.16, lerp(route[k][1], route[(k + 1) % 4][1], 0.4))
    scene.add(p.root)
    return { p, route, to: (k + 1) % 4, speed: 1.05 + (i % 5) * 0.12, yaw: 0, wait: 0, line: i }
  })
  const traffic = [
    ['sedan', '#eec23f', -120, 44.5, 1, 9, 'taxi'], ['van', '#e4dccf', 90, 48.7, -1, 8], ['hatch', '#b9563c', -20, 48.7, -1, 9.5], ['sedan', '#44718f', 60, 44.5, 1, 8.5], ['hatch', '#7f9a6a', 40, -1.9, 1, 7],
  ].map(([type, c, x, z, dir, speed, taxi]) => {
    const g = new T.Group()
    car(type, c, 0, 0, 0, { moving: true })
    if (taxi) MATbox(g)
    flush(g)
    g.position.set(x, 0, z)
    g.rotation.y = dir > 0 ? 0 : PI
    scene.add(g)
    return { g, x, z, dir, speed, v: speed, honk: 0 }
  })

  // ---- state
  const pos = new T.Vector3(6, 0.15, 53.6)
  const vel = new T.Vector3()
  let yaw = 2.45, view = 2.6, tilt = 0.2, dist = 3.5, lift = 0, grounded = true
  let mode = 'intro', energy = 1, time = 0, idleLook = 9, busy = false
  const input = { x: 0, y: 0, run: false, keys: new Set(), hold: false, tap: false }
  let gym = null, punchAt = -9, punchSide = 'L', strumAt = -9, beats = [0, 0], spread = 0.3
  let intro = 0, landed = false, landingLine = ''

  const game = {
    save,
    me: () => (place === 'street' ? { x: pos.x, z: pos.z, yaw } : { x: PLACES[place].x, z: PLACES[place].z, yaw: PI }),
    job: () => jobs.find((j) => j.id === save.job && !save.done.includes(j.id)) || jobs.find((j) => !save.done.includes(j.id)),
    left: () => jobs.length - save.done.length,
    keep(k, v) {
      save[k] = v
      store()
      tellJob()
    },
    setting(k) {
      if (k === 'sound') {
        save.sound = !save.sound
        audio.sound(save.sound)
      } else if (k === 'night') {
        save.night = !save.night
        light()
      } else if (k === 'stuck') {
        this.phone(false)
        return hud.fade(() => go('street', -26, 34, PI))
      } else if (k === 'reset') {
        Object.assign(save, structuredClone(fresh))
        lost.visible = true
        muscle()
        light()
      }
      store()
      tellJob()
      hud.refreshPhone()
    },
    phone(open) {
      if (open && mode !== 'walk') return
      setMode(open ? 'phone' : 'walk')
      hud.phone(open)
      if (!open) canvas.focus({ preventScroll: true })
    },
    leave: () => leave(),
    played(note) {
      beats[note < 60 ? 0 : 1] = 1
      spread = clamp((note - 60) / 24)
      save.notes++
      if (save.notes === 10) finish('song')
    },
    strummed() { strumAt = time },
  }
  const hud = createHud(game)
  radio.talk = (t, s) => hud.say(t, s)
  audio.on = save.sound

  const tellJob = () => {
    const j = game.job()
    hud.job(j ? j.text : 'All jobs shipped. The place is yours.')
  }
  function finish(id) {
    if (save.done.includes(id)) return
    save.done.push(id)
    if (save.job === id) save.job = null
    store()
    const j = jobs.find((q) => q.id === id)
    setTimeout(() => {
      hud.shipped(j.title)
      audio.shipped()
      tellJob()
      if (!game.left()) setTimeout(() => hud.toast('Everything shipped', 'Now build something with me. My email is on the phone.'), 3000)
    }, 500)
  }
  function setMode(m) {
    mode = m
    hud.mode(m)
    handset.visible = m === 'phone'
    hud.el.leave.hidden = !['gym', 'piano', 'guitar'].includes(m)
    input.x = input.y = 0
    input.hold = false
    if (m !== 'walk') hud.action(null)
  }

  // ---- light for day, night and indoors
  function light() {
    const inside = place !== 'street', night = save.night && !inside
    const sky = skyFor(night)
    scene.background = inside ? new T.Color('#0c0a0e') : sky
    MAT.glass.envMap = MAT.window.envMap = skyFor(save.night)
    MAT.window.emissive.set(save.night ? '#a8702e' : '#1c1006')
    scene.fog.color.set(night ? '#2c2140' : '#eab591')
    scene.fog.near = inside ? 900 : night ? 50 : 110
    scene.fog.far = inside ? 1000 : night ? 420 : 640
    hemi.color.set(inside ? '#fff1de' : night ? '#6472b8' : '#cfdcf7')
    hemi.groundColor.set(inside ? '#8a6a50' : night ? '#4a3648' : '#c99a78')
    hemi.intensity = place === 'studio' ? 2.3 : inside ? 1.5 : night ? 2.3 : 1.75
    sun.color.set(night ? '#9fb2f0' : '#ffc488')
    sun.intensity = inside ? 0 : night ? 1.5 : 3.5
    if (inside) {
      const r = room()
      glow[0].position.set(-r.w * 0.22, r.h - 0.5, 0.6)
      glow[1].position.set(r.w * 0.24, r.h - 0.5, -0.4)
      for (const l of glow) {
        l.color.set(r.light)
        l.intensity = place === 'studio' ? 60 : 13
      }
    } else for (const l of glow) l.intensity = 0
    shadowAt.set(1e9, 0, 0)
  }
  const shadowAt = new T.Vector3(1e9, 0, 0)
  function follow(x, z) {
    if (place !== 'street' || Math.hypot(x - shadowAt.x, z - shadowAt.z) < 9) return
    shadowAt.set(x, 0, z)
    sun.target.position.set(x, 0, z)
    sun.position.set(x, 0, z).addScaledVector(SUN, 130)
    renderer.shadowMap.needsUpdate = true
  }

  // ---- moving between places
  function go(to, x, z, facing) {
    place = to
    world.group.visible = to === 'street'
    rooms.studio.group.visible = to === 'studio'
    rooms.home.group.visible = to === 'home'
    pos.set(x, to === 'street' ? groundAt(x, z) : 0, z)
    vel.set(0, 0, 0)
    yaw = view = facing
    tilt = 0.16
    lift = 0
    for (const l of locals) l.p.root.visible = to === 'street'
    for (const c of traffic) c.g.visible = to === 'street'
    light()
    camNow.set(1e9, 0, 0)
    if (to !== 'street') audio.sea(to === 'home' ? 0.03 : 0)
  }
  async function enter(to) {
    if (busy) return
    busy = true
    audio.door()
    await hud.fade(() => go(to, rooms[to].start.x, rooms[to].start.z, rooms[to].start.yaw))
    hud.place(PLACES[to].name)
    if (to === 'studio') finish('studio')
    busy = false
  }
  async function exit() {
    if (busy) return
    busy = true
    audio.door()
    const p = PLACES[place]
    await hud.fade(() => go('street', p.x, p.z + 0.6, 0))
    busy = false
  }

  // ---- what you can do, and where
  const near = (x, z, r) => Math.hypot(pos.x - x, pos.z - z) < r
  function actions() {
    if (place === 'studio') {
      const r = rooms.studio
      if (near(r.exit.x, r.exit.z, 1.1)) return { label: 'Go outside', short: 'Out', icon: 'door', do: exit }
      if (near(r.computer.x, r.computer.z, 1.3)) return { label: 'Browse cwd.studio', short: 'Browse', icon: 'screen', do: () => computer('cwd', r.computer) }
      const s = r.spots.filter((q) => near(q.x, q.z, 1.5)).sort((a, b) => Math.hypot(pos.x - a.x, pos.z - a.z) - Math.hypot(pos.x - b.x, pos.z - b.z))[0]
      if (s) return { label: `Look at ${s.project.name}`, short: 'Look', icon: 'look', do: () => look(s) }
      return null
    }
    if (place === 'home') {
      const r = rooms.home
      if (near(r.exit.x, r.exit.z, 0.9)) return { label: 'Go outside', short: 'Out', icon: 'door', do: exit }
      if (near(r.computer.x, r.computer.z, 1.1)) return { label: 'Use the computer', short: 'Browse', icon: 'screen', do: () => computer('mario', r.computer) }
      if (near(r.piano.x, r.piano.z, 1.15)) return { label: 'Play the piano', short: 'Play', icon: 'music', do: () => music('piano') }
      if (near(r.guitar.x, r.guitar.z, 1)) return { label: 'Play the guitar', short: 'Play', icon: 'music', do: () => music('guitar') }
      if (near(r.bed.x, r.bed.z - 0.6, 0.75)) return { label: save.night ? 'Sleep until sunset' : 'Sleep until night', short: 'Sleep', icon: 'moon', do: sleep }
      if (near(r.bed.x, r.bed.z + 0.3, 0.8)) return { label: 'Pet Comma', short: 'Pet', icon: 'hand', do: () => { audio.meow(); hud.say('Comma pauses, then goes on sleeping.') } }
      return null
    }
    const person = locals.filter((l) => Math.hypot(pos.x - l.p.root.position.x, pos.z - l.p.root.position.z) < 1.9)[0]
    if (person) return { label: 'Talk', icon: 'talk', do: () => talk(person) }
    for (const [id, p] of [['studio', PLACES.studio], ['home', PLACES.home]]) if (near(p.x, p.z, 1.7)) return { label: `Go into ${id === 'home' ? 'my place' : 'Cwd.studio'}`, short: 'Go in', icon: 'door', do: () => enter(id) }
    if (near(PLACES.cafe.x, PLACES.cafe.z, 2)) return { label: 'Get a frappe', short: 'Frappe', icon: 'cup', do: frappe }
    if (near(PLACES.hospital.x, PLACES.hospital.z, 3)) return { label: 'Ask for a check-up', short: 'Check', icon: 'talk', do: () => { energy = 1; hud.say('Doctor: You need sleep, water and fewer tabs open.') } }
    if (near(PLACES.sitetest.x, PLACES.sitetest.z, 3)) return { label: 'Read the sign', short: 'Read', icon: 'look', do: () => hud.say('Sitetest. It will check your website. Opening soon, it’s checking itself first.', 4.5) }
    if (near(63.6, 39, 2.2)) return { label: 'Try the door', short: 'Open', icon: 'door', do: () => hud.say('Arcade. Closed. Someone found a bug in the bug game.', 4) }
    if (near(79, 39, 2.2)) return { label: 'Try the door', short: 'Open', icon: 'door', do: () => hud.say('Live music. The band is still tuning. Opening soon.', 4) }
    if (near(35, -6.6, 2.2)) return { label: 'Try the door', short: 'Open', icon: 'door', do: () => hud.say('Workshop. My tools are inside, all over the floor. Opening soon.', 4) }
    if (near(-45, 38.2, 1.8)) return { label: 'Buy a newspaper', short: 'Buy', icon: 'look', do: () => hud.say(pick(['Front page: “Local man centres div.”', 'Front page: “Duck still on square. No plans to move.”', 'Weather: cloud. Mostly someone else’s computer.']), 4.5) }
    if (Math.abs(Math.hypot(pos.x + 26, pos.z - 23) - 5.4) < 0.8) return { label: 'Ask the duck', short: 'Ask', icon: 'talk', do: () => hud.say(pick(['You explain the bug to the duck. You find it halfway. Classic.', 'The duck says nothing. It’s right.', 'You feel understood.']), 4) }
    if (lost.visible && near(37.8, 110.6, 1.8)) return { label: 'Pick up Semicolon', short: 'Pick up', icon: 'hand', do: () => { audio.meow(); lost.visible = false; hud.say('Semicolon is found. All the code works again.', 4); finish('cat') } }
    for (const g of EXERCISES) if (near(g.x, g.z, g.r)) return { label: g.label, short: 'Train', icon: 'lift', do: () => train(g) }
    return null
  }
  function talk(l) {
    l.wait = 4.5
    l.talking = true
    const text = lines[l.line % lines.length]
    l.line += 3
    audio.mumble(text, [130, 215, 105, 118, 200, 140, 225, 98, 125, 210][locals.indexOf(l)])
    hud.say(text, 4.2)
    if (++save.talked === 3) finish('people')
    store()
  }
  function frappe() {
    audio.slurp()
    energy = 1
    hud.toast('Energy full', 'One frappe, medium sweet, with milk.')
    finish('frappe')
  }
  async function sleep() {
    if (busy) return
    busy = true
    await hud.fade(async () => {
      save.night = !save.night
      energy = 1
      store()
      light()
      await new Promise((r) => setTimeout(r, 700))
    })
    hud.say(save.night ? 'You slept all day. It’s night now.' : 'You slept all night, and all day. It’s sunset.')
    busy = false
  }
  function computer(tab, spot) {
    pos.set(spot.x, 0, spot.z)
    yaw = spot.face
    setMode('computer')
    hud.computer(true, tab)
    if (tab === 'mario') finish('site')
  }
  function look(s) {
    yaw = s.face
    setMode('project')
    hud.project(s.project)
    if (!save.seen.includes(s.project.name)) {
      save.seen.push(s.project.name)
      store()
      if (save.seen.length === 3) finish('work')
    }
  }
  function music(kind) {
    const r = rooms.home
    radio.stop()
    if (kind === 'piano') pos.set(PIANO.x, 0, PIANO.sit)
    else pos.set(r.guitar.x + 0.9, 0, r.guitar.z + 0.9)
    yaw = kind === 'piano' ? PI : 0.5
    setMode(kind)
    hud[kind](true)
  }
  function leave() {
    if (mode === 'piano' || mode === 'guitar') {
      hud[mode](false)
      if (mode === 'piano') pos.z = 0.5
      store()
    } else if (mode === 'computer') hud.computer(false)
    else if (mode === 'project') hud.project(null)
    else if (mode === 'gym') stopTraining()
    else if (mode === 'phone') return game.phone(false)
    else return
    setMode('walk')
    canvas.focus({ preventScroll: true })
  }

  // ---- training. Hold to go up, let go to come down.
  const EXERCISES = [
    { id: 'pull', x: GYM.bar.x, z: GYM.bar.z + 0.9, r: 1.3, label: 'Do pull-ups', name: 'pull-ups', at: [GYM.bar.x, GYM.bar.z - 0.03, 0], gain: { back: 0.03, arms: 0.018 }, eye: [2.3, 0.35, 4.1], up: 1.65 },
    { id: 'dip', x: GYM.dips.x, z: GYM.dips.z + 0.9, r: 1.2, label: 'Do dips', name: 'dips', at: [GYM.dips.x + 0.1, GYM.dips.z, PI / 2], gain: { chest: 0.022, arms: 0.024 }, eye: [2.8, 0.2, 3], up: 1.4 },
    { id: 'push', x: GYM.mat.x, z: GYM.mat.z, r: 1.3, label: 'Do push-ups', name: 'push-ups', at: [GYM.mat.x, GYM.mat.z, PI], gain: { chest: 0.03, arms: 0.012 }, eye: [2.6, 0.9, 1.9], up: 0.5 },
    { id: 'box', x: GYM.bag.x, z: GYM.bag.z + 0.95, r: 1.2, label: 'Hit the bag', name: 'punches', at: [GYM.bag.x, GYM.bag.z + 0.72, PI], gain: { arms: 0.007, back: 0.004, chest: 0.004 }, eye: [2.1, 0.45, 2], up: 1.3, tap: true },
  ]
  function train(g) {
    gym = { ...g, k: 0, n: 0, top: false, warned: false, tired: 0 }
    pos.set(g.at[0], 0.08, g.at[1])
    yaw = g.at[2]
    swim.root.visible = true
    hero.root.visible = false
    me = swim
    swim.flat()
    setMode('gym')
    hud.el.toast.classList.remove('on')
    hud.gym(gym)
    if (save.reps === 0) hud.say(g.tap ? 'Tap to punch.' : 'Hold to go up. Let go to come down.', 4)
  }
  function stopTraining() {
    swim.flat()
    hero.flat()
    if (gym.id === 'pull' && gym.n > save.best) {
      save.best = gym.n
      if (gym.n > 3) hud.toast('New best', `${gym.n} pull-ups in one go.`)
    }
    pos.set(gym.x, 0.08, gym.z + (gym.id === 'push' ? 0.2 : 0.3))
    gym = null
    store()
    hud.gym(null)
    swim.root.visible = false
    hero.root.visible = true
    me = hero
  }
  function rep() {
    gym.n++
    save.reps++
    const before = Math.floor(clamp((save.arms + save.back + save.chest) / 2.4) * levelUp.length)
    for (const [k, v] of Object.entries(gym.gain)) save[k] = clamp(save[k] + v)
    const after = Math.floor(clamp((save.arms + save.back + save.chest) / 2.4) * levelUp.length)
    muscle()
    if (after > before && after <= levelUp.length) hud.toast(`Muscle level ${after}`, levelUp[after - 1])
    energy = Math.max(0, energy - (gym.tap ? 0.012 : 0.034))
    if (gym.id === 'pull' && gym.n === 10) finish('lift')
    if (energy === 0 && ++gym.tired === 1) hud.toast('No energy left', 'Stop now, or the hospital wins.')
    if (gym.tired > 3) collapse()
  }
  async function collapse() {
    busy = true
    stopTraining()
    setMode('burnt')
    audio.burnt()
    radio.stop()
    hud.el.burnt.querySelector('p').textContent = burnt.join(' ')
    hud.el.burnt.hidden = false
    hud.el.burnt.querySelector('button').focus()
  }
  hud.el.burnt.querySelector('button').addEventListener('click', async () => {
    await hud.fade(() => {
      hud.el.burnt.hidden = true
      energy = 0.6
      go('street', PLACES.hospital.x, PLACES.hospital.z + 1, 0)
      setMode('walk')
    })
    hud.place('Hospital')
    hud.say('Doctor: Rest between sets. And drink water. Frappe is not water.', 4.5)
    busy = false
  })

  // ---- input
  const doAction = () => {
    if (mode !== 'walk' || busy) return
    const a = actions()
    if (a) {
      audio.click()
      a.do()
    }
  }
  const jump = () => {
    if (mode === 'walk' && grounded) {
      lift = 4.6
      grounded = false
      audio.jump()
    }
  }
  const press = (on) => {
    if (on && !input.hold) input.tap = true
    input.hold = on
  }
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const k = e.key.toLowerCase()
    if (k === 'escape') return mode === 'walk' ? null : leave()
    if (mode === 'intro') return
    if (mode === 'piano') {
      const n = hud.keyNote[k]
      if (n && !e.repeat) hud.note(n, `key-${k}`)
      return
    }
    if (mode === 'guitar') {
      if (k === ' ') {
        e.preventDefault()
        if (!e.repeat) hud.strum()
      } else if (k >= '1' && k <= '6') hud.chord(+k - 1)
      return
    }
    if (mode === 'gym') {
      if (k === ' ' || k === 'e') {
        e.preventDefault()
        press(true)
      }
      return
    }
    if (mode === 'phone' && k === 'p') return game.phone(false)
    if (mode !== 'walk') return
    if (k === 'e' || k === 'enter') {
      if (document.activeElement?.tagName === 'BUTTON' && k === 'enter') return
      return doAction()
    }
    if (k === 'p') return game.phone(true)
    if (k === ' ') {
      e.preventDefault()
      return jump()
    }
    if (k.startsWith('arrow')) e.preventDefault()
    input.keys.add(k)
  })
  addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase()
    input.keys.delete(k)
    if (mode === 'piano') hud.noteOff(`key-${k}`)
    if (k === ' ' || k === 'e') press(false)
  })
  addEventListener('blur', () => {
    input.keys.clear()
    press(false)
  })
  hud.el.prompt.addEventListener('click', doAction)
  hud.el.act.addEventListener('click', doAction)
  hud.el.leap.addEventListener('pointerdown', jump)
  hud.el.hold.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    press(true)
  })
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => press(false))
  hud.root.addEventListener('contextmenu', (e) => e.preventDefault())
  canvas.addEventListener('contextmenu', (e) => e.preventDefault())

  // Left thumb walks, any other finger or the mouse looks around.
  let stick = null, eye = null, looked = -9
  const knob = hud.el.stick.querySelector('b')
  canvas.addEventListener('pointerdown', (e) => {
    audio.start()
    canvas.focus({ preventScroll: true })
    if (mode === 'intro') return
    if (e.pointerType !== 'mouse' && !stick && e.clientX < innerWidth * 0.5 && e.clientY > innerHeight * 0.4 && mode === 'walk') {
      stick = { id: e.pointerId, x: e.clientX, y: e.clientY }
      hud.el.stick.classList.add('held')
      hud.el.stick.style.left = `${clamp(e.clientX, 74, innerWidth) - 66}px`
      hud.el.stick.style.top = `${Math.min(e.clientY, innerHeight - 74) - 66}px`
      hud.el.stick.style.bottom = 'auto'
    } else if (!eye) eye = { id: e.pointerId, x: e.clientX, y: e.clientY }
  })
  addEventListener('pointermove', (e) => {
    if (stick?.id === e.pointerId) {
      let x = (e.clientX - stick.x) / 52, y = (e.clientY - stick.y) / 52
      const l = Math.hypot(x, y)
      if (l > 1) {
        x /= l
        y /= l
      }
      input.x = x
      input.y = y
      input.run = l > 0.92
      knob.style.transform = `translate(${x * 38}px, ${y * 38}px)`
    } else if (eye?.id === e.pointerId) {
      const k = e.pointerType === 'mouse' ? 0.0052 : 0.0068
      view -= (e.clientX - eye.x) * k
      tilt = clamp(tilt + (e.clientY - eye.y) * k * 0.7, -0.22, 0.95)
      eye.x = e.clientX
      eye.y = e.clientY
      looked = time
    }
  })
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => {
    if (stick?.id === e.pointerId) {
      stick = null
      input.x = input.y = 0
      input.run = false
      knob.style.transform = ''
      hud.el.stick.classList.remove('held')
      hud.el.stick.removeAttribute('style')
    }
    if (eye?.id === e.pointerId) eye = null
  })
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault()
    dist = clamp(dist + e.deltaY * 0.003, 2.1, 7)
  }, { passive: false })

  // ---- walking and bumping into things
  const R = 0.3
  function collide(p) {
    const w = walls()
    const high = p.y - (place === 'street' ? groundAt(p.x, p.z) : 0)
    for (const [x0, x1, z0, z1, h] of w.solids) {
      if (p.x < x0 - R || p.x > x1 + R || p.z < z0 - R || p.z > z1 + R || high > h - 0.12) continue
      const cx = clamp(p.x, x0, x1), cz = clamp(p.z, z0, z1)
      const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz)
      if (d > 0 && d < R) {
        p.x = cx + (dx / d) * R
        p.z = cz + (dz / d) * R
      } else if (d === 0) {
        const out = [[p.x - x0, -1, 0], [x1 - p.x, 1, 0], [p.z - z0, 0, -1], [z1 - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0]
        p.x += out[1] * (out[0] + R)
        p.z += out[2] * (out[0] + R)
      }
    }
    for (const [x, z, r] of w.poles) {
      const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), m = r + 0.24
      if (d < m && d > 0) {
        p.x = x + (dx / d) * m
        p.z = z + (dz / d) * m
      }
    }
    if (place === 'street') {
      p.x = clamp(p.x, -107, 107)
      const pier = p.x > 37 && p.x < 41
      p.z = clamp(p.z, -96, pier ? 111.6 : 90.6)
      for (const c of traffic) {
        const dx = p.x - c.g.position.x, dz = p.z - c.g.position.z
        if (Math.abs(dx) < 2.6 && Math.abs(dz) < 1.25) p.z += Math.sign(dz || 1) * (1.25 - Math.abs(dz))
      }
    }
  }
  function walk(dt) {
    let x = input.x, y = input.y
    const k = input.keys
    if (k.has('a') || k.has('arrowleft')) x -= 1
    if (k.has('d') || k.has('arrowright')) x += 1
    if (k.has('w') || k.has('arrowup')) y -= 1
    if (k.has('s') || k.has('arrowdown')) y += 1
    const l = Math.hypot(x, y)
    const run = input.run || k.has('shift')
    const speed = mode !== 'walk' || busy ? 0 : Math.min(1, l) * (run ? (place === 'street' ? 5.6 : 3) : place === 'street' ? 2.2 : 1.6)
    if (l > 0.08 && speed) {
      const a = view + Math.atan2(-x, -y)
      yaw = turn(yaw, a, 1 - Math.exp(-dt * 11))
      vel.x = lerp(vel.x, Math.sin(a) * speed, 1 - Math.exp(-dt * 12))
      vel.z = lerp(vel.z, Math.cos(a) * speed, 1 - Math.exp(-dt * 12))
      idleLook = 0
    } else {
      vel.x *= Math.exp(-dt * 13)
      vel.z *= Math.exp(-dt * 13)
      idleLook += dt
    }
    const before = pos.clone()
    pos.x += vel.x * dt
    pos.z += vel.z * dt
    collide(pos)
    const floor = place === 'street' ? groundAt(pos.x, pos.z) : 0
    if (!grounded) {
      lift -= 13 * dt
      pos.y += lift * dt
      if (pos.y <= floor) {
        pos.y = floor
        grounded = true
        audio.step(surface(), true)
      }
    } else if (floor < pos.y - 0.7) {
      grounded = false
      lift = 0
    } else pos.y = lerp(pos.y, floor, 1 - Math.exp(-dt * 18))
    const real = Math.hypot(pos.x - before.x, pos.z - before.z) / Math.max(dt, 0.001)
    // The camera slowly comes round behind him.
    if (time - looked > 1.1 && real > 0.6 && !eye) {
      const off = Math.atan2(Math.sin(yaw - view), Math.cos(yaw - view))
      if (Math.abs(off) < 2.5) view += off * Math.min(1, dt * (0.75 + real * 0.16))
      tilt = lerp(tilt, 0.17, dt * 0.6)
    }
    return Math.min(real, 6)
  }
  const surface = () => (place !== 'street' ? 'wood' : pos.z > 56.6 ? (pos.x > 37 && pos.x < 41 ? 'wood' : 'sand') : 'stone')

  // ---- camera
  const camNow = new T.Vector3(1e9, 0, 0), lookNow = new T.Vector3(), want = new T.Vector3(), aim = new T.Vector3()
  const inWay = (x, z) => walls().poles.some(([a, b, r]) => r < 0.5 && Math.hypot(x - a, z - b) < r + 0.16)
  // A palm close to him is not worth a jump of the camera.
  function clear(from, to) {
    // How far the camera can go back before it hits a wall.
    let t = 1
    const n = 18
    for (let i = 3; i <= n; i++) {
      const k = i / n
      const x = lerp(from.x, to.x, k), y = lerp(from.y, to.y, k), z = lerp(from.z, to.z, k)
      if (walls().solids.some(([a, b, c, d, h]) => x > a - 0.2 && x < b + 0.2 && z > c - 0.2 && z < d + 0.2 && y < h + 0.1 && h > 1.3) || (place === 'street' && k > 0.55 && inWay(x, z))) {
        t = Math.max(0.2, (i - 1.6) / n)
        break
      }
    }
    return t
  }
  function shoot(dt) {
    const tall = innerHeight > innerWidth
    let fov = tall ? 60 : 50
    let speed = 14
    if (mode === 'gym') {
      const s = gym.eye
      aim.set(pos.x, pos.y + gym.up + (gym.id === 'pull' ? 0.25 : 0), pos.z)
      want.set(pos.x + s[0] * (tall ? 1.15 : 0.95), aim.y + s[1], pos.z + s[2] * (tall ? 1.2 : 0.95))
      if (tall) aim.y -= 0.45
      speed = 5
    } else if (mode === 'piano') {
      aim.set(PIANO.x + (tall ? 0 : 0.1), tall ? 0.7 : 0.72, PIANO.z)
      want.set(PIANO.x + 1.35, tall ? 2.1 : 1.95, tall ? 2.2 : 1.35)
      speed = 5
    } else if (mode === 'guitar') {
      aim.set(pos.x, tall ? 0.75 : 0.85, pos.z)
      want.set(pos.x + Math.sin(yaw + 0.35) * 2.5, 1.5, pos.z + Math.cos(yaw + 0.35) * 2.5)
      speed = 5
    } else if (mode === 'phone') {
      const a = yaw + 0.42
      aim.set(pos.x, pos.y + (tall ? 1.02 : 1.42), pos.z)
      want.set(pos.x + Math.sin(a) * 1.75, pos.y + (tall ? 1.72 : 1.62), pos.z + Math.cos(a) * 1.75)
      if (!tall) {
        aim.x += Math.sin(a + PI / 2) * 0.55
        aim.z += Math.cos(a + PI / 2) * 0.55
      }
      speed = 6
    } else {
      const inside = place !== 'street'
      const D = (inside ? Math.min(dist, 2.7) : dist) * (tall ? 1.12 : 1)
      const side = tall ? 0.12 : 0.42
      aim.set(pos.x - Math.cos(view) * side, pos.y + 1.5, pos.z + Math.sin(view) * side)
      want.set(aim.x - Math.sin(view) * Math.cos(tilt) * D, aim.y + Math.sin(tilt) * D + 0.12, aim.z - Math.cos(view) * Math.cos(tilt) * D)
      want.y = Math.max(want.y, pos.y + 0.3)
      if (inside) {
        const r = room()
        want.x = clamp(want.x, -r.w / 2 + 0.25, r.w / 2 - 0.25)
        want.z = clamp(want.z, -r.d / 2 + 0.25, r.d / 2 - 0.25)
        want.y = Math.min(want.y, r.h - 0.3)
      } else want.lerpVectors(aim, want, clear(aim, want))
    }
    if (camNow.x > 1e8) {
      camNow.copy(want)
      lookNow.copy(aim)
    }
    const k = 1 - Math.exp(-dt * speed)
    camNow.lerp(want, k)
    lookNow.lerp(aim, Math.min(1, k * 1.3))
    camera.position.copy(camNow)
    camera.lookAt(lookNow)
    fov += Math.min(6, Math.max(0, me.move - 3) * 2)
    if (Math.abs(camera.fov - fov) > 0.05) {
      camera.fov = lerp(camera.fov, fov, 1 - Math.exp(-dt * 5))
      camera.updateProjectionMatrix()
    }
  }

  // ---- the drop
  const start = { p: new T.Vector3(), l: new T.Vector3(), f: 42 }
  const frame = () => {
    const a = AERIAL(innerWidth > innerHeight)
    start.p.set(...a.p)
    start.l.set(...a.l)
    start.f = a.f
  }
  frame()
  const FALL = 2.5
  function drop(dt) {
    intro += dt
    hero.root.position.copy(pos)
    hero.root.rotation.y = yaw
    const tall = innerHeight > innerWidth
    const behind = new T.Vector3(pos.x - Math.sin(view) * 4.4, pos.y + 2.1, pos.z - Math.cos(view) * 4.4)
    const eyeLine = new T.Vector3(pos.x + 0.3, pos.y + 1.0, pos.z)
    if (intro < FALL) {
      const t = intro / FALL
      const h = 62 * (1 - t * t)
      hero.root.position.y = pos.y + h
      hero.shadow.visible = false
      hero.body(0.93, 0, 0, 0)
      for (const s of ['L', 'R']) {
        const w = Math.sin(intro * 19 + (s === 'L' ? 0 : 2))
        hero.arm(s, 0.52, 1.55 + w * 0.16, 0.05 + w * 0.12, 0.6, -0.4, -0.4)
        hero.leg(s, 0.17, 0.2 + w * 0.09, w * 0.25, 0.4)
      }
      hero.mesh.rotation.x = 0.25 + t * 1.0
      hero.mesh.rotation.z = Math.sin(intro * 3) * 0.25 * (1 - t)
      const e = ease(clamp(t * 1.04))
      camera.position.lerpVectors(start.p, behind, e)
      camera.position.y += Math.sin(e * PI) * 7
      aim.lerpVectors(start.l, eyeLine, ease(clamp(t * 1.5)))
      aim.y += h * 0.32 * Math.sin(clamp(t) * PI)
      camera.lookAt(aim)
      camera.fov = lerp(start.f, tall ? 60 : 50, e)
    } else {
      const t = intro - FALL
      if (!landed) {
        landed = true
        audio.thud()
        hero.shadow.visible = true
        landingLine = pick(landing)
        puff(pos)
        document.body.classList.add('playing')
      }
      const up = ease(clamp((t - 1.25) / 0.95))
      const shake = calm ? 0 : Math.max(0, 0.35 - t) * 0.4
      hero.mesh.rotation.z = 0
      hero.mesh.rotation.x = (1 - up) * (PI / 2 - 0.02)
      hero.mesh.position.set(0, (1 - up) * 0.13, (1 - up) * -0.85)
      if (up < 1) {
        hero.body(0.93 - Math.sin(up * PI) * 0.32, Math.sin(up * PI) * 0.6, 0, 0)
        for (const s of ['L', 'R']) {
          hero.arm(s, lerp(0.62, 0.27, up), lerp(1.62, 0.86, up), lerp(0.1, 0.05, up), 0.7, -0.4, -0.5)
          hero.leg(s, lerp(0.26, 0.1, up), 0.09 + (s === 'L' ? Math.sin(up * PI) * 0.12 : 0), s === 'L' ? Math.sin(up * PI) * 0.25 : 0, lerp(0.7, 0, up))
        }
      } else {
        const q = t - 2.2
        hero.lookYaw = Math.sin(clamp(q / 1.8) * PI * 2) * 1.15
        hero.locomote(dt, 0)
      }
      if (t > 0.25 && landingLine) {
        hud.say(landingLine, 2)
        landingLine = ''
      }
      camera.position.set(behind.x + (Math.random() - 0.5) * shake, behind.y + (Math.random() - 0.5) * shake, behind.z)
      camera.lookAt(eyeLine)
      camera.fov = tall ? 60 : 50
      if (t > 3.9) begin()
    }
    camera.updateProjectionMatrix()
  }
  function begin() {
    if (mode !== 'intro') return
    hero.flat()
    hero.lookYaw = 0
    hero.shadow.visible = true
    hero.locomote(0, 0)
    document.body.classList.add('playing')
    camNow.copy(camera.position)
    lookNow.set(pos.x, pos.y + 1, pos.z)
    setMode('walk')
    tellJob()
    hud.place('Seafront')
  }

  const dust = Array.from({ length: 14 }, () => {
    const m = new T.Sprite(new T.SpriteMaterial({ map: texture(32, 32, (g) => {
      const r = g.createRadialGradient(16, 16, 0, 16, 16, 16)
      r.addColorStop(0, 'rgba(255,240,220,.8)')
      r.addColorStop(1, 'rgba(255,240,220,0)')
      g.fillStyle = r
      g.fillRect(0, 0, 32, 32)
    }), transparent: true, depthWrite: false }))
    m.visible = false
    scene.add(m)
    return { m, t: 9, d: new T.Vector3() }
  })
  function puff(p) {
    dust.forEach((q, i) => {
      const a = (i / dust.length) * PI * 2
      q.d.set(Math.cos(a), 0.35, Math.sin(a))
      q.m.position.copy(p).addScaledVector(q.d, 0.4)
      q.t = 0
    })
  }

  // ---- one frame
  let stepTimer = 0
  function update(dt) {
    time += dt
    if (mode === 'intro') drop(dt)
    else {
      const speed = walk(dt)
      me.root.position.copy(pos)
      me.root.rotation.y = yaw
      if (mode === 'gym') exercise(dt)
      else if (mode === 'piano') {
        beats = beats.map((b) => b * Math.exp(-dt * 9))
        me.sit(PIANO.seat, time, { keys: PIANO.keys, spread, beat: beats.map((b) => 1 - b * 2) })
      } else if (mode === 'guitar') me.guitar(time, Math.exp(-(time - strumAt) * 7))
      else if (!grounded) me.air(clamp(lift / 5))
      else {
        me.lookYaw = idleLook > 5 && mode === 'walk' ? Math.sin((idleLook - 5) * 0.9) * 0.7 * clamp((idleLook - 5) * 2) : lerp(me.lookYaw, 0, Math.min(1, dt * 6))
        if (me.locomote(dt, speed)) audio.step(surface(), speed > 3.4)
        if (mode === 'phone') {
          me.phone(time)
          me.root.updateMatrixWorld(true)
          me.root.worldToLocal(me.bone.haR.getWorldPosition(handset.position))
          handset.position.add(new T.Vector3(0.075, 0.085, 0.045))
          handset.rotation.set(-0.75, PI, 0, 'YXZ')
        }
      }
      energy = clamp(energy + (mode === 'gym' ? 0 : dt * 0.006))
      if (mode === 'walk' && !busy) hud.action(actions())
      shoot(dt)
    }
    if (place === 'street') {
      people(dt)
      cars(dt)
      world.update(time)
      follow(mode === 'intro' ? lerp(start.l.x, pos.x, clamp(intro / FALL)) : pos.x, mode === 'intro' ? lerp(24, pos.z, clamp(intro / FALL)) : pos.z)
      audio.sea(clamp((pos.z - 34) / 50) * 0.24 + 0.015)
      if (save.night) {
        const lamps = [[-126 + 21 * Math.round((pos.x + 126) / 21), 50], [pos.x > 0 ? 17 : -26, pos.z > 20 ? 41 : 4]]
        lamps.forEach(([x, z], i) => {
          glow[i].position.set(x, 5.2, z)
          glow[i].color.set(i && pos.x > 0 ? '#ffae3d' : '#ffd9a0')
          glow[i].intensity = 75
        })
      }
    }
    for (const q of dust) {
      q.t += dt
      q.m.visible = q.t < 0.8
      if (!q.m.visible) continue
      q.m.position.addScaledVector(q.d, dt * 2.4 * (1 - q.t))
      q.m.scale.setScalar(0.4 + q.t * 1.5)
      q.m.material.opacity = 1 - q.t / 0.8
    }
    bag.rotation.z = Math.sin((time - punchAt) * 7) * Math.exp(-(time - punchAt) * 2.2) * 0.22 * (punchSide === 'L' ? 1 : -1)
    bag.rotation.x = -Math.cos((time - punchAt) * 7) * Math.exp(-(time - punchAt) * 2.2) * 0.16
    if (mode !== 'intro' && (stepTimer += dt) > 0.033 && place === 'street') {
      stepTimer = 0
      roundMap(hud.el.map, { x: pos.x, z: pos.z, yaw }, view, game.job()?.at, 1, energy)
    }
  }
  function exercise(dt) {
    const g = gym
    if (g.tap) {
      if (input.tap && time - punchAt > 0.2) {
        punchSide = punchSide === 'L' ? 'R' : 'L'
        punchAt = time
        audio.swish()
        setTimeout(() => audio.hit(), 70)
        rep()
      }
      const t = (time - punchAt) / 0.24
      me.punch(t < 1 ? Math.sin(clamp(t) * PI) : 0, punchSide, time)
      if (gym) hud.reps(g.n, clamp(1 - t), save, energy)
      input.tap = false
      return
    }
    const strength = 0.75 + (save.back + save.arms + save.chest) * 0.25 + energy * 0.65
    const goal = input.hold ? 1 : 0
    const wasUp = g.k
    if (input.tap) audio.effort(energy)
    input.tap = false
    g.k = clamp(g.k + (goal ? 1.75 * strength * (1 - 0.55 * g.k * (1 - energy)) : -2.5) * dt)
    if (g.k >= 1 && !g.top) g.top = true
    if (g.top && g.k < 0.12 && wasUp >= 0.12) {
      g.top = false
      rep()
      if (!gym) return
    }
    if (g.id === 'pull') me.pullup(g.k, GYM.bar.h - 0.08, time)
    else if (g.id === 'dip') me.dip(1 - g.k)
    else me.pushup(1 - g.k)
    hud.reps(g.n, g.k, save, energy)
  }
  function people(dt) {
    for (const l of locals) {
      const p = l.p.root.position
      const far = Math.hypot(p.x - camera.position.x, p.z - camera.position.z)
      const seen = far < 75
      l.p.root.visible = seen
      const close = Math.hypot(p.x - pos.x, p.z - pos.z)
      l.wait -= dt
      if (l.wait > 0 && close < 4) {
        l.yaw = turn(l.yaw, Math.atan2(pos.x - p.x, pos.z - p.z), 1 - Math.exp(-dt * 7))
        if (seen) {
          l.p.locomote(dt, 0)
          l.p.talk(time)
        }
      } else {
        l.wait = 0
        const [tx, tz] = l.route[l.to]
        const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz)
        if (d < 0.5) l.to = (l.to + 1) % 4
        const stop = close < 1.15 && mode === 'walk'
        l.yaw = turn(l.yaw, Math.atan2(dx, dz), 1 - Math.exp(-dt * 5))
        const v = stop ? 0 : l.speed
        p.x += Math.sin(l.yaw) * v * dt
        p.z += Math.cos(l.yaw) * v * dt
        p.y = groundAt(p.x, p.z)
        if (far < 45) l.p.locomote(dt, v)
        else if (seen && ((l.skip = !l.skip))) l.p.locomote(dt * 2, v)
      }
      l.p.root.rotation.y = l.yaw
    }
  }
  function cars(dt) {
    for (const c of traffic) {
      let free = 60
      const ahead = (x, z, w) => {
        const d = (x - c.x) * c.dir
        if (d > 0 && Math.abs(z - c.z) < w) free = Math.min(free, d)
      }
      if (mode !== 'intro') ahead(pos.x, pos.z, 1.9)
      for (const l of locals) ahead(l.p.root.position.x, l.p.root.position.z, 1.6)
      for (const o of traffic) if (o !== c) ahead(o.x, o.z, 1)
      const goal = free < 5.4 ? 0 : free < 13 ? c.speed * 0.4 : c.speed
      c.v = lerp(c.v, goal, 1 - Math.exp(-dt * (goal < c.v ? 4.5 : 1)))
      c.honk = c.v < 0.4 && Math.abs(pos.z - c.z) < 1.9 && Math.abs(pos.x - c.x) < 7 ? c.honk + dt : 0
      if (c.honk > 1.6) {
        audio.horn()
        c.honk = -3
      }
      c.x += c.v * c.dir * dt
      if (c.x * c.dir > 200) c.x = -200 * c.dir
      c.g.position.x = c.x
    }
  }

  // ---- size and speed. If the phone struggles, the picture gets a little softer.
  const resize = () => {
    renderer.setPixelRatio(ratio)
    renderer.setSize(innerWidth, innerHeight)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    frame()
  }
  addEventListener('resize', resize)
  resize()
  go('street', pos.x, pos.z, yaw)
  view = 2.6
  muscle()
  hud.mode('intro')
  hero.root.position.set(0, -50, 0)
  camera.position.copy(start.p)
  camera.lookAt(start.l)
  camera.fov = start.f
  camera.updateProjectionMatrix()
  follow(start.l.x, 24)
  people(0.001)
  for (const l of locals) l.p.locomote(0.01, l.speed)
  renderer.compile(scene, camera)
  renderer.render(scene, camera)
  onReady?.(canvas)

  let last = 0, slow = 0, frames = 0, sum = 0, running = true
  function tick(now) {
    if (!running) return
    requestAnimationFrame(tick)
    const raw = (now - last) / 1000
    last = now
    if (document.hidden || raw > 1) return
    update(Math.min(raw, 0.05))
    renderer.render(scene, camera)
    sum += raw
    if (++frames === 45) {
      const fps = frames / sum
      frames = sum = 0
      slow = fps < 38 ? slow + 1 : 0
      if (slow > 1 && ratio > 0.8) {
        ratio = Math.max(0.8, ratio * 0.84)
        slow = 0
        resize()
      }
    }
  }
  document.addEventListener('visibilitychange', () => audio.pause(document.hidden))
  audio.start(sound)
  if (running) {
    if (calm) begin()
    else audio.whoosh(FALL)
    last = performance.now()
    requestAnimationFrame(tick)
  }
  // Only in test builds (vite build --mode test), never on the real site.
  if (import.meta.env.MODE === 'test') {
    window.game = {
      T, scene, camera, renderer, save, hud, audio, radio, locals, traffic, rooms,
      get state() { return { mode, place, x: pos.x, y: pos.y, z: pos.z, yaw, view, energy, reps: gym?.n, k: gym?.k, label: mode === 'walk' ? actions()?.label : null } },
      step(s, n = Math.ceil(s * 30)) { for (let i = 0; i < n; i++) update(s / n) },
      draw() { renderer.render(scene, camera); return renderer.info.render },
      put(x, z, a, w = place) { if (w !== place) go(w, x, z, a); pos.set(x, w === 'street' ? groundAt(x, z) : 0, z); yaw = view = a; vel.set(0, 0, 0); camNow.set(1e9, 0, 0) },
      look(a, t, d) { view = a; if (t != null) tilt = t; if (d) dist = d; looked = 1e9; camNow.set(1e9, 0, 0) },
      face(a) { yaw = a }, input, act: doAction, begin, press, finish, setMode, light, leave,
    }
  }
}

// The words on the back of his shirt. A small patch that follows the chest.
function backText(person) {
  const { nx, ny, A } = back
  const g = new T.BufferGeometry()
  const uv = [], idx = []
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    uv.push(1 - i / (nx - 1), 1 - j / (ny - 1))
    if (i < nx - 1 && j < ny - 1) {
      const a = j * nx + i
      idx.push(a, a + 1, a + nx, a + 1, a + nx + 1, a + nx)
    }
  }
  const chest = person.bone.chest
  const o = new T.Vector3()
  for (let b = chest; b.isBone; b = b.parent) o.add(b.position)
  g.setAttribute('position', new T.Float32BufferAttribute(A.map((v, i) => v - [o.x, o.y, o.z][i % 3] - (i % 3 === 2 ? 0.004 : 0)), 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  const map = texture(512, 104, (c, w, h) => {
    c.fillStyle = '#17131c'
    c.font = '700 78px "Barlow Condensed"'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('@marioc.tech', w / 2, h * 0.52)
  }, { aniso: 8 })
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ map, transparent: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }))
  chest.add(m)
  return new T.Object3D()
}

function boxingBag() {
  const g = new T.Group()
  g.position.set(GYM.bag.x, 2.55, GYM.bag.z)
  const m = new T.Mesh(new T.CapsuleGeometry(0.2, 0.9, 4, 14), MATS.red)
  m.position.y = -1
  g.add(m)
  const s = new T.Mesh(new T.CylinderGeometry(0.205, 0.205, 0.07, 14), MATS.cream)
  s.position.y = -0.8
  g.add(s)
  return g
}
const MATS = { red: new T.MeshLambertMaterial({ color: '#b32f26' }), cream: new T.MeshLambertMaterial({ color: '#f4ead8' }) }
function MATbox(g) {
  const m = new T.Mesh(new T.BoxGeometry(0.3, 0.2, 0.8), new T.MeshBasicMaterial({ color: '#fff3cc' }))
  m.position.set(-0.3, 1.53, 0)
  g.add(m)
}

// Sunset or night sky, painted once.
function paintSky(night, sun) {
  const W = 2048, H = 1024
  const t = texture(W, H, (g) => {
    const s = g.createLinearGradient(0, 0, 0, H * 0.5)
    ;(night ? [[0, '#060918'], [0.45, '#121640'], [0.78, '#3c2b5c'], [1, '#7a4766']] : [[0, '#2f66a8'], [0.4, '#6f93c4'], [0.68, '#c9a3b4'], [0.86, '#f5a582'], [1, '#ffc58c']]).forEach(([a, c]) => s.addColorStop(a, c))
    g.fillStyle = s
    g.fillRect(0, 0, W, H * 0.5 + 1)
    g.fillStyle = night ? '#2c2140' : '#e8b18c'
    g.fillRect(0, H * 0.5, W, H * 0.5)
    const sx = (Math.atan2(sun.z, sun.x) / (PI * 2) + 0.5) * W
    const low = H * 0.5 - 88
    if (!night) {
      for (const x of [sx - W, sx, sx + W]) {
        const r = g.createRadialGradient(x, low, 8, x, low, 520)
        r.addColorStop(0, 'rgba(255,240,200,1)')
        r.addColorStop(0.05, 'rgba(255,232,180,.95)')
        r.addColorStop(0.14, 'rgba(255,205,130,.55)')
        r.addColorStop(1, 'rgba(255,170,100,0)')
        g.fillStyle = r
        g.fillRect(0, 0, W, H * 0.5)
      }
    } else for (let i = 0; i < 700; i++) {
      g.globalAlpha = Math.random() * 0.8
      g.fillStyle = '#ffffff'
      g.fillRect(Math.random() * W, Math.random() ** 1.4 * H * 0.42, 1.6, 1.6)
    }
    let seed = 7
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 26; i++) {
      const x = rnd() * W, y = H * (0.2 + rnd() * 0.25), w = 90 + rnd() * 190
      for (let k = 0; k < 22; k++) {
        const px = x + (rnd() - 0.5) * w * 1.7, py = y + (rnd() - 0.5) * 20, r = (20 + rnd() * 46) * (w / 170)
        for (const wrap of [-W, 0, W]) {
          g.save()
          g.translate(px + wrap, py)
          g.scale(1.9, 0.42)
          const c = g.createRadialGradient(0, 0, 0, 0, 0, r)
          const warm = Math.max(0, 1 - Math.abs(px - sx) / 700)
          c.addColorStop(0, night ? 'rgba(120,96,150,.07)' : `rgba(255,${(206 + warm * 26) | 0},${(186 - warm * 10) | 0},${0.15 + warm * 0.08})`)
          c.addColorStop(1, 'rgba(255,200,180,0)')
          g.globalAlpha = 1
          g.fillStyle = c
          g.fillRect(-r, -r, r * 2, r * 2)
          g.restore()
        }
      }
    }
  }, { aniso: 1 })
  t.mapping = T.EquirectangularReflectionMapping
  return t
}
