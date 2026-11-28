# marioc.tech

One centred links page. Plain HTML and Tailwind v4, built with Vite. No framework, no tracking.
Near-black and white carry the page; the violet accent only lifts the ring, the main button, the caps line and hovers.

## Run it

```bash
npm install
npm run dev
```

## Change things

Everything people see is in `index.html`.

- **A link:** each `<a class="link">` inside the "Find me online" list. Copy one to add another.
- **The status pill:** "Right now I'm building a website checker", under the bio. Keep it to what you're building, never where you are.
- **Push one video:** in the featured card, change the button's `href`, the title and the byline.
- **Sitetest launch:** a ready row sits at the top of the links list, commented out. Add the live address, remove the comment lines, update the status pill.
- **Work with me:** the last row in the links list, a `mailto:` link to me@marioc.tech. Change the address in both places if it ever moves.
- **Share image:** `public/og-image.jpg`, 1200 × 630.
- **Colours and font:** the `@theme` block in `src/input.css`. The accent is the `--color-accent*` tokens.
- **Background:** `.nebula` in `src/input.css`. To calm it down, lower the alpha values in `.n1` to `.n4`.

The profile block (avatar, name, bio, status) deliberately has no fade-in. It's the page's main paint, which Google measures, and a fade from invisible stops browsers recording it.

When the page changes in a way you want Google to notice, update `dateModified` in the JSON-LD and `lastmod` in `public/sitemap.xml`.

## Deploy on Cloudflare Pages

- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `NODE_VERSION` = `22`

`public/_headers` sets the security and caching headers. `public/_redirects` sends the old site's addresses (`/links`, `/work`, `/blog`, `/vlog`) to the home page. `/uses` is deliberately not redirected, so the planned /uses page can go there. Cloudflare serves `404.html` for anything else that doesn't exist.

## Files

```
marioc.tech/
├── public/
│   ├── _headers
│   ├── _redirects
│   ├── apple-touch-icon.png
│   ├── favicon.ico
│   ├── fonts/            Source Sans 3, latin subset, SIL Open Font License
│   ├── og-image.jpg
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── assets/images/avatar-round.webp
│   ├── input.css
│   └── main.js           the share button
├── .gitignore
├── 404.html
├── index.html
├── package.json
└── vite.config.js
```
