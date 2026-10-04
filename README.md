# harrisonsmith.me

My personal site: a small pixel-art garden with a journal, a gateway to my self-hosted apps, and a résumé. Built with [Astro](https://astro.build) and deployed to GitHub Pages on every push to `master`.

## Commands

| Command | Action |
| :--- | :--- |
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at `localhost:4321` (shows drafts) |
| `npm run build` | Build the site to `./dist/` (drafts left out) |
| `npm run preview` | Preview the built site |
| `npm run icons` | Regenerate favicons and the social preview image in `public/` |

## Writing a journal entry

Add a Markdown (`.md`) or MDX (`.mdx`) file to `src/content/posts/`. The filename becomes the URL, so `src/content/posts/first-light.md` is published at `/journal/first-light/`.

```markdown
---
title: "First light"
description: "One or two sentences shown in the journal list and link previews."
pubDate: 2026-10-04
tags: ["homelab"]       # optional
updatedDate: 2026-10-10 # optional, shown as "Last tended"
heroImage: ./cover.jpg  # optional, relative to the post file
heroAlt: "What the image shows"
draft: true             # optional; drafts only appear in `npm run dev`
---

Write here.
```

In `.mdx` posts you can drop in any sprite: `import Sprite from '../../components/Sprite.astro'` then `<Sprite name="mushroom" size={48} />`.

## Changing the apps page

Apps are listed in `src/data/apps.ts`. Each entry has a name, URL, sprite, fantasy title, description, and a `probe`, which the status lamp uses to check whether the app is reachable from the visitor's browser:

- `{ image: '/favicon.ico' }` loads a small image the app serves.
- `{ fetch: '/System/Ping' }` requests an endpoint that allows cross-origin requests (Jellyfin does).

If an app update moves that file, its lamp will show "Can't reach" even though the app is up. Point the probe at a file that still exists.

## The pixel art

All art is generated at build time. There are no image files.

- `src/lib/sprites.ts` holds hand-drawn sprites as text, one character per pixel, keyed to the [Endesga 32](https://lospec.com/palette-list/endesga-32) palette in `src/lib/pixels.ts`.
- `src/lib/scene.ts` draws the landing-page landscape in code. Its colors are CSS variables, so the same pixels re-color for day and night.
- `src/lib/garden.ts` draws the strip of grass and flowers above the footer.

The day/night theme follows the visitor's system setting until they flip the toggle in the header, which is remembered.
