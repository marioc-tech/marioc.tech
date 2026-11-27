# Deploy on Cloudflare Pages

The site is static. Cloudflare Pages builds it from this GitHub repo.

## Connect the repo

1. In Cloudflare, open Workers & Pages, then Create, then Pages, then Connect to Git.
2. Choose the GitHub repo.
3. Set the build like this:
   - Framework preset: Vite
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variable: `NODE_VERSION` = `20`
4. Save and deploy.

## Add the domain

1. Open the Pages project, then Custom domains.
2. Add `marioc.tech`.
3. Follow the DNS instructions Cloudflare shows. If the domain is already on Cloudflare, it can add the record for you.

## What the build produces

`npm run build` writes `dist`. Cloudflare publishes that folder.

- `/` comes from `index.html`
- `/links` comes from `links.html`
- `/work`, `/blog`, `/uses`, and each post are real HTML files
- Unknown addresses use `404.html`
- `public/_redirects` is copied into `dist`. It does not send every address to `index.html`, so missing pages stay 404s
- `public/_headers` is copied into `dist` and sets caching and security headers
- `rss.xml` and the images in `og/` are already in the repo. The build does not need Python

## Upload a folder instead

If you are not using Git, run `npm ci` and `npm run build` on your computer, then in Pages choose Upload assets and upload the `dist` folder.
