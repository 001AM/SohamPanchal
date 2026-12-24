import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Notes } from "../cards";
import { formatDate, posts, type Kind } from "../lib/content";
import { Arrow, PageHead } from "../ui";

const FILTERS: [Kind | "all", string][] = [["all", "All"], ["article", "Articles"], ["journal", "Journal"], ["research", "Research"], ["review", "Reviews"]];
const of = (kind: Kind | "all") => (kind === "all" ? posts : posts.filter((p) => p.kind === kind));
const FIRST = 6; // cards shown before the button

export default function Writing() {
  const [kind, setKind] = useState<Kind | "all">("all");
  const [all, setAll] = useState(false);
  const [latest] = posts;
  const shown = kind === "all" ? posts.slice(1) : of(kind); // the latest piece already has its own card above
  useEffect(() => { document.title = "Writing | Soham Panchal"; }, []);

  return (
    <>
      <PageHead label="Writing" title="Everything I've written." lede="Markets, data, AI and Python." photos={["mumbai_052.jpg", "mumbai_132.jpg", "IMG_20260927_190251042.jpg", "mumbai_195.jpg", "IMG-20220718-WA0020.jpg"]}>
        <Link className="btn" to="#pieces">All writing</Link>
      </PageHead>

      <section className="band tint">
        <div className="wrap">
          <Link className="latest" to={`/writing/${latest.slug}`} data-reveal>
            <span className="chips">{latest.tags.slice(0, 3).map((t) => <span key={t}>{t}</span>)}</span>
            <h2 className="statement">{latest.title}</h2>
            <p className="lede">{latest.excerpt}</p>
            <span className="latest-end"><time dateTime={latest.date}>{formatDate(latest.date)}</time><i><Arrow /></i></span>
          </Link>
        </div>
      </section>

      <section className="band" id="pieces">
        <div className="wrap">
          <div className="filters" role="group" aria-label="Filter by kind">
            {FILTERS.map(([k, label]) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
                {label} <span className="num">{of(k).length}</span>
              </button>
            ))}
          </div>
          {shown.length === 0 ? <p className="empty">Nothing here yet.</p> : <div className="arriving" key={`${kind}${all}`}><Notes items={all ? shown : shown.slice(0, FIRST)} three /></div>}
          {!all && shown.length > FIRST && <p className="centre-go"><button type="button" className="btn" onClick={() => setAll(true)}>All {of(kind).length} pieces</button></p>}
        </div>
      </section>
    </>
  );
}
