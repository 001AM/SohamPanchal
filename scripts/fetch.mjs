// Pulls Medium posts and public stats into src/data/generated.json. Fails soft: keeps the last committed snapshot.
import fs from "node:fs";

const OUT = "src/data/generated.json";
const MEDIUM = "https://medium.com/feed/@sohampanchal1469";
const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : { posts: [], stats: {} };

const get = async (url, init = {}, tries = 4) => {
  try {
    const res = await fetch(url, { ...init, headers: { "User-Agent": "portfolio-build", ...init.headers }, signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`${url} returned ${res.status}`);
    return res;
  } catch (e) {
    if (tries <= 1) throw e;
    await new Promise((r) => setTimeout(r, 800));
    return get(url, init, tries - 1);
  }
};

const unescape = (s) =>
  s.replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const tag = (xml, name) => (xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1] ?? "").replace(/<!\[CDATA\[|\]\]>/g, "");
const text = (html) => unescape(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();

// allowlist sanitiser: unknown tags are dropped, every attribute except https href/src and alt is stripped
const ALLOWED = new Set(["p", "h2", "h3", "h4", "ul", "ol", "li", "pre", "br", "strong", "em", "a", "img", "figure", "figcaption", "blockquote", "code", "hr"]);
export const clean = (html) =>
  html
    .replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, "")
    .replace(/<img[^>]*medium\.com\/_\/stat[^>]*>/gi, "")
    .replace(/<(\/?)([a-zA-Z0-9]+)((?:"[^"]*"|'[^']*'|[^'">])*)>/g, (_, close, name, attrs) => {
      name = name.toLowerCase();
      if (!ALLOWED.has(name)) return "";
      if (close) return `</${name}>`;
      const keep = [...attrs.matchAll(/\b(href|src|alt)="([^"]*)"/g)]
        .filter(([, k, v]) => k === "alt" || v.startsWith("https://"))
        .map(([, k, v]) => ` ${k}="${v}"`).join("");
      const extra = name === "img" ? ' loading="lazy"' : name === "a" ? ' rel="noopener noreferrer" target="_blank"' : "";
      return `<${name}${keep}${extra}>`;
    });

async function medium() {
  const xml = await (await get(MEDIUM)).text();
  const items = xml.match(/<item>[\s\S]*?<\/item>/g);
  if (!items) throw new Error("Medium feed had no items");
  return items.map((item) => {
    const url = tag(item, "link").split("?")[0];
    const html = clean(tag(item, "content:encoded"));
    const excerpt = text(html || tag(item, "description").replace(/Continue reading on Medium[\s\S]*/, ""));
    return {
      slug: url.split("/").pop().replace(/-[0-9a-f]{8,}$/, ""),
      title: unescape(tag(item, "title")),
      date: new Date(tag(item, "pubDate")).toISOString().slice(0, 10),
      tags: [...item.matchAll(/<category><!\[CDATA\[(.*?)\]\]><\/category>/g)].map((m) => m[1]),
      excerpt: excerpt.length > 190 ? `${excerpt.slice(0, 190).replace(/\s\S*$/, "")}…` : excerpt,
      minutes: html ? Math.max(1, Math.round(text(html).split(" ").length / 220)) : 0,
      url,
      html,
    };
  });
}

const sources = {
  async leetcode() {
    const body = JSON.stringify({ query: '{matchedUser(username:"001AM"){submitStatsGlobal{acSubmissionNum{difficulty count}}}}' });
    const json = await (await get("https://leetcode.com/graphql", { method: "POST", headers: { "Content-Type": "application/json" }, body })).json();
    return Object.fromEntries(json.data.matchedUser.submitStatsGlobal.acSubmissionNum.map((x) => [x.difficulty.toLowerCase(), x.count]));
  },
  async chess() {
    const json = await (await get("https://api.chess.com/pub/player/soham0410/stats")).json();
    return { rapid: json.chess_rapid.last.rating };
  },
};

if (process.argv[1].endsWith("fetch.mjs")) {
  const stats = { ...old.stats };
  for (const [name, run] of Object.entries(sources)) {
    try { stats[name] = await run(); } catch (e) { console.warn(`${name} skipped: ${e.message}`); }
  }
  let posts = old.posts;
  try {
    // the feed only carries the latest 10, so merge to keep older ones
    const merged = new Map([...old.posts, ...(await medium())].map((p) => [p.url, p]));
    posts = [...merged.values()].sort((a, b) => b.date.localeCompare(a.date));
  } catch (e) { console.warn(`medium skipped: ${e.message}`); }
  fs.writeFileSync(OUT, JSON.stringify({ fetched: new Date().toISOString().slice(0, 10), stats, posts }, null, 1));
  console.log(`fetched ${posts.length} posts`);
}
