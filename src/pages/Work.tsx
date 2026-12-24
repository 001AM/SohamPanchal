import { useEffect } from "react";
import { Link } from "react-router";
import { ProjectPile } from "../cards";
import { OrderBook } from "../components";
import { experience, projects } from "../data/projects";
import { PageHead, Slides } from "../ui";

export default function Work() {
  useEffect(() => { document.title = "Work | Soham Panchal"; }, []);
  return (
    <>
      <PageHead label="Work" title="Systems I've built for markets." lede="Risk controls, backtesting, market data and execution." photos={["mumbai_183.jpg", "mumbai_205.jpg", "mumbai_174.jpg", "mumbai_251.jpg", "trip_060.jpg"]}>
        <Link className="btn" to="#projects">Projects</Link>
      </PageHead>

      <section className="band tint" id="experience">
        <div className="wrap">
          <h2 className="statement centre" data-reveal>Experience</h2>
          <ol className="jobs" data-draw>
            {experience.map((e) => (
              <li key={e.company}>
                <p className="when">{e.dates}</p>
                <div><h3>{e.role}</h3><p className="kind">{e.company}</p></div>
                <Slides items={e.points} />
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band" id="projects">
        <div className="wrap">
          <h2 className="statement centre" data-reveal>Projects</h2>
          <ProjectPile items={projects} detail />
        </div>
      </section>

      <section className="band tint" id="order-book">
        <div className="wrap">
          <h2 className="statement centre" data-reveal>Simulated order book, matched in your browser</h2>
          <OrderBook />
        </div>
      </section>
    </>
  );
}
