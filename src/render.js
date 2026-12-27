// Turns the files in src/data into plain HTML while the site is being built.
// The browser receives finished pages, so nothing here is sent to visitors.
import { links } from './data/links.js'
import { projects } from './data/projects.js'
import { site } from './data/site.js'

const paths = {
  home: '<path d="M4 10.8 12 4l8 6.8V19a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19z"/>',
  work: '<rect x="3.5" y="7.5" width="17" height="12.5" rx="2.5"/><path d="M8.5 7.5V6A2 2 0 0 1 10.5 4h3a2 2 0 0 1 2 2v1.5M3.5 12.5h17"/>',
  play: '<path d="M7.5 7.5h9a5 5 0 0 1 4.9 4l.6 3.2a2.7 2.7 0 0 1-4.7 2.2L15.5 15h-7l-1.8 1.9A2.7 2.7 0 0 1 2 14.7l.6-3.2a5 5 0 0 1 4.9-4zM8.5 9.8v3M7 11.3h3M15.8 11.3h.01"/>',
  links: '<path d="M10 14a4 4 0 0 0 5.7 0l3.1-3.1a4 4 0 0 0-5.7-5.7L12 6.3M14 10a4 4 0 0 0-5.7 0l-3.1 3.1a4 4 0 0 0 5.7 5.7L12 17.7"/>',
  profile: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  video: '<rect x="3" y="5.5" width="18" height="13" rx="3.5"/><path d="m10.2 9.3 4.6 2.7-4.6 2.7z"/>',
  photo: '<rect x="3.5" y="6.5" width="17" height="13" rx="3"/><path d="m8.5 6.5 1.3-2.2h4.4l1.3 2.2"/><circle cx="12" cy="13" r="3.3"/>',
  chat: '<path d="M20.5 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.5-4.7a7.5 7.5 0 1 1 15-3.3z"/><path d="M9.5 10h6M9.5 13h3.5"/>',
  code: '<path d="m8 7.5-5 4.5 5 4.5M16 7.5l5 4.5-5 4.5M13.8 5l-3.6 14"/>',
  globe: '<circle cx="12" cy="12" r="8.8"/><path d="M3.2 12h17.6M12 3.2c2.5 2.6 3.7 5.5 3.7 8.8s-1.2 6.2-3.7 8.8c-2.5-2.6-3.7-5.5-3.7-8.8s1.2-6.2 3.7-8.8z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.5 8 5.7 8-5.7"/>',
  copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5"/><path d="M15.5 8.5V6A2 2 0 0 0 13.5 4H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  share: '<path d="M12 15V4m0 0L8 8m4-4 4 4M5 13.5V18a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18v-4.5"/>',
  out: '<path d="M7.5 16.5 16.5 7.5M9 7.5h7.5V15"/>',
  pin: '<path d="M9 4h6l-.8 6 3.3 3.5h-11L9.8 10zM12 13.5V20"/>',
  place: '<path d="M12 21s7-6.2 7-11.2A7 7 0 0 0 5 9.8C5 14.8 12 21 12 21z"/><circle cx="12" cy="10" r="2.5"/>',
}

export const icon = (name) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const linkRows = () => `
<ul class="rows">
  ${links.map((l) => `<li><a class="row" href="${l.href}" rel="me" data-out>
    <span class="row-icon">${icon(l.icon)}</span>
    <span class="row-text"><strong>${esc(l.label)}</strong><span>${esc(l.detail)}</span></span>
    <span class="row-end">${icon('out')}</span>
  </a></li>`).join('\n  ')}
  <li class="row-split">
    <a class="row" href="mailto:${site.email}">
      <span class="row-icon">${icon('mail')}</span>
      <span class="row-text"><strong>Work with me on an app or website</strong><span>${site.email}</span></span>
    </a>
    <button class="round" type="button" data-copy="${site.email}" aria-label="Copy email address" hidden>${icon('copy')}${icon('check')}</button>
  </li>
</ul>`

const work = () => `
<ul class="work">
  <li class="work-main"><a href="https://cwd.studio" data-out><strong>cwd.studio</strong><span>The web studio I run. Custom websites, online shops and ready-made pages.</span>${icon('out')}</a></li>
  <li class="work-main"><div><strong>Sitetest</strong><span>A tool that checks your website. Opening soon.</span></div></li>
  ${projects.map((p) => `<li><a href="${p.href}" data-out><strong>${esc(p.name)}</strong><span>${esc(p.text)}</span>${icon('out')}</a></li>`).join('\n  ')}
</ul>`

const parts = {
  linkRows,
  work,
  about: () => site.about.map((t) => `<p>${esc(t)}</p>`).join('\n'),
  stack: () => `<ul class="chips">${site.stack.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`,
  avatar: () => '<img class="avatar" src="/src/assets/generated/face.webp" width="112" height="112" alt="Mario, as he looks in the game" decoding="async">',
}

// <!-- @name --> inserts a block, {{key}} a text from site.js, {{icon:name}} an icon.
export function render(html) {
  return html
    .replace(/<!-- @(\w+) -->/g, (all, name) => {
      if (!parts[name]) throw new Error(`Unknown block: ${name}`)
      return parts[name]()
    })
    .replace(/\{\{icon:(\w+)\}\}/g, (all, name) => icon(name))
    .replace(/\{\{(\w+)\}\}/g, (all, key) => {
      if (!(key in site)) throw new Error(`Unknown text: ${key}`)
      return esc(site[key])
    })
}
