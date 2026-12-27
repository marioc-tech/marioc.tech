# marioc.tech

A small 3D neighbourhood you can walk around in, plus two normal pages.

- `/` the start page and the game
- `/links` all my links
- `/simple` the simple website. It also runs on the computer and the phone inside the game.

Built with Vite, plain JavaScript, Tailwind v4 and three.js. No analytics, no cookies.
The game remembers finished jobs and muscles in the browser (localStorage).

## Run it

    npm install
    npm run dev
    npm run build

Node 20.19 or newer. Cloudflare Pages: build command `npm run build`, output folder `dist`.
Work happens on `dev`. `main` is what visitors see.

## Where to change things

| What | File |
| --- | --- |
| Name, tagline, about, stack, email | `src/data/site.js` |
| Links | `src/data/links.js` |
| Projects on the studio wall and the simple page | `src/data/projects.js` |
| Jobs, jokes and what people say | `src/data/game.js` |
| Radio stations | `src/game/radio.js` |
| Buildings, beach, street | `src/game/world.js` |
| Inside the studio and my place | `src/game/rooms.js` |
| What you can do and where | `src/game/index.js`, look for `actions()` |
| The people themselves | `tools/character/body.js`, then `npm run character` |

The people are sculpted from code during the build (about 15 seconds). Pictures are normal files in
`src/assets/pictures`. Both end up in `src/assets/generated`, which is remade by the build.

## Show the real cwd.studio inside the game

cwd.studio currently tells browsers not to show it inside other websites. To allow this one:

1. In the `_headers` file of cwd.studio, change `frame-ancestors 'self'` to
   `frame-ancestors 'self' https://marioc.tech` and remove the `X-Frame-Options` line.
2. Here, set `showCwdInside: true` in `src/data/site.js`.

Until then the computers in the game show the work, with a button to the real site.
