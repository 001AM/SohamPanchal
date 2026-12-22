import { useEffect } from "react";
import { Link } from "react-router";

const PRINCIPLES = [
  ["Own it end to end", "Requirements, architecture, deployment and production support. I stay with a system after it ships."],
  ["Correct data first", "A result is only as good as its inputs, so pipelines validate market data before anything uses it."],
  ["Controls are part of the design", "In trading, limits, monitoring and approvals belong in the system from the first day."],
  ["Speak the desk's language", "I work directly with quantitative strategists and turn analytical requirements into software."],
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
    <div className="wrap page">
      <div className="intro">
        <div>
          <h1>Hi, I'm Soham.</h1>
          <p className="lede">I'm a software engineer in Mumbai, specialising in markets and risk technology.</p>
          <p>I have built a risk management system for a SEBI-regulated firm and a backtesting platform for a quantitative PMS, and delivered 10+ production projects for financial and telecom clients in India, Saudi Arabia and Australia.</p>
          <p>I hold a BE in Computer Engineering from the University of Mumbai (2021 to 2025). Outside work I trek, take photographs, play chess and follow Formula 1.</p>
        </div>
        <img src="/images/soham.jpeg" alt="Soham, smiling, leaning against a rough concrete wall" width="1350" height="1800" />
      </div>

      <section className="split">
        <h2>What I work with</h2>
        <dl>{SKILLS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </section>

      <section className="split">
        <h2>How I work</h2>
        <dl>{PRINCIPLES.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </section>

      <p className="more"><Link to="/work">See the work</Link><Link to="/outside">Treks and photographs</Link></p>
    </div>
  );
}
