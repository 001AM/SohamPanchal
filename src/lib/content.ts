// Single source for everything readable: Medium snapshot plus markdown files in /content.
import { marked } from "marked";
import data from "../data/generated.json";

export type Kind = "article" | "journal" | "research" | "review";
export type Post = {
  slug: string; kind: Kind; title: string; date: string; tags: string[];
  excerpt: string; minutes: number; html: string; url?: string;
};
export type Stats = { leetcode?: { all: number; easy: number; medium: number; hard: number }; chess?: { rapid: number } };

// content/<slug>.md with a frontmatter block: title, date (YYYY-MM-DD), kind, tags (comma separated), excerpt
const files = import.meta.glob(["../../content/*.md", "!../../content/README.md"], { eager: true, query: "?raw", import: "default" }) as Record<string, string>;

const local: Post[] = Object.entries(files).map(([path, raw]) => {
  const [, head = "", body = raw] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  const meta = Object.fromEntries(head.split("\n").filter((l) => l.includes(":")).map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]));
  const slug = path.split("/").pop()!.replace(/\.md$/, "");
  return {
    slug,
    kind: (meta.kind as Kind) || "article",
    title: meta.title || slug,
    date: meta.date || "",
    tags: meta.tags?.split(",").map((t) => t.trim()) ?? [],
    excerpt: meta.excerpt || "",
    minutes: Math.max(1, Math.round(body.split(/\s+/).length / 220)),
    html: marked.parse(body, { async: false }),
  };
});

export const posts: Post[] = [...local, ...data.posts.map((p) => ({ ...p, kind: "article" as const }))].sort((a, b) => b.date.localeCompare(a.date));
export const stats = data.stats as Stats;
export const fetched: string = data.fetched;

// "2026-03" has no day, so none is shown
export const formatDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: iso.length > 7 ? "numeric" : undefined, month: "short", year: "numeric", timeZone: "UTC" });
