import { useEffect } from "react";
import { Link } from "react-router";
import { Ladder } from "../components";
import { experience, projects } from "../data/projects";

const anchor = (title: string, i: number) => (i === 0 ? "order-book" : title.toLowerCase().replace(/[^a-z]+/g, "-"));

export default function Work() {
  useEffect(() => { document.title = "Work | Soham Panchal"; }, []);
  return (
    <div className="wrap page">
      <h1>Systems I've built for markets.</h1>
      <p className="lede">Risk controls, backtesting, market data and execution. Projects first, then where I've worked.</p>
      <nav className="more" aria-label="On this page">
        {projects.map((p, i) => <Link key={p.title} to={`#${anchor(p.title, i)}`}>{p.title}</Link>)}
        <Link to="#experience">Experience</Link>
      </nav>

      {projects.map((p, i) => (
        <section className="split" key={p.title} id={anchor(p.title, i)}>
          <div>
            <h2>{p.title}</h2>
            <p className="meta">{p.kind}</p>
          </div>
          <div>
            <p className="question">{p.question}</p>
            <p>{p.summary}</p>
            <p>{p.approach}</p>
            <p className="meta">{p.stack.join(", ")}</p>
            {p.repo && <p className="more"><a href={p.repo} target="_blank" rel="noopener noreferrer">Read the code</a></p>}
            {i === 0 && <Ladder />}
          </div>
        </section>
      ))}

      <div id="experience">
        {experience.map((e) => (
          <section className="split" key={e.company}>
            <div>
              <h2>{e.role}</h2>
              <p className="meta">{e.company}. {e.dates}.</p>
            </div>
            <ul className="points">{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </section>
        ))}
      </div>
    </div>
  );
}
