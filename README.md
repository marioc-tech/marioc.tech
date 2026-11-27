# marioc.tech

Personal site for Mario C. A quiet portfolio and blog.

The stack is React, Vite, TypeScript, and Tailwind CSS. It is a static site. There is no backend. It deploys on Cloudflare Pages.

## Run locally

```bash
npm install
npm run dev
```

The dev server prints a local URL. `/` is the portfolio. `/links` is the links page.

## Build

```bash
npm ci
npm run build
npm run preview
```

`npm run build` typechecks, writes `dist`, and refreshes `rss.xml`. Open Graph images are the files already in `public/og`. The build does not run Python.

## Deploy

See [DEPLOY.md](DEPLOY.md). On Cloudflare Pages, use the Vite preset, build command `npm run build`, output directory `dist`, and `NODE_VERSION` `20`. Then add the domain `marioc.tech`.

## Edit the site

Page copy, the Now status, projects, and social links live in `src/content/site.ts`. The Now line on `/links` shows the current time in Asia/Nicosia plus that status.

Posts are Markdown files in `src/content/posts`. Each file starts with a short block:

```md
---
title: Sample post
date: 2026-11-25
summary: One line for the page description.
sample: true
---

The post itself.
```

The home page lists the latest posts and links to `/links`. `/blog` lists all of them, with search, tags, and a reading time. Add tags as a comma-separated line, `tags: sample, notes`. `/work` uses the project list. A project can set `image` to a preview shown on hover. `/uses` reads its line from the config.

`sample-post.md` is only there so the blog layout has a page. Delete it when a real post replaces it.

The newsletter form does not send anywhere. There is a TODO in `src/components/Newsletter.tsx` and in the config for connecting a provider. Until that request succeeds, the form tells the reader it is not connected. It never pretends the signup worked.
