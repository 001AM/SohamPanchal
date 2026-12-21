// Post-build: render each route in headless Chrome and write static HTML + sitemap, so non-JS scrapers see content.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const dist = path.resolve("dist");
// url is set only for Medium posts: that is their canonical home
const posts = new Map([
  ...JSON.parse(fs.readFileSync("src/data/generated.json", "utf8")).posts.map((p) => [`/writing/${p.slug}`, p.url]),
  ...fs.readdirSync("content").filter((f) => f.endsWith(".md") && f !== "README.md").map((f) => [`/writing/${f.slice(0, -3)}`, undefined]),
]);
const routes = ["/", "/about", "/work", "/writing", "/outside", "/now", ...posts.keys()];
const site = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) || "").replace(/\/$/, "");

const shell = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const server = http.createServer((req, res) => {
  const p = path.join(dist, decodeURIComponent(req.url.split("?")[0]));
  const file = fs.existsSync(p) && fs.statSync(p).isFile() ? p : path.join(dist, "index.html");
  res.writeHead(200, { "content-type": { ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" }[path.extname(file)] || "text/html" });
  // serve the untouched shell for routes: dist/index.html gets overwritten by the prerendered home page
  if (file === path.join(dist, "index.html")) return res.end(shell);
  fs.createReadStream(file).pipe(res);
}).listen(0);
const titles = [];
const base = `http://localhost:${server.address().port}`;

try {
  const puppeteer = createRequire(import.meta.url)("puppeteer");
  // protocolTimeout bounds every evaluate/content call, so a starved (software WebGL) main thread cannot hang the build
  const browser = await puppeteer.launch({ args: ["--no-sandbox"], protocolTimeout: 30_000 });
  for (const route of routes) {
    try {
      const page = await browser.newPage();
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      // rAF loops do not count as network activity; if the network never settles, render what is there
      await page.goto(base + route, { waitUntil: "load", timeout: 20_000 });
      await page.waitForNetworkIdle({ timeout: 10_000 }).catch(() => {});
      await page.waitForSelector("h1", { timeout: 10_000 }); // lazy routes; also rejects a crashed render
      // per-page title/description from the rendered h1 + first paragraph (pages set none themselves)
      const meta = await page.evaluate(() => ({
        h1: document.querySelector("h1")?.textContent?.trim() || "",
        p: [...document.querySelectorAll("p")].map((e) => e.textContent.trim()).find((t) => t.length > 60)?.slice(0, 200) || "",
      }));
      if (route !== "/" && meta.h1) {
        const esc = (t) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
        await page.evaluate((t, d) => {
          document.title = t;
          document.querySelector('meta[name="description"]').content = d;
        }, `${meta.h1} - Soham Panchal`, meta.p);
      }
      titles.push([route, await page.title(), meta.p]);
      let html = await page.content();
      const canonical = posts.get(route) || (site && `${site}${route === "/" ? "" : route}`);
      if (canonical) html = html.replace("</head>", `<link rel="canonical" href="${canonical}" /></head>`);
      const out = route === "/" ? "index.html" : `${route.slice(1)}/index.html`;
      fs.mkdirSync(path.dirname(path.join(dist, out)), { recursive: true });
      fs.writeFileSync(path.join(dist, out), html);
      await page.close();
      console.log("prerendered", route);
    } catch (e) {
      console.warn("prerender skipped", route, e.message);
    }
  }
  await browser.close();
} catch (e) {
  // ponytail: fail soft so a missing Chrome never breaks the deploy; site just stays a plain SPA
  console.warn("prerender skipped:", e.message);
  fs.writeFileSync(path.join(dist, "index.html"), shell);
}
server.close();

if (site) {
  const urls = routes.filter((r) => !posts.get(r)).map((r) => `<url><loc>${site}${r === "/" ? "" : r}</loc></url>`).join("");
  fs.writeFileSync(path.join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  fs.appendFileSync(path.join(dist, "robots.txt"), `\nSitemap: ${site}/sitemap.xml\n`);
}

// llms.txt: plain-text index for LLM agents (llmstxt.org format)
fs.writeFileSync(path.join(dist, "llms.txt"), `# Soham Panchal\n\n> Engineer from Mumbai who builds AI and trading systems, writes, photographs and treks\n\n## Pages\n\n${titles.map(([r, t, d]) => `- [${t}](${site}${r}): ${d}`).join("\n")}\n`);
