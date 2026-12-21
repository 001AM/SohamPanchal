import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatDate, posts, type Kind } from "../lib/content";

const ArticleMap = lazy(() => import("../three/ArticleMap"));

const FILTERS: [Kind | "all", string][] = [["all", "All"], ["article", "Articles"], ["journal", "Journal"], ["research", "Research"], ["review", "Reviews"]];
const of = (kind: Kind | "all") => (kind === "all" ? posts : posts.filter((p) => p.kind === kind));

export default function Writing() {
  const [kind, setKind] = useState<Kind | "all">("all");
  const shown = of(kind);
  useEffect(() => { document.title = "Writing | Soham Panchal"; }, []);

  return (
    <div className="page">
      <div className="wrap">
        <h1>Ideas become clearer on the page.</h1>
        <p className="lede">Notes on AI, systems, markets and learning. Below is everything I have written, arranged so that pieces about similar things sit close together.</p>
      </div>

      <Suspense fallback={<div className="map" />}>
        <ArticleMap />
      </Suspense>

      <div className="wrap">
        <div className="filters" role="group" aria-label="Filter by kind">
          {FILTERS.map(([k, label]) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
              {label} <span className="num">{of(k).length}</span>
            </button>
          ))}
        </div>
        {shown.length === 0 ? <p className="empty">Nothing published here yet. It will appear here first.</p> : (
          <ul className="list">
            {shown.map((p) => (
              <li key={p.slug}>
                <time dateTime={p.date}>{formatDate(p.date)}</time>
                <div>
                  <Link to={`/writing/${p.slug}`}>{p.title}</Link>
                  <p>{p.excerpt}</p>
                  {p.minutes > 0 && <span className="meta">{p.minutes} min read</span>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
