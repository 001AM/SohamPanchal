import { useEffect } from "react";
import { Link } from "react-router";
import { Arrow, PageHead, Peaks, Photo, SkillCard, Words } from "../ui";

const PRINCIPLES = [
  ["Own it end to end", "Requirements, architecture, deployment and production support. I stay with a system after it ships."],
  ["Correct data first", "A result is only as good as its inputs, so pipelines validate market data before anything uses it."],
  ["Controls are part of the design", "In trading, limits, monitoring and approvals belong in the system from the first day."],
  ["Speak the desk's language", "I work directly with quantitative strategists and turn analytical requirements into software."],
];
const STORY = [
  "I have built a risk management system for a SEBI-regulated firm and a backtesting platform for a quantitative PMS, and delivered 10+ production projects for financial and telecom clients in India, Saudi Arabia and Australia.",
  "I hold a BE in Computer Engineering from the University of Mumbai (2021 to 2025). Outside work I trek, take photographs, play chess and follow Formula 1.",
];
const SKILLS = [
  ["Languages", "Python, C++, SQL, TypeScript, JavaScript"],
  ["Finance", "Risk management systems, trading risk controls, strategy backtesting, portfolio analytics, PMS dashboards, equity markets"],
  ["Backend", "FastAPI, REST APIs, Node.js, React, Next.js"],
  ["Data", "PostgreSQL, MySQL, MongoDB, Redis, ETL pipelines, market data validation"],
  ["Infrastructure", "AWS EC2, Linux, Docker, Docker Swarm, GitLab CI/CD, production monitoring"],
  ["AI engineering", "LLM APIs, agentic workflows, tool calling, guardrails, human-in-the-loop approvals"],
];

export default function About() {
  useEffect(() => { document.title = "About | Soham Panchal"; }, []);
  return (
    <>
      <PageHead
        label="About"
        title="Hi, I'm Soham."
        lede="I'm a software engineer in Mumbai, specialising in markets and risk technology."
        photos={["trip_003.jpg", "trip_101.jpg", "soham.jpeg", "trip_066.jpg", "mumbai_021.jpg"]}
      >
        <Link className="btn" to="/#contact">Get in touch</Link>
      </PageHead>

      <section className="band tint">
        <div className="wrap story">
          <div data-reveal><Photo file="trip_061.jpg" /></div>
          <div>{STORY.map((t) => <p key={t}><Words>{t}</Words></p>)}</div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 className="statement centre" data-reveal>What I work with</h2>
          <div className="banks banks-three">
            {SKILLS.map(([t, d]) => (
              <SkillCard key={t} title={t} skills={d} />
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 className="statement centre"><Words>How I work</Words></h2>
          <Peaks items={PRINCIPLES} />
          <p className="centre-go pairs"><Link className="btn" to="/work">See the work<Arrow /></Link><Link className="btn quiet" to="/outside">Treks and photographs</Link></p>
        </div>
      </section>
    </>
  );
}
