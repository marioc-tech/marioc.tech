import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { crc32, deflateSync } from 'node:zlib'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { render } from './src/render.js'

const root = fileURLToPath(new URL('.', import.meta.url))
const pictures = resolve(root, 'src/assets/pictures')
const generated = resolve(root, 'src/assets/generated')
mkdirSync(generated, { recursive: true })

// The people in the game are sculpted from code. This takes about 15 seconds, the first time only.
if (!['hero', 'beach', 'man', 'woman', 'old'].every((n) => existsSync(resolve(generated, `${n}.bin`)))) {
  console.log('Sculpting the characters...')
  execFileSync(process.execPath, [resolve(root, 'tools/character/body.js')], { stdio: 'inherit' })
}

// A plain sunset colour, used only while a picture is missing from src/assets/pictures.
function plain(w, h, top, low) {
  const rows = Buffer.concat(Array.from({ length: h }, (_, y) => Buffer.concat([Buffer.from([0]), Buffer.concat(Array(w).fill(Buffer.from(top.map((c, i) => Math.round(c + ((low[i] - c) * y) / h)))))])))
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data])
    const out = Buffer.alloc(body.length + 8)
    out.writeUInt32BE(data.length, 0)
    body.copy(out, 4)
    out.writeUInt32BE(crc32(body), body.length + 4)
    return out
  }
  const size = Buffer.alloc(13)
  size.writeUInt32BE(w, 0)
  size.writeUInt32BE(h, 4)
  size.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', size), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))])
}
const oldAvatar = resolve(root, 'src/assets/images/avatar-round.webp')
for (const [name, stand] of [['start-wide.webp', [[92, 86, 130], [240, 160, 110]]], ['start-tall.webp', [[92, 86, 130], [240, 160, 110]]], ['work.webp', [[30, 28, 26], [70, 48, 14]]], ['face.webp', null]]) {
  const from = resolve(pictures, name)
  if (existsSync(from)) copyFileSync(from, resolve(generated, name))
  else {
    console.warn(`Missing picture: src/assets/pictures/${name}`)
    if (!stand && existsSync(oldAvatar)) copyFileSync(oldAvatar, resolve(generated, name))
    else writeFileSync(resolve(generated, name), plain(48, 48, ...(stand || [[120, 90, 110], [240, 160, 110]])))
  }
}

// Fills the pages with the content from src/data.
const content = {
  name: 'content',
  transformIndexHtml: { order: 'pre', handler: (html) => render(html) },
}

// Cloudflare Pages serves links.html at /links with no extra redirect to /links/.
const cleanUrls = {
  name: 'clean-urls',
  enforce: 'post',
  generateBundle(options, bundle) {
    for (const name of ['links', 'simple']) {
      const page = bundle[`${name}/index.html`]
      if (page) page.fileName = `${name}.html`
    }
  },
  // The new share picture replaces the one in public.
  closeBundle() {
    const from = resolve(pictures, 'og.jpg'), to = resolve(root, 'dist/og-image.jpg')
    if (existsSync(from) && existsSync(to)) copyFileSync(from, to)
  },
}

export default defineConfig({
  plugins: [tailwindcss(), content, cleanUrls],
  build: {
    assetsInlineLimit: 0,
    modulePreload: { polyfill: false },
    chunkSizeWarningLimit: 800, // the game, loaded only after a click on Drop in
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        links: resolve(root, 'links/index.html'),
        simple: resolve(root, 'simple/index.html'),
        notFound: resolve(root, '404.html'),
      },
    },
  },
})
