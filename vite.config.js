import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const root = path.dirname(fileURLToPath(import.meta.url))

function prettyHtml() {
  return {
    name: 'pretty-html',
    configureServer(server) {
      server.middlewares.use(rewriteLinks)
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewriteLinks)
    },
  }
}

function rewriteLinks(req, _res, next) {
  const url = req.url?.split('?')[0]
  if (url === '/links' || url === '/links/') req.url = '/links.html'
  next()
}

export default defineConfig({
  plugins: [react(), tailwindcss(), prettyHtml()],
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(root, 'index.html'),
        links: path.resolve(root, 'links.html'),
        notFound: path.resolve(root, '404.html'),
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 4721,
  },
  preview: {
    host: '0.0.0.0',
    port: 4733,
  },
})
