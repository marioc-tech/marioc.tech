import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { escapeHtml, loadPosts } from './posts.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const siteUrl = 'https://marioc.tech'
const description =
  'Tech and lifestyle. Mario C. builds apps and websites and writes about how he works and lives.'
const uses = 'A placeholder for the tools I keep around.'
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const posts = loadPosts(root)

const routes = [
  {
    out: 'index.html',
    url: `${siteUrl}/`,
    title: 'Mario C.',
    description: "I build apps and websites. Here's what I'm working on.",
    image: 'default.png',
    alt: 'Mario C.',
  },
  {
    out: 'work/index.html',
    url: `${siteUrl}/work`,
    title: 'Work · Mario C.',
    description,
    image: 'default.png',
    alt: 'Mario C.',
  },
  {
    out: 'blog/index.html',
    url: `${siteUrl}/blog`,
    title: 'Blog · Mario C.',
    description: 'Notes from Mario C.',
    image: 'default.png',
    alt: 'Mario C.',
  },
  {
    out: 'uses/index.html',
    url: `${siteUrl}/uses`,
    title: 'Uses · Mario C.',
    description: uses,
    image: 'default.png',
    alt: 'Mario C.',
  },
  ...posts.map((post) => ({
    out: `blog/${post.slug}/index.html`,
    url: `${siteUrl}/blog/${post.slug}`,
    title: `${post.title} · Mario C.`,
    description: post.summary || description,
    image: `${post.slug}.png`,
    alt: post.title,
  })),
]

for (const route of routes) {
  const imageFile = path.join(root, 'public/og', route.image)
  const imageName = fs.existsSync(imageFile) ? route.image : 'default.png'
  const image = `${siteUrl}/og/${imageName}`
  let html = template
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`)
  html = replaceMeta(html, 'name', 'description', route.description)
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${escapeHtml(route.url)}" />`,
  )
  html = replaceMeta(html, 'property', 'og:url', route.url)
  html = replaceMeta(html, 'property', 'og:title', route.title)
  html = replaceMeta(html, 'property', 'og:description', route.description)
  html = replaceMeta(html, 'property', 'og:image', image)
  html = replaceMeta(html, 'property', 'og:image:alt', route.alt)
  html = replaceMeta(html, 'name', 'twitter:title', route.title)
  html = replaceMeta(html, 'name', 'twitter:description', route.description)
  html = replaceMeta(html, 'name', 'twitter:image', image)

  const file = path.join(dist, route.out)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
}

function replaceMeta(html, attr, key, value) {
  const pattern = new RegExp(
    `<meta ${attr}="${key}" content="[^"]*"\\s*/?>`,
  )
  const next = `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`
  if (!pattern.test(html)) return html
  return html.replace(pattern, next)
}
