# Soham Panchal

Personal site built with Vite, React and three.js: about, work, writing, outside and now, prerendered to static HTML.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # fetch, typecheck, bundle, prerender into dist/
```

## Publish

Add a markdown file to `content/` and push. Format in [content/README.md](content/README.md).

Medium posts and public stats are pulled automatically at build time (`scripts/fetch.mjs`) into `src/data/generated.json`. If a source is down, the last committed snapshot is used.

## Deploy

Vercel, configured by `vercel.json`. `SITE_URL` overrides the domain used for canonical links and the sitemap.

`backend/` (a Cloudflare Worker) is no longer used by the frontend but is left in place.
