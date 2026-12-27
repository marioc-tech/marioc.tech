// The copy and share buttons, and the small message they show.
const toast = document.querySelector('[data-toast]')
let toastTimer = 0

function showToast(message) {
  toast.textContent = message
  toast.classList.add('is-shown')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => toast.classList.remove('is-shown'), 2200)
}

// The clipboard API first, then the older way that some in-app browsers still need.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const field = document.createElement('textarea')
    field.value = text
    field.readOnly = true
    field.style.position = 'fixed'
    field.style.opacity = '0'
    document.body.append(field)
    field.select()
    let copied = false
    try {
      copied = document.execCommand('copy')
    } catch {}
    field.remove()
    return copied
  }
}

export function setupActions() {
  // iPhones only show the pressed style on touch when a touch listener exists.
  document.addEventListener('touchstart', () => {}, { passive: true })

  for (const button of document.querySelectorAll('[data-copy]')) {
    const text = button.dataset.copy
    let timer = 0
    button.hidden = false
    button.addEventListener('click', async () => {
      const copied = await copyText(text)
      showToast(copied ? 'Email copied' : text)
      if (!copied) return
      button.classList.add('is-done')
      clearTimeout(timer)
      timer = setTimeout(() => button.classList.remove('is-done'), 1800)
    })
  }

  for (const button of document.querySelectorAll('[data-share]')) {
    const url = button.dataset.share
    button.hidden = false
    button.addEventListener('click', async () => {
      if (navigator.share) {
        try {
          await navigator.share({ title: 'Mario C.', url })
          return
        } catch (error) {
          if (error?.name === 'AbortError') return
        }
      }
      showToast((await copyText(url)) ? 'Link copied' : url.replace('https://', ''))
    })
  }
}
