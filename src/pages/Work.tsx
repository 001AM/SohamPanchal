import { useEffect } from "react";
import { Link } from "react-router";
import { Ladder } from "../components";
import { experience, projects, type Project } from "../data/projects";

const Chips = ({ items }: { items: string[] }) => <ul className="chips">{items.map((s) => <li key={s}>{s}</li>)}</ul>;
const Code = ({ repo }: Pick<Project, "repo">) => repo ? <p className="code"><a href={repo} target="_blank" rel="noopener noreferrer">Read the code</a></p> : null;

export default function Work() {
  useEffect(() => { document.title = "Work | Soham Panchal"; }, []);
  const [lab, ...rest] = projects;
  return (
    <div className="wrap page">
      <h1>Systems I've built for markets.</h1>
      <p className="lede">Risk controls, backtesting, market data and execution.</p>
      <div className="actions">
        <Link className="btn quiet" to="#experience">Experience</Link>
        <Link className="btn quiet" to="#projects">Projects</Link>
      </div>

      <section className="block" id="experience">
        <h2>Experience</h2>
        {experience.map((e) => (
          <article className="job" key={e.company}>
            <p className="meta">{e.dates}</p>
            <div>
              <h3>{e.role}</h3>
              <p className="meta">{e.company}</p>
              <ul className="points">{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          </article>
        ))}
      </section>

      <section className="block" id="projects">
        <h2>Projects</h2>
        <article className="feature" id="order-book">
          <div>
            <h3>{lab.title}</h3>
            <p className="question">{lab.question}</p>
            <p>{lab.summary}</p>
            <p>{lab.approach}</p>
            <Chips items={lab.stack} />
            <Code repo={lab.repo} />
          </div>
          <Ladder />
        </article>
        <div className="grid">
          {rest.map((p) => (
            <article className="row" key={p.title}>
              <p className="meta">{p.kind}</p>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              <details>
                <summary>How it works</summary>
                <p>{p.approach}</p>
              </details>
              <Chips items={p.stack} />
              <Code repo={p.repo} />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
