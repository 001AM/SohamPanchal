// Post-build: render every route to static HTML with its own title, description and share tags,
// so link previews and search engines see the right page without running JavaScript.
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const dist = path.resolve("dist");
const site = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) || "https://soham-panchal.vercel.app").replace(/\/$/, "");
const shell = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const esc = (t) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: "custom", logLevel: "error" });
const { Page } = await vite.ssrLoadModule("/src/App.tsx");
const { posts } = await vite.ssrLoadModule("/src/lib/content.ts");

const pages = [
  { route: "/", title: "Soham Panchal | Engineer, writer, explorer from Mumbai", description: "I'm Soham, an engineer from Mumbai. I build AI tools and trading systems to find out how they work, and write about what I learn." },
  { route: "/about", title: "About | Soham Panchal", description: "An engineer from Mumbai who builds small versions of systems to understand them. Also: treks, photographs, chess and Formula 1." },
  { route: "/work", title: "Work | Soham Panchal", description: "What I've built and why: a trading simulator you can play with, an LLM monitor, a backtester and more." },
  { route: "/writing", title: "Writing | Soham Panchal", description: "Everything I've written about AI, markets, Python and a lot of Django." },
  { route: "/outside", title: "Outside | Soham Panchal", description: "Two treks, five corners of Mumbai, and the photographs I took on the way." },
  { route: "/now", title: "Now | Soham Panchal", description: "What I'm building, writing and practising at the moment." },
  ...posts.map((p) => ({
    route: `/writing/${p.slug}`, title: p.title, description: p.excerpt || `An article by Soham Panchal: ${p.title}`,
    article: true, date: p.date, canonical: p.url, image: p.html.match(/<img[^>]+src="(https:[^"]+)"/)?.[1],
  })),
];

/** Fails the build if index.html no longer has the tag: a silent miss is how previews broke before. */
function swap(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`prerender: index.html has no match for ${pattern}`);
  return html.replace(pattern, () => value);
}
const meta = (html, name, value) => swap(html, new RegExp(`<meta (name|property)="${name}" content="[^"]*" ?/?>`), `<meta ${name.startsWith("og:") ? "property" : "name"}="${name}" content="${esc(value)}" />`);

for (const { route, title, description, article, date, canonical, image } of pages) {
  const url = site + (route === "/" ? "/" : route);
  const text = description.length > 200 ? `${description.slice(0, 197).replace(/\s+\S*$/, "")}...` : description;
  const picture = image?.replace(/&amp;/g, "&") || `${site}/og-image.png`;
  let html = swap(shell, /<title>[^<]*<\/title>/, `<title>${esc(article ? `${title} | Soham Panchal` : title)}</title>`);
  for (const [name, value] of [["description", text], ["og:title", title], ["og:description", text], ["og:type", article ? "article" : "website"], ["og:url", url],
    ["og:image", picture], ["twitter:title", title], ["twitter:description", text], ["twitter:image", picture]]) html = meta(html, name, value);
  if (image) html = html.replace(/\s*<meta property="og:image:(width|height)"[^>]*>/g, ""); // those describe og-image.png only
  html = swap(html, /<\/head>/, `<link rel="canonical" href="${esc(canonical || url)}" />${article ? `<meta property="article:published_time" content="${esc(date)}" />` : ""}</head>`);
  html = swap(html, /<div id="root"><\/div>/, `<div id="root">${renderToString(createElement(Page, { url: route }))}</div>`);
  const out = path.join(dist, route, "index.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}
await vite.close();
console.log(`prerendered ${pages.length} pages`);

const urls = pages.filter((p) => !p.canonical).map((p) => `<url><loc>${site}${p.route === "/" ? "/" : p.route}</loc></url>`).join("");
fs.writeFileSync(path.join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
fs.appendFileSync(path.join(dist, "robots.txt"), `\nSitemap: ${site}/sitemap.xml\n`);

// llms.txt: plain-text index for LLM agents (llmstxt.org format)
fs.writeFileSync(path.join(dist, "llms.txt"), `# Soham Panchal\n\n> Engineer from Mumbai who builds AI and trading systems, writes, photographs and treks\n\n## Pages\n\n${pages.map((p) => `- [${p.title}](${site}${p.route}): ${p.description}`).join("\n")}\n`);
