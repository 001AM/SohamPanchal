# Soham Panchal

Personal site built with Vite and React: home, work, writing, about and outside, prerendered to static HTML.

## View

Double-click `Start website.bat` (or run `node serve.mjs`), then open http://localhost:3000.

## Edit

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # fetch, typecheck, bundle, prerender into dist/
```

## Design

- `src/styles.css`: palette, type scale, side margin (`--gutter`) and light and dark themes, all as variables at the top.
- `src/motion.ts`: scroll reveal, parallax and progress.
- `src/footer.tsx`: profile links and the trekker game.
- `src/cards.tsx`: project cards and writing cards, shared by the landing page and the inner pages.
- `src/ui.tsx`: skill cards, the hundred-tile facts, one-at-a-time passages, the ridge on the About page, photo frames and lit-up headings.
- `public/images/art/`: the pictures on the skill cards and projects.
- `public/images/soham-cutout.webp`: the hero cutout, made from `soham.jpeg`.

## Publish

Add a markdown file to `content/` and push. Format in [content/README.md](content/README.md).

Medium posts and public stats are pulled automatically at build time (`scripts/fetch.mjs`) into `src/data/generated.json`. If a source is down, the last committed snapshot is used.

## Deploy

Vercel, configured by `vercel.json`. `SITE_URL` overrides the domain used for canonical links and the sitemap.

`backend/` (a Cloudflare Worker) is no longer used by the frontend but is left in place.
