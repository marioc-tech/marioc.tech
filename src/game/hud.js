// Everything on top of the 3D picture: map, buttons, phone, computer, piano, guitar.
import workUrl from '../assets/generated/work.webp'
import { jobs } from '../data/game.js'
import { links } from '../data/links.js'
import { projects } from '../data/projects.js'
import { site } from '../data/site.js'
import { PLACES } from '../data/streets.js'
import { audio } from './audio.js'
import { bigMap } from './map.js'
import { radio, STATIONS } from './radio.js'

const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`
export const ICONS = {
  door: '<path d="M5 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17M3 21h18M12.5 12v1"/>',
  talk: '<path d="M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.7A7.5 7.5 0 1 1 20 11.5z"/>',
  look: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  lift: '<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>',
  hand: '<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-4.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6c-3 0-4.3-1.5-5.5-4L4 13.5a1.5 1.5 0 0 1 2.6-1.4L8 14"/>',
  cup: '<path d="M7 7h10l-1.3 13.5H8.3zM6 7l.6-2.5h10.8L18 7M13 4.5 14.5 1.5"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  screen: '<rect x="3" y="4" width="18" height="12.5" rx="1.5"/><path d="M9 20.5h6M12 16.5v4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  jump: '<path d="M12 20V6M6 11.5 12 5.5l6 6"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  map: '<path d="M9 4 3 6.5V20l6-2.5 6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20"/>',
  radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><circle cx="8" cy="14" r="2.5"/><path d="M14 12h4M14 16h4M6 8l11-5"/>',
  job: '<path d="M5 4h14v16l-7-4-7 4z"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 3.8 5.7 3.8 9s-1.2 6.3-3.8 9c-2.6-2.7-3.8-5.7-3.8-9S9.4 5.7 12 3z"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  next: '<path d="m6 5 9 7-9 7zM19 5v14"/>',
  prev: '<path d="m18 5-9 7 9 7zM5 5v14"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  play: '<path d="M8 5v14l11-7z"/>',
  out: '<path d="M7.5 16.5 16.5 7.5M9 7.5h7.5V15"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
}
export const icon = (n) => svg(ICONS[n])
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const simpleUrl = import.meta.env.DEV ? '/simple/' : '/simple'

const APPS = [
  ['links', 'Links', 'link', '#f4efe6', '#2b2430'],
  ['email', 'Email me', 'mail', '#3b6ea5'],
  ['web', 'marioc.tech', 'globe', '#7c3aed'],
  ['map', 'Map', 'map', '#4c8a5b'],
  ['radio', 'Radio', 'radio', '#d9622b'],
  ['jobs', 'Jobs', 'job', '#b5342a'],
  ['projects', 'Projects', 'code', '#26222e'],
  ['body', 'My body', 'lift', '#1f8f8a'],
  ['settings', 'Settings', 'gear', '#5d5766'],
]

export function createHud(game) {
  const root = document.createElement('div')
  root.className = 'hud'
  root.innerHTML = `
  <canvas class="hud-map" width="300" height="300" aria-label="Map" role="img"></canvas>
  <p class="hud-job"><span></span></p>
  <p class="hud-say" role="status"></p>
  <button class="hud-prompt" type="button" hidden><kbd>E</kbd><span></span></button>
  <p class="hud-place"></p>
  <div class="hud-toast" role="status"><b></b><span></span></div>
  <div class="hud-station"><i></i><p><b></b><span></span></p></div>
  <button class="hud-phone" type="button" aria-label="Open phone">${icon('phone')}<kbd>P</kbd></button>
  <p class="hud-keys"><kbd>W A S D</kbd> move <kbd>Shift</kbd> run <kbd>Space</kbd> jump <kbd>Drag</kbd> look</p>
  <div class="hud-touch">
    <div class="stick"><b></b></div>
    <button class="act" type="button" hidden></button>
    <button class="leap" type="button" aria-label="Jump">${icon('jump')}</button>
  </div>
  <div class="gym" hidden>
    <p class="gym-count"><b>0</b><span></span></p>
    <div class="gym-stats">${['Arms', 'Back', 'Chest'].map((n) => `<p><span>${n}</span><meter min="0" max="1" value="0"></meter></p>`).join('')}<p><span>Energy</span><meter class="energy" min="0" max="1" value="1"></meter></p></div>
    <button class="gym-hold" type="button"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="fill" cx="60" cy="60" r="54" pathLength="100"/></svg><span></span></button>
  </div>
  <button class="leave" type="button" hidden>${icon('close')}<span>Leave</span></button>
  <div class="keys" hidden></div>
  <div class="strings" hidden></div>
  <div class="handset" role="dialog" aria-label="Phone" hidden>
    <div class="handset-bar"><button type="button" class="handset-back" aria-label="Back">${icon('back')}</button><span class="handset-title"></span><button type="button" class="handset-close" aria-label="Put phone away">${icon('close')}</button></div>
    <div class="handset-screen"></div>
  </div>
  <div class="window" role="dialog" aria-label="Computer" hidden>
    <div class="window-bar">
      <div class="window-tabs"><button type="button" data-tab="mario">marioc.tech</button><button type="button" data-tab="cwd">cwd.studio</button></div>
      <a class="window-open" target="_blank" rel="noopener">Open in a new tab ${icon('out')}</a>
      <button type="button" class="window-close" aria-label="Leave the computer">${icon('close')}</button>
    </div>
    <div class="window-page"></div>
  </div>
  <div class="card" role="dialog" aria-label="Project" hidden></div>
  <div class="burnt" hidden><h2>Burnt out</h2><p></p><button type="button" class="big">Try again</button></div>
  <div class="shipped" role="status"><b>Shipped</b><span></span></div>
  <div class="fade"></div>`
  document.body.append(root)
  const $ = (s) => root.querySelector(s)
  const el = {
    map: $('.hud-map'), job: $('.hud-job span'), say: $('.hud-say'), prompt: $('.hud-prompt'), place: $('.hud-place'), toast: $('.hud-toast'),
    station: $('.hud-station'), stick: $('.stick'), act: $('.act'), leap: $('.leap'), gym: $('.gym'), hold: $('.gym-hold'), leave: $('.leave'),
    keys: $('.keys'), strings: $('.strings'), handset: $('.handset'), screen: $('.handset-screen'), window: $('.window'), card: $('.card'), burnt: $('.burnt'), shipped: $('.shipped'), fade: $('.fade'),
  }
  const timers = {}
  const flash = (node, ms) => {
    node.classList.remove('on')
    void node.offsetWidth
    node.classList.add('on')
    clearTimeout(timers[node.className])
    timers[node.className] = setTimeout(() => node.classList.remove('on'), ms)
  }

  const hud = {
    el, root,
    say(text, seconds = 3.4) {
      el.say.textContent = text
      clearTimeout(timers.say)
      el.say.classList.add('on')
      timers.say = setTimeout(() => el.say.classList.remove('on'), seconds * 1000)
    },
    place(text) {
      el.place.textContent = text
      flash(el.place, 2800)
    },
    toast(title, text) {
      el.toast.querySelector('b').textContent = title
      el.toast.querySelector('span').textContent = text
      clearTimeout(timers.toast)
      el.toast.classList.add('on')
      timers.toast = setTimeout(() => el.toast.classList.remove('on'), 3600)
    },
    shipped(text) {
      el.shipped.querySelector('span').textContent = text
      clearTimeout(timers.shipped)
      el.shipped.classList.add('on')
      timers.shipped = setTimeout(() => el.shipped.classList.remove('on'), 2800)
    },
    action(a) {
      el.prompt.hidden = el.act.hidden = !a
      if (!a) return
      el.prompt.querySelector('span').textContent = a.label
      el.act.innerHTML = `${icon(a.icon)}<span>${esc(a.short || a.label)}</span>`
    },
    job(text) { el.job.textContent = text || '' },
    async fade(during) {
      el.fade.classList.add('on')
      await new Promise((r) => setTimeout(r, 320))
      await during()
      await new Promise((r) => setTimeout(r, 90))
      el.fade.classList.remove('on')
    },
    mode(name) { root.dataset.mode = name },
  }

  // ---- phone
  let screen = 'home'
  const stationCard = (s) => {
    const on = radio.playing?.id === s.id
    return `<button type="button" class="station ${on ? 'on' : ''}" data-station="${s.id}"><i data-art="${s.id}"></i><span><b>${s.name}</b>${s.text}</span>${on ? '<em><u></u><u></u><u></u></em>' : ''}</button>`
  }
  const views = {
    home: ['19:42', () => `<div class="apps">${APPS.map(([id, name, ic]) => `<button type="button" class="app" data-app="${id}"><i>${icon(ic)}${id === 'jobs' && game.left() ? `<em>${game.left()}</em>` : ''}</i>${name}</button>`).join('')}</div>`],
    links: ['Links', () => `<div class="list">${links.map((l) => `<a href="${l.href}" target="_blank" rel="noopener me"><b>${l.label}</b><span>${l.detail}</span>${icon('out')}</a>`).join('')}</div>`],
    email: ['Email me', () => `<div class="note"><p>Got an app or a website in mind? I read every email.</p><p class="mail">${site.email}</p><button type="button" class="big" data-copy>Copy address</button><a class="big line" href="mailto:${site.email}">Write an email</a></div>`],
    web: ['marioc.tech', () => `<iframe title="marioc.tech" src="${simpleUrl}"></iframe>`],
    map: ['Map', () => `<canvas class="big-map" width="560" height="820"></canvas><ul class="legend">${Object.values(PLACES).map((p) => `<li><b data-letter="${p.letter}">${p.letter}</b>${p.name}</li>`).join('')}</ul>`],
    radio: ['Radio', () => `<div class="stations">${STATIONS.map(stationCard).join('')}</div><div class="player"><button type="button" data-skip="-1" aria-label="Previous station">${icon('prev')}</button><button type="button" class="main" data-toggle aria-label="${radio.playing ? 'Stop' : 'Play'}">${icon(radio.playing ? 'pause' : 'play')}</button><button type="button" data-skip="1" aria-label="Next station">${icon('next')}</button></div>`],
    jobs: ['Jobs', () => `<div class="list">${jobs.map((j) => {
      const done = game.save.done.includes(j.id), now = game.job()?.id === j.id
      return `<button type="button" class="${done ? 'done' : now ? 'now' : ''}" data-job="${j.id}" ${done ? 'disabled' : ''}><b>${j.title}</b><span>${done ? 'Shipped' : j.text}</span>${done ? icon('check') : now ? '<em>Now</em>' : ''}</button>`
    }).join('')}</div>`],
    projects: ['Projects', () => `<div class="list"><a href="https://cwd.studio" target="_blank" rel="noopener"><b>cwd.studio</b><span>The web studio I run.</span>${icon('out')}</a><button type="button" disabled><b>Sitetest</b><span>A tool that checks websites. Opening soon.</span></button>${projects.map((p) => `<a href="${p.href}" target="_blank" rel="noopener"><b>${esc(p.name)}</b><span>${esc(p.text)}</span>${icon('out')}</a>`).join('')}</div>`],
    body: ['My body', () => {
      const m = game.save
      return `<div class="note"><p class="huge">${m.reps}</p><p>reps so far. Best pull-up set: ${m.best}.</p>${[['Arms', m.arms], ['Back', m.back], ['Chest', m.chest]].map(([n, v]) => `<p class="stat"><span>${n}</span><meter min="0" max="1" value="${v}"></meter></p>`).join('')}<p class="stat"><span>Legs</span><meter min="0" max="1" value="0.04"></meter></p><p>I skip leg day. Don’t tell anyone.</p></div>`
    }],
    settings: ['Settings', () => `<div class="list"><button type="button" data-set="sound"><b>Sound</b><span>${game.save.sound ? 'On' : 'Off'}</span></button><button type="button" data-set="night"><b>Time of day</b><span>${game.save.night ? 'Night' : 'Sunset'}</span></button><button type="button" data-set="stuck"><b>I’m stuck</b><span>Take me back to the square.</span></button><button type="button" data-set="reset"><b>Start over</b><span>Forget all jobs and muscles.</span></button><a href="/links"><b>Leave the game</b><span>Go to the normal links page.</span></a></div>`],
  }
  const show = (name) => {
    screen = name
    const [title, body] = views[name]
    $('.handset-title').textContent = title
    el.handset.dataset.screen = name
    el.screen.innerHTML = body()
    el.screen.scrollTop = 0
    if (name === 'map') bigMap(el.screen.querySelector('canvas'), game.me(), game.job()?.at)
  }
  hud.phone = (open, at = 'home') => {
    el.handset.hidden = !open
    if (open) {
      show(at)
      el.handset.querySelector('.handset-close').focus({ preventScroll: true })
    } else el.screen.innerHTML = ''
  }
  hud.refreshPhone = () => !el.handset.hidden && screen !== 'web' && show(screen)
  hud.stationChip = () => {
    const s = radio.playing
    if (!s) return
    el.station.querySelector('b').textContent = s.name
    el.station.querySelector('span').textContent = s.text
    el.station.querySelector('i').dataset.art = s.id
    clearTimeout(timers.station)
    el.station.classList.add('on')
    timers.station = setTimeout(() => el.station.classList.remove('on'), 3600)
  }
  $('.handset-back').addEventListener('click', () => (screen === 'home' ? game.phone(false) : show('home')))
  $('.handset-close').addEventListener('click', () => game.phone(false))
  el.screen.addEventListener('click', async (e) => {
    const b = e.target.closest('button')
    if (!b) return
    audio.click()
    const d = b.dataset
    if (d.app) show(d.app)
    else if (d.station) {
      radio.play(d.station)
      game.keep('station', d.station)
      show('radio')
    } else if ('toggle' in d) {
      radio.playing ? radio.stop() : radio.play(game.save.station || 'marioc')
      show('radio')
    } else if (d.skip) {
      if (radio.playing) radio.skip(+d.skip)
      else radio.play(game.save.station || 'marioc')
      game.keep('station', radio.playing.id)
      show('radio')
    } else if (d.job) {
      game.keep('job', d.job)
      show('jobs')
    } else if (d.set) game.setting(d.set)
    else if ('copy' in d) {
      try {
        await navigator.clipboard.writeText(site.email)
        b.textContent = 'Copied'
      } catch {
        b.textContent = 'Press and hold the address to copy it'
      }
    }
  })

  // ---- computer
  const cwdPage = () => site.showCwdInside
    ? '<iframe title="cwd.studio" src="https://cwd.studio/"></iframe>'
    : `<div class="cwd"><header><strong>Cwd<i>.</i><span>studio</span></strong><a class="cwd-button" href="https://cwd.studio" target="_blank" rel="noopener">Open the full site</a></header>
      <h2>Your website should bring you work.</h2><p>The web studio I run. Custom websites, online shops and ready-made pages, with every price fixed before we start.</p>
      <ul>${projects.map((p) => `<li><a href="${p.href}" target="_blank" rel="noopener"><i class="shot shot-${p.spot}"></i><b>${esc(p.name)}</b><span>${esc(p.text)}</span></a></li>`).join('')}</ul></div>`
  const tab = (name) => {
    for (const b of root.querySelectorAll('[data-tab]')) b.setAttribute('aria-pressed', b.dataset.tab === name)
    $('.window-open').href = name === 'cwd' ? 'https://cwd.studio/' : '/simple'
    $('.window-page').innerHTML = name === 'cwd' ? cwdPage() : `<iframe title="marioc.tech" src="${simpleUrl}"></iframe>`
  }
  hud.computer = (open, name) => {
    el.window.hidden = !open
    if (open) {
      tab(name)
      $('.window-close').focus({ preventScroll: true })
    } else $('.window-page').innerHTML = ''
  }
  for (const b of root.querySelectorAll('[data-tab]')) b.addEventListener('click', () => tab(b.dataset.tab))
  $('.window-close').addEventListener('click', () => game.leave())

  // ---- project card
  hud.project = (p) => {
    el.card.hidden = !p
    if (!p) return
    el.card.innerHTML = `<i class="shot shot-${p.spot}"></i><div><h2>${esc(p.name)}</h2><p>${esc(p.text)}</p><p class="row"><a class="big" href="${p.href}" target="_blank" rel="noopener">Open the site</a><button type="button" class="big line">Back</button></p></div>`
    el.card.querySelector('button').addEventListener('click', () => game.leave())
    el.card.querySelector('a').focus({ preventScroll: true })
  }

  // ---- piano: any key, as long as you like
  const LOW = 60
  const names = { 60: 'a', 61: 'w', 62: 's', 63: 'e', 64: 'd', 65: 'f', 66: 't', 67: 'g', 68: 'y', 69: 'h', 70: 'u', 71: 'j', 72: 'k', 73: 'o', 74: 'l', 75: 'p', 76: ';', 77: "'" }
  let octave = 0
  const white = (n) => ![1, 3, 6, 8, 10].includes(n % 12)
  const count = () => (innerWidth < 560 ? 17 : innerWidth < 1000 ? 25 : 37)
  function layPiano() {
    const n = count(), start = n > 30 ? 48 : LOW
    let out = '', w = 0
    const whites = Array.from({ length: n }, (_, i) => start + i).filter(white).length
    for (let m = start; m < start + n; m++) {
      if (white(m)) {
        out += `<b data-note="${m}"><span>${names[m] && innerWidth > 800 ? names[m] : ''}</span></b>`
        w++
      } else out += `<u data-note="${m}" data-at="${w / whites}"><span>${names[m] && innerWidth > 800 ? names[m] : ''}</span></u>`
    }
    el.keys.innerHTML = `<div class="octave"><button type="button" data-oct="-1" aria-label="Lower notes">${icon('back')}</button><span>Play anything</span><button type="button" data-oct="1" aria-label="Higher notes">${icon('back')}</button></div><div class="board">${out}</div>`
    el.keys.style.setProperty('--whites', whites)
    for (const u of el.keys.querySelectorAll('u')) u.style.left = `${u.dataset.at * 100}%`
  }
  const down = new Map()
  hud.note = (m, id) => {
    const real = m + octave * 12
    if (down.get(id) === m) return
    hud.noteOff(id)
    down.set(id, m)
    const g = audio.play('piano', real, 0, 0.75)
    el.keys.querySelector(`[data-note="${m}"]`)?.classList.add('down')
    game.played(real, g)
  }
  hud.noteOff = (id) => {
    if (!down.has(id)) return
    const m = down.get(id)
    down.delete(id)
    if (![...down.values()].includes(m)) el.keys.querySelector(`[data-note="${m}"]`)?.classList.remove('down')
  }
  hud.keyNote = Object.fromEntries(Object.entries(names).map(([m, k]) => [k, +m]))
  const under = (e) => +document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-note]')?.dataset.note
  el.keys.addEventListener('pointerdown', (e) => {
    const o = e.target.closest('[data-oct]')
    if (o) {
      octave = Math.max(-2, Math.min(2, octave + +o.dataset.oct))
      return
    }
    const m = under(e)
    if (m) {
      e.preventDefault()
      hud.note(m, e.pointerId)
    }
  })
  addEventListener('pointermove', (e) => {
    if (!down.has(e.pointerId)) return
    const m = under(e)
    if (m) hud.note(m, e.pointerId)
  })
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => hud.noteOff(e.pointerId))
  hud.piano = (open) => {
    el.keys.hidden = !open
    if (open) layPiano()
  }

  // ---- guitar: choose a chord, run a finger over the strings
  const CHORDS = { Am: [45, 45, 52, 57, 60, 64], F: [41, 48, 53, 57, 60, 65], C: [48, 48, 52, 55, 60, 64], G: [43, 47, 50, 55, 59, 67], Dm: [50, 50, 57, 62, 65, 65], E: [40, 47, 52, 56, 59, 64] }
  let chord = 'Am', lastString = -1, dragging = null
  el.strings.innerHTML = `<div class="chords">${Object.keys(CHORDS).map((c, i) => `<button type="button" data-chord="${c}" aria-pressed="${c === chord}">${c}<kbd>${i + 1}</kbd></button>`).join('')}</div><div class="neck">${'<i></i>'.repeat(6)}<p>Swipe over the strings<span>, or press Space</span></p></div>`
  const neck = el.strings.querySelector('.neck'), wires = [...neck.querySelectorAll('i')]
  const ping = (i, when = 0) => {
    audio.play('guitar', CHORDS[chord][i], when ? audio.now + when : 0, 0.55)
    wires[i].classList.remove('ring')
    void wires[i].offsetWidth
    wires[i].classList.add('ring')
    game.strummed()
  }
  hud.chord = (i) => {
    const c = Object.keys(CHORDS)[i]
    if (!c) return
    chord = c
    for (const b of el.strings.querySelectorAll('[data-chord]')) b.setAttribute('aria-pressed', b.dataset.chord === c)
  }
  hud.strum = () => { for (let i = 0; i < 6; i++) ping(i, i * 0.022 + 0.001) }
  el.strings.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-chord]')
    if (b) return hud.chord(Object.keys(CHORDS).indexOf(b.dataset.chord))
    dragging = e.pointerId
    lastString = -1
    sweep(e)
  })
  const sweep = (e) => {
    const r = neck.getBoundingClientRect()
    const i = Math.max(0, Math.min(5, Math.floor(((e.clientY - r.top) / r.height) * 6)))
    if (lastString < 0) ping(i)
    else for (let k = lastString; k !== i; ) ping((k += Math.sign(i - k)))
    lastString = i
  }
  addEventListener('pointermove', (e) => e.pointerId === dragging && !el.strings.hidden && sweep(e))
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => e.pointerId === dragging && (dragging = null))
  hud.guitar = (open) => { el.strings.hidden = !open }

  // ---- gym
  hud.gym = (o) => {
    el.gym.hidden = !o
    if (!o) return
    el.gym.querySelector('.gym-count span').textContent = o.name
    el.hold.querySelector('span').textContent = o.tap ? 'Punch' : 'Hold'
  }
  hud.reps = (n, k, s, energy) => {
    el.gym.querySelector('.gym-count b').textContent = n
    el.hold.querySelector('.fill').style.strokeDashoffset = 100 - k * 100
    const m = el.gym.querySelectorAll('meter')
    ;[s.arms, s.back, s.chest, energy].forEach((v, i) => { m[i].value = v })
  }
  el.leave.addEventListener('click', () => game.leave())
  $('.hud-phone').addEventListener('click', () => game.phone(true))
  document.documentElement.style.setProperty('--work', `url(${workUrl})`)
  return hud
}
