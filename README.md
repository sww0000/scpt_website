# SoCal College Poker Tournament website

Plain HTML, CSS and JavaScript with no build step.

## Deploy

Serve this folder as it is. All paths are relative, so it works at the root of a domain or in a subfolder.

- **GitHub Pages:** Settings > Pages > Deploy from a branch > `main`, `/ (root)`.
- **Netlify, Cloudflare Pages, Vercel:** import the repo, leave the build command empty, and publish the root folder.

## Run locally

From this folder, run the command below and open http://localhost:4173. Opening the files directly will not work, because the 3D intro needs a server.

    python3 -m http.server 4173

## What to edit

| To change | Edit |
| --- | --- |
| Registration link, venue, prizes, format, entry, eligibility, deadline, contact email | `js/config.js` |
| Sponsors | Put the logo files the sponsors supplied in `assets/sponsors/`, then set `logo` and `url` in `js/config.js`. Do not recolor or redraw them. `size` and `nudge` make a logo look as large and as centered as the others. `tier` is gold, silver or bronze and sets the card size and tint. Add `blend: true` for a file with a solid white background, or `dark: true` for a white logo |
| Organizers on the About page | `team` in `js/config.js` |
| Logo | Replace `scpt-mark.svg`, `scpt-wordmark.svg` and `favicon.svg` in `assets/logo/`, keeping the names |
| Home page photo | Replace both `assets/art/la.avif` (used by current browsers) and `assets/art/la.webp` (for older ones), ideally from the original file at 2880 px wide or more. `assets/art/backdrop.webp` is a blurred 1280x720 crop of it, used behind the intro |
| Dates and page copy | `index.html`, `about.html`, `tutorial.html`  |

The 3D chips draw their faces from `js/chip-face.js`. If the final logo differs from this redraw, update those paths too so the chips still dissolve cleanly into it.

## The intro

The site opens with the card shuffle, `cards` in `js/intro-films.js`, on the set in `js/intro-kit.js`. Three other films are still in that file but not used. To switch, change `intro` in `js/config.js` to `chipset`, `weave` or `spin`.

The film runs on arrival and on reload, not when moving between pages. It can be skipped, and it does not play for visitors who ask their device for reduced motion.
