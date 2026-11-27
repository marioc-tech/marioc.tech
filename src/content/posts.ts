export type Post = {
  slug: string
  title: string
  date: string
  summary: string
  sample: boolean
  tags: string[]
  body: string
}

const files = import.meta.glob('./posts/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

function parseFrontmatter(raw: string) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw)
  if (!match) {
    return { data: {} as Record<string, string>, body: raw }
  }

  const data: Record<string, string> = {}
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

  return { data, body: match[2] }
}

function slugFromPath(path: string) {
  const file = path.split('/').pop() ?? path
  return file.replace(/\.md$/, '')
}

function parseTags(value: string | undefined) {
  if (!value) return []
  return value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
}

const posts: Post[] = Object.entries(files)
  .map(([path, raw]) => {
    const { data, body } = parseFrontmatter(raw)
    const slug = slugFromPath(path)
    return {
      slug,
      title: data.title || slug,
      date: data.date || '',
      summary: data.summary || '',
      sample: data.sample === 'true',
      tags: parseTags(data.tags),
      body: body.trim(),
    }
  })
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))

export function getPosts() {
  return posts
}

export function getLatestPosts(limit = 3) {
  return posts.slice(0, limit)
}

export function getPost(slug: string) {
  return posts.find((post) => post.slug === slug)
}

export function getNeighbors(slug: string) {
  const index = posts.findIndex((post) => post.slug === slug)
  if (index === -1) return { newer: undefined, older: undefined }
  return {
    newer: posts[index - 1],
    older: posts[index + 1],
  }
}

export function getTags() {
  const tags = new Set<string>()
  for (const post of posts) {
    for (const tag of post.tags) tags.add(tag)
  }
  return [...tags]
}

export function readingLabel(body: string) {
  const words = body.trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.round(words / 200))
  return `${minutes} min read`
}
