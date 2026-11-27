import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { escapeXml, loadPosts } from './posts.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const siteUrl = 'https://marioc.tech'
const description =
  'Tech and lifestyle. Mario C. builds apps and websites and writes about how he works and lives.'

const posts = loadPosts(root)

const items = posts
  .map((post) => {
    const link = `${siteUrl}/blog/${post.slug}`
    const categories = post.tags
      .map((tag) => `      <category>${escapeXml(tag)}</category>`)
      .join('\n')
    const pubDate = new Date(`${post.date}T00:00:00Z`).toUTCString()
    return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(post.summary)}</description>
${categories}
    </item>`
  })
  .join('\n')

const lastBuild = posts[0]?.date
  ? new Date(`${posts[0].date}T00:00:00Z`).toUTCString()
  : new Date(0).toUTCString()

const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>Mario C.</title>
    <link>${siteUrl}/</link>
    <description>${escapeXml(description)}</description>
    <language>en-gb</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
${items}
  </channel>
</rss>
`

fs.writeFileSync(path.join(root, 'public/rss.xml'), rss)
