import fs from 'node:fs'
import path from 'node:path'

export function loadPosts(root) {
  const dir = path.join(root, 'src/content/posts')
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const raw = fs.readFileSync(path.join(dir, file), 'utf8')
      const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw)
      const data = {}
      const body = match ? match[2].trim() : raw.trim()
      if (match) {
        for (const line of match[1].split('\n')) {
          const trimmed = line.trim()
          if (!trimmed || trimmed.startsWith('#')) continue
          const sep = trimmed.indexOf(':')
          if (sep === -1) continue
          const key = trimmed.slice(0, sep).trim()
          let value = trimmed.slice(sep + 1).trim()
          if (
            (value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))
          ) {
            value = value.slice(1, -1)
          }
          data[key] = value
        }
      }
      const tags = (data.tags || '')
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
      return {
        slug: file.replace(/\.md$/, ''),
        title: data.title || file.replace(/\.md$/, ''),
        date: data.date || '',
        summary: data.summary || '',
        tags,
        body,
      }
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
}

export function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

export function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
