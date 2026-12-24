// Shows the built site at http://localhost:3000. Needs Node only, no install step.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const roots = [path.join(here, "dist"), path.join(here, "public")];
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml" };

async function find(url) {
  const name = decodeURIComponent(url.split(/[?#]/)[0]);
  for (const root of roots) {
    for (const file of [path.join(root, name), path.join(root, name, "index.html")]) {
      if (!file.startsWith(root + path.sep)) continue;
      try { return [file, await readFile(file)]; } catch { /* try the next place */ }
    }
  }
  if (path.extname(name)) return null;
  const shell = path.join(roots[0], "index.html"); // other addresses are routed in the browser
  return [shell, await readFile(shell)];
}

const port = Number(process.env.PORT) || 3000;
createServer(async (req, res) => {
  const hit = await find(req.url).catch(() => null);
  if (!hit) return res.writeHead(404).end();
  res.writeHead(200, { "Content-Type": TYPES[path.extname(hit[0]).toLowerCase()] ?? "application/octet-stream", "Cache-Control": "no-cache" }).end(hit[1]);
}).on("error", (e) => {
  console.error(e.code === "EADDRINUSE" ? `Port ${port} is already in use. Close the other window, or set PORT to another number.` : e.message);
  process.exit(1);
}).listen(port, "localhost", () => console.log(`Open http://localhost:${port}\nClose this window to stop.`));
