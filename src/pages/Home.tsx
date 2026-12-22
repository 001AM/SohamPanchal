import { useEffect, useState } from "react";
import { Link } from "react-router";
import { AgentDemo, Ladder } from "../components";
import { experience, projects } from "../data/projects";
import { formatDate, posts } from "../lib/content";

const EMAIL = "sohampanchal1469@gmail.com";
const FACTS = [
  ["20 years", "of Indian market data behind the backtesting platform I built"],
  ["70% less", "manual analysis, after I automated the data pipelines"],
  ["10+ projects", "in production for financial and telecom clients in 3 countries"],
];

const SKILLS = [
  ["Languages", "Python, C++, SQL, TypeScript"],
  ["Markets", "Risk controls, backtesting, portfolio analytics"],
  ["AI", "Agents, tool calling, guardrails, LLM tracing"],
  ["Production", "FastAPI, PostgreSQL, Redis, AWS, Docker"],
];

function CopyEmail() {
  const [label, setLabel] = useState("Copy address");
  const copy = () => navigator.clipboard.writeText(EMAIL).then(() => setLabel("Copied"), () => setLabel("Could not copy"));
  return <button type="button" className="btn quiet" onClick={copy} aria-live="polite">{label}</button>;
}

export default function Home() {
  useEffect(() => { document.title = "Soham Panchal | Software Engineer, Markets and Risk Technology"; }, []);

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <h1>I build software for markets and risk.</h1>
          <p className="lede">I'm Soham, a software engineer in Mumbai. I build trading risk controls, backtesting platforms and market data pipelines in Python, C++ and SQL, and AI agents that act only within guardrails.</p>
          <div className="actions">
            <Link className="btn" to="/work">See my work</Link>
            <Link className="btn quiet" to="/#contact">Get in touch</Link>
          </div>
        </div>
        <Ladder />
      </section>

      <dl className="skills">
        {SKILLS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
      </dl>

      <ul className="facts">
        {FACTS.map(([n, d]) => <li key={n}><b>{n}</b> {d}</li>)}
      </ul>

      <section className="split" id="ai">
        <div>
          <h2>AI that asks before it acts.</h2>
          <p>I architected an AI agent platform for a Saudi Arabian telecom client, with tool execution, guardrails and human-in-the-loop approvals.</p>
          <p>I also built one dashboard over Anthropic, OpenAI, Gemini and Mistral that traces every call with Langfuse: prompts, latency, tokens and cost.</p>
        </div>
        <AgentDemo />
      </section>

      <section className="split">
        <h2>Experience</h2>
        <div>
          {experience.map((e) => (
            <article className="row" key={e.company}>
              <h3>{e.role}</h3>
              <p className="meta">{e.company}. {e.dates}.</p>
              <p>{e.points[0]}</p>
            </article>
          ))}
          <p className="more"><Link to="/work#experience">Full experience</Link></p>
        </div>
      </section>

      <section className="split">
        <h2>Projects</h2>
        <div>
          <div className="grid">
          {projects.slice(0, 4).map((p) => (
            <article className="row" key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              <p className="meta">{p.stack.join(", ")}</p>
            </article>
          ))}
          </div>
          <p className="more"><Link to="/work">All {projects.length} projects</Link></p>
        </div>
      </section>

      <section className="split">
        <h2>Writing</h2>
        <div>
          <ul className="list">
            {posts.slice(0, 4).map((p) => (
              <li key={p.slug}><Link to={`/writing/${p.slug}`}>{p.title}</Link><time dateTime={p.date}>{formatDate(p.date)}</time></li>
            ))}
          </ul>
          <p className="more"><Link to="/writing">All {posts.length} pieces</Link></p>
        </div>
      </section>

      <section className="split" id="contact">
        <h2>Building trading or risk systems? Let's talk.</h2>
        <div>
          <p>I want to build software at a quant fund, a bank or a financial firm.</p>
          <p className="email"><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
          <div className="actions">
            <CopyEmail />
            <a className="btn quiet" href="https://www.linkedin.com/in/soham-panchal-430956255/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a className="btn quiet" href="https://github.com/001AM" target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>
        </div>
      </section>
    </div>
  );
}
