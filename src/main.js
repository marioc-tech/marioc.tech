import './input.css'

const SITE_URL = 'https://marioc.tech/'
const toast = document.querySelector('[data-toast]')
let toastTimer = 0

function showToast(message) {
  if (!toast) return
  toast.textContent = message
  toast.classList.add('is-shown')
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => toast.classList.remove('is-shown'), 2200)
}

// Copy text. The async clipboard first, then the older method that in-app browsers still support.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const field = document.createElement('textarea')
      field.value = text
      field.setAttribute('readonly', '')
      field.style.position = 'fixed'
      field.style.opacity = '0'
      document.body.append(field)
      field.select()
      const copied = document.execCommand('copy')
      field.remove()
      return copied
    } catch {
      return false
    }
  }
}

// Copy buttons, for example the email address. Without JavaScript they stay hidden and the row still opens the mail app.
for (const button of document.querySelectorAll('[data-copy]')) {
  const value = button.dataset.copy
  const label = button.getAttribute('aria-label')
  let resetTimer = 0
  button.hidden = false

  button.addEventListener('click', async () => {
    if (await copyText(value)) {
      button.classList.add('is-done')
      button.setAttribute('aria-label', 'Email copied')
      showToast('Email copied')
      window.clearTimeout(resetTimer)
      resetTimer = window.setTimeout(() => {
        button.classList.remove('is-done')
        button.setAttribute('aria-label', label)
      }, 1800)
    } else {
      showToast(`Could not copy. The address is ${value}`)
    }
  })
}

// Share button: native share sheet where available, copy the link otherwise.
const shareButton = document.querySelector('[data-share]')

if (shareButton) {
  shareButton.hidden = false

  shareButton.addEventListener('click', async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Mario C.', url: SITE_URL })
        return
      } catch (error) {
        if (error?.name === 'AbortError') return
      }
    }

    showToast((await copyText(SITE_URL)) ? 'Link copied' : 'Could not copy. The link is marioc.tech')
  })
}
