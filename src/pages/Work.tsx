import { lazy, Suspense, useEffect } from "react";
import { projects } from "../data/projects";

const OrderBook = lazy(() => import("../three/OrderBook"));

export default function Work() {
  useEffect(() => { document.title = "Work | Soham Panchal"; }, []);
  const [lab, ...rest] = projects;
  return (
    <div className="page">
      <div className="wrap">
        <h1>What I've built, and why.</h1>
        <p className="lede">Each of these started with a question I couldn't answer. The first one you can play with.</p>
      </div>

      <section className="lab" id="order-book">
        <div className="wrap">
          <h2>{lab.title}</h2>
          <p className="question">{lab.question}</p>
          <p className="measure">{lab.summary} Below is a toy version. Send an order and watch it eat through the levels. The deeper it goes, the worse your price.</p>
        </div>
        <Suspense fallback={<div className="book"><div className="book-canvas" /></div>}><OrderBook /></Suspense>
        <div className="wrap">
          <p className="measure">{lab.approach}</p>
          <p className="more"><a href={lab.repo} target="_blank" rel="noopener noreferrer">Read the code</a></p>
        </div>
      </section>

      <div className="wrap projects">
        {rest.map((p) => (
          <details key={p.title} name="project">
            <summary>
              <h2>{p.title}</h2>
              <span>{p.kind}</span>
              <p className="question">{p.question}</p>
            </summary>
            <div className="inside">
              <p>{p.summary}</p>
              <p>{p.approach}</p>
              <p className="stack">Built with {p.stack.slice(0, -1).join(", ")} and {p.stack[p.stack.length - 1]}.</p>
              {p.repo && <p className="more"><a href={p.repo} target="_blank" rel="noopener noreferrer">Read the code</a></p>}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
