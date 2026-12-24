// Cards used on more than one page: projects that stack up, and pieces of writing.
import { useState } from "react";
import { Link } from "react-router";
import { PROJECT_ART } from "./data/photos";
import type { Project } from "./data/projects";
import { SOCIAL } from "./data/social";
import { formatDate, type Post } from "./lib/content";
import { Arrow } from "./ui";

export const Logo = ({ name }: { name: string }) => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={SOCIAL.find(([n]) => n === name)![2]} /></svg>;

function ProjectCard({ p, i, detail }: { p: Project; i: number; detail: boolean }) {
  const [how, setHow] = useState(false);
  const chips = <ul className="chips">{p.stack.map((t) => <li key={t}>{t}</li>)}</ul>;
  return (
    <article style={{ "--i": i } as React.CSSProperties}>
      <div className="pile-text">
        <p className="kind">{p.kind}</p>
        <h3>{p.title}</h3>
        {detail ? (
          <div className="swap" aria-live="polite">
            <div className={how ? "" : "on"} aria-hidden={how}><p className="question">{p.question}</p><p className="pile-sum">{p.summary}</p></div>
            <div className={how ? "on" : ""} aria-hidden={!how}><p className="pile-sum">{p.approach}</p>{chips}</div>
          </div>
        ) : <><p className="pile-sum">{p.summary}</p>{chips}</>}
        {(detail || p.repo) && (
          <div className="pile-go">
            {detail && <button type="button" className="btn" aria-pressed={how} onClick={() => setHow(!how)}>How it works</button>}
            {p.repo && <a className="btn quiet" href={p.repo} target="_blank" rel="noopener noreferrer"><Logo name="GitHub" />Read the code</a>}
          </div>
        )}
      </div>
      <img src={PROJECT_ART[p.title]} alt="" loading="lazy" width="1280" height="960" />
    </article>
  );
}

/** Projects as cards that slide over one another. With detail, each card also answers how it works. */
export const ProjectPile = ({ items, detail = false }: { items: Project[]; detail?: boolean }) => (
  <div className={detail ? "pile detail" : "pile"} data-pile>{items.map((p, i) => <ProjectCard key={p.title} p={p} i={i} detail={detail} />)}</div>
);

export const Notes = ({ items, three = false }: { items: Post[]; three?: boolean }) => (
  <ul className={three ? "notes notes-three" : "notes"}>
    {items.map((p) => (
      <li key={p.slug}>
        <Link to={`/writing/${p.slug}`}>
          <span className="chips">{p.tags.slice(0, 2).map((t) => <span key={t}>{t}</span>)}</span>
          <h3>{p.title}</h3>
          <span className="note-text">{p.excerpt}</span>
          <span className="note-end"><span><time dateTime={p.date}>{formatDate(p.date)}</time>{p.minutes > 0 && <span>{p.minutes} min read</span>}</span><Arrow /></span>
        </Link>
      </li>
    ))}
  </ul>
);
