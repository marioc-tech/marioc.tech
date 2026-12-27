import './input.css'

// The game is big, so nothing of it is loaded until someone wants to play.
const start = document.querySelector('#start')
const button = document.querySelector('[data-enter]')
const note = document.querySelector('[data-note]')
const label = button.querySelector('span')

let game
const load = () => (game ??= import('./game/index.js'))
const sorry = (text) => {
  note.innerHTML = `${text} <a href="/simple">Here’s the simple version</a>.`
  button.classList.remove('is-loading')
  label.textContent = 'Drop in'
  button.disabled = false
}

button.disabled = false
button.addEventListener('pointerenter', () => load().catch(() => (game = null)), { once: true })
button.addEventListener('click', async () => {
  const test = document.createElement('canvas')
  if (!test.getContext('webgl2')) return sorry('This browser can’t show 3D.')
  // Phones only allow sound that starts with a tap, so it is switched on here.
  const Sound = window.AudioContext || window.webkitAudioContext
  const sound = Sound && new Sound()
  sound?.resume()
  button.disabled = true
  button.classList.add('is-loading')
  label.textContent = 'Building the street'
  try {
    const { startGame } = await load()
    await startGame({
      sound,
      onReady() {
        start.classList.add('is-gone')
        setTimeout(() => start.remove(), 700)
      },
    })
  } catch (error) {
    console.error(error)
    game = null
    sorry('Something broke on my side.')
  }
})
