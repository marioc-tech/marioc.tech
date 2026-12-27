// For the normal pages: /links and /simple.
import './input.css'
import { setupActions } from './actions.js'

setupActions()

// The simple page is also shown on the computer and the phone inside the game.
if (window.top !== window) {
  document.documentElement.classList.add('is-inside')
  for (const n of document.querySelectorAll('[data-outside]')) n.hidden = true
  for (const n of document.querySelectorAll('[data-inside]')) n.hidden = false
  for (const a of document.querySelectorAll('[data-out]')) {
    a.target = '_blank'
    a.rel = 'noopener'
  }
}
